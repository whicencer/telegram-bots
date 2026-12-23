import { db } from 'sdk';
import { and, eq, inArray, isNull, sql } from 'sdk/db';
import { messages } from '../schema.js';
import { isSupported } from './content.js';

const inChat = (ownerId, chatId) => and(eq(messages.ownerId, ownerId), eq(messages.chatId, chatId));

export async function saveMessage(ownerId, { reply_to_message, ...message }) {
  // Telegram may deliver the same update twice, the second one is ignored.
  await db.run(sql`
    INSERT INTO messages (owner_id, chat_id, message_id, payload, sent_at)
    VALUES (${ownerId}, ${message.chat.id}, ${message.message_id}, ${JSON.stringify(message)}, ${message.date})
    ON CONFLICT (owner_id, chat_id, message_id) DO NOTHING
  `);
}

// Saves the new version and returns the old one, or null if it was not saved.
export async function replaceMessage(ownerId, { reply_to_message, ...message }) {
  const where = and(inChat(ownerId, message.chat.id), eq(messages.messageId, message.message_id));
  const saved = await db.select().from(messages).where(where).get();
  if (!saved) {
    if (isSupported(message)) await saveMessage(ownerId, message);
    return null;
  }
  await db.update(messages).set({ payload: message }).where(where).run();
  return saved.payload;
}

// Marks messages as deleted and returns those that were saved, oldest first.
export async function deleteMessages(ownerId, chatId, messageIds) {
  const rows = await db.update(messages)
    .set({ deletedAt: Math.floor(Date.now() / 1000) })
    .where(and(inChat(ownerId, chatId), inArray(messages.messageId, messageIds), isNull(messages.deletedAt)))
    .returning();
  return rows.sort((a, b) => a.messageId - b.messageId);
}
