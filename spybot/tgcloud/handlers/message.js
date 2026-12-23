// Direct chat with the bot.
import { api } from 'sdk';
import { saveUser } from '../lib/users.js';

const WELCOME = `👋 I save messages people send you and report when they are edited or deleted.

To start, open <a href="tg://settings/edit">Settings</a>, Chat Automation, add @logsy_bot and choose the chats it can access.

I can only recover messages received after I was connected.`;

export default async function (message) {
  if (message.chat.type !== 'private' || !message.text?.startsWith('/start')) return;
  await saveUser(message.from);
  await api.sendMessage({ chat_id: message.chat.id, text: WELCOME, parse_mode: 'HTML' });
}
