// handlers/callback_query.js — runs when an inline button is pressed.
// The platform calls the default export with the CallbackQuery.

import { api } from 'sdk';
import { ADMIN_ID } from '../lib/config.js';
import { parseAnswerData, CANCEL_DATA, startAnswer, cancelAnswer } from '../lib/features/answer/index.js';
import { parseBanData, ban } from '../lib/features/ban.js';

export default async function (query, ctx) {
  // Only the admin may answer.
  if (query.from.id !== ADMIN_ID) {
    await api.answerCallbackQuery({ callback_query_id: query.id });
    return;
  }

  const userId = parseAnswerData(query.data);
  if (userId !== null) {
    await startAnswer(query, userId);
    return;
  }

  const banId = parseBanData(query.data);
  if (banId !== null) {
    await onBan(query, banId);
    return;
  }

  if (query.data === CANCEL_DATA) {
    await cancelAnswer(query);
    return;
  }

  await api.answerCallbackQuery({ callback_query_id: query.id });
}

async function onBan(query, userId) {
  const name = await ban(userId);

  await api.sendMessage({
    chat_id: query.message.chat.id,
    text: `🚫 ${name} (${userId}) banned. To unban: /unban ${userId}`,
    reply_parameters: { message_id: query.message.message_id, allow_sending_without_reply: true },
  });
  await api.answerCallbackQuery({ callback_query_id: query.id, text: 'Banned' });
}
