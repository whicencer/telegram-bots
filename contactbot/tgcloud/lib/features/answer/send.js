// Delivering the admin's message to the user.

import { api } from 'sdk';

// An answer may be text or a photo (with or without caption).
export function canBeAnswer(message) {
  return Boolean(message.text || message.photo);
}

export async function sendAnswer(userId, message) {
  if (message.text) {
    await api.sendMessage({ chat_id: userId, text: message.text, entities: message.entities });
    return;
  }

  // Copying keeps the photo and its caption with formatting.
  await api.copyMessage({
    chat_id: userId,
    from_chat_id: message.chat.id,
    message_id: message.message_id,
  });
}
