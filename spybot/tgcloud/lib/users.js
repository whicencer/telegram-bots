import { api, db } from 'sdk';
import { eq } from 'sdk/db';
import { users } from '../schema.js';

// Creates the user or updates their name, username and the given extra fields.
// A new user has `connectionId: null` until they connect the bot; /start does not
// reset the connection of someone who already did.
export async function saveUser(user, extra = {}) {
  const fields = {
    name: [user.first_name, user.last_name].filter(Boolean).join(' '),
    username: user.username ?? null,
    ...extra,
  };
  await db.insert(users).values({ tgId: user.id, ...fields })
    .onConflictDoUpdate({ target: users.tgId, set: fields }).run();
}

export function saveConnection(connection) {
  return saveUser(connection.user, { connectionId: connection.id, isConnected: connection.is_enabled });
}

// Telegram id of the user who connected the bot.
export async function getOwnerId(connectionId) {
  const user = await db.select().from(users).where(eq(users.connectionId, connectionId)).get();
  if (user) return user.tgId;

  // Connected before the bot started saving users: ask Telegram once.
  const connection = await api.getBusinessConnection({ business_connection_id: connectionId });
  await saveConnection(connection);
  return connection.user.id;
}
