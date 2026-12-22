// The "write your answer" message shown to the admin during answer mode.

import { api, BotApiError } from 'sdk';
import { cancelButton } from './buttons.js';

// Sends the prompt as a reply to the user's message. Returns the sent message.
export async function openPrompt(chatId, replyToId, userId) {
  return api.sendMessage({
    chat_id: chatId,
    text: `✍️ Write your answer to ${userId}. Text or an image with a caption.`,
    reply_parameters: { message_id: replyToId, allow_sending_without_reply: true },
    reply_markup: { inline_keyboard: [[cancelButton()]] },
  });
}

// Replaces the prompt with a final status and removes its Cancel button.
// The prompt may be gone or already edited — that's fine.
export async function closePrompt(chatId, promptId, text) {
  try {
    await api.editMessageText({ chat_id: chatId, message_id: promptId, text });
  } catch (err) {
    if (!(err instanceof BotApiError)) throw err;
  }
}
