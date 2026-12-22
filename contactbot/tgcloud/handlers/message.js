// handlers/message.js — runs on each `message` update. The file name is the
// Telegram update type; the platform calls the default export with the matching
// payload (here, a Message). The full update is available as `ctx.update`.

import { api } from "sdk";

import { isBanned } from '../lib/utils/users.js';
import { buildSignature } from '../lib/utils/signature.js';
import { forwardToAdmin } from '../lib/features/forward.js';
import { markDelivered } from '../lib/utils/delivered.js';
import { handleAdminMessage } from '../lib/features/admin.js';
import { ADMIN_ID, WELCOME_MESSAGE } from '../lib/config.js';

export default async function (message, ctx) {
  // The admin's messages are answers and commands, not something to forward.
  if (message.from.id === ADMIN_ID) {
    await handleAdminMessage(message);
    return;
  }

  // Users' commands are not forwarded.
  if (message.text?.startsWith('/')) {
    if (message.text === "/start") {
      await api.sendMessage({
        chat_id: message.from.id,
        text: WELCOME_MESSAGE
      });
    }
    return;
  }

  // Banned users are ignored completely.
  if (await isBanned(message.from.id)) return;

  const signature = buildSignature(message);
  await forwardToAdmin(message, signature);

  // Only reached when forwarding succeeded.
  await markDelivered(message);
}
