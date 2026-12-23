// The bot was connected to an account, disconnected, or its access changed.
import { api } from 'sdk';
import { saveConnection } from '../lib/users.js';

export default async function (connection) {
  await saveConnection(connection);
  await api.sendMessage({
    chat_id: connection.user.id,
    text: connection.is_enabled
      ? '✅ Connected.'
      : '⏸ Disconnected.',
  });
}
