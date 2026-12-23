// A new message in a chat of a user who connected the bot.
import { isSupported } from '../lib/content.js';
import { saveMessage } from '../lib/messages.js';
import { getOwnerId } from '../lib/users.js';

export default async function (message) {
  if (message.from.is_bot || !isSupported(message)) return;
  const ownerId = await getOwnerId(message.business_connection_id);
  // The user's own messages are not saved.
  if (message.from.id !== ownerId) await saveMessage(ownerId, message);
}
