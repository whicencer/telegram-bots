// Shows the user that their message reached the admin: a 👍 reaction on it.

import { api, BotApiError } from 'sdk';

export async function markDelivered(message) {
  try {
    await api.setMessageReaction({
      chat_id: message.chat.id,
      message_id: message.message_id,
      reaction: [{ type: 'emoji', emoji: '👍' }],
    });
  } catch (err) {
    // The message already reached the admin; a missing reaction is not worth failing for.
    if (!(err instanceof BotApiError)) throw err;
  }
}
