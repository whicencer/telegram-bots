import { table, integer, text, boolean, sql } from 'sdk/db';

// Your database tables go here as named exports. Deploying this file registers the
// schema; applying the changes (a migration) updates the database.

// Uncomment to define your first table:
export const users = table('users', {
  id:             integer('id').primaryKey({ autoIncrement: true }),
  tgId:           integer('tg_id').unique(),
  name:           text('name').notNull(),
  username:       text('username'),
  messages_count: integer('messages_count'),
  is_banned:      boolean('is_banned').default(false),
  created:        integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});
