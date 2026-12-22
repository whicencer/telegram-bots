// Messages written by the admin. They are never forwarded: commands (/unban)
// run, everything else is treated as an answer to a user.

import { api } from 'sdk';
import { handleAnswerMessage } from './answer/index.js';
import { unbanUser } from '../utils/users.js';

export async function handleAdminMessage(message) {
  if (message.text?.startsWith('/')) {
    await handleAdminCommand(message);
    return;
  }

  await handleAnswerMessage(message);
}

// /unban <id> — lifts a ban. Other commands are ignored.
async function handleAdminCommand(message) {
  const [command, arg] = message.text.trim().split(/\s+/);
  if (command.split('@')[0] !== '/unban') return;

  const reply = (text) => api.sendMessage({
    chat_id: message.chat.id,
    text,
    reply_parameters: { message_id: message.message_id },
  });

  const userId = Number(arg);
  if (!arg || !Number.isSafeInteger(userId)) {
    await reply('Usage: /unban <user id>');
    return;
  }

  const unbanned = await unbanUser(userId);
  await reply(unbanned ? `✅ User ${userId} unbanned` : `User ${userId} is not banned`);
}
