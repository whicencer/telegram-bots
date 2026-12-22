import { db } from 'sdk';
import { eq } from 'sdk/db';
import { users } from '../../schema.js';

// True if the Telegram user is in `users` with is_banned set.
export async function isBanned(tgId) {
  const user = await db.select({ is_banned: users.is_banned }).from(users).where(eq(users.tgId, tgId)).get();
  return user?.is_banned === true;
}

// Marks the user banned, adding them to `users` if they are not there yet
// (name is required by the table).
export async function banUser(tgId, name, username) {
  await db.insert(users)
    .values({ tgId, name, username, is_banned: true })
    .onConflictDoUpdate({ target: users.tgId, set: { is_banned: true } })
    .run();
}

// True if the user was banned and is now unbanned.
export async function unbanUser(tgId) {
  if (!await isBanned(tgId)) return false;
  await db.update(users).set({ is_banned: false }).where(eq(users.tgId, tgId)).run();
  return true;
}
