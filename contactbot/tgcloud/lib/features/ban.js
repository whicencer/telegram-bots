// The "Ban" button under every message forwarded to the admin, and banning
// from it. callback_data is "ban:<user id>". Unbanning is the /unban command.

import { api, BotApiError } from 'sdk';
import { banUser } from '../utils/users.js';

const BAN_PREFIX = 'ban:';

export function banButton(userId) {
  return { text: '🚫 Ban', callback_data: `${BAN_PREFIX}${userId}` };
}

// The user id from a Ban button's callback_data, or null for other buttons.
export function parseBanData(data) {
  if (!data?.startsWith(BAN_PREFIX)) return null;
  const userId = Number(data.slice(BAN_PREFIX.length));
  return Number.isSafeInteger(userId) ? userId : null;
}

// Bans the user, taking their name from Telegram when it can be read.
export async function ban(userId) {
  let name = String(userId);
  let username;
  try {
    const chat = await api.getChat({ chat_id: userId });
    name = [chat.first_name, chat.last_name].filter(Boolean).join(' ') || name;
    username = chat.username;
  } catch (err) {
    if (!(err instanceof BotApiError)) throw err;
  }
  await banUser(userId, name, username);
  return name;
}
