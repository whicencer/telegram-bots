import { table, integer, text, boolean, json, uniqueIndex, sql } from 'sdk/db';

// Everyone who started the bot or connected it to their account.
export const users = table('users', {
  id:           integer('id').primaryKey({ autoIncrement: true }),
  tgId:         integer('tg_id').unique(),
  name:         text('name').notNull(),
  username:     text('username'),
  connectionId: text('connection_id'),   // the business connection, null until connected
  isConnected:  boolean('is_connected').default(false),
  created:      integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
}, (t) => ({
  connectionIdx: uniqueIndex('uidx_users_connection').on(t.connectionId),
}));

// Messages people sent to a user, in their latest version. Deleted messages stay
// here with `deletedAt` set. Chat and message ids can repeat between users, so
// always filter by `ownerId` too.
export const messages = table('messages', {
  id:        integer('id').primaryKey({ autoIncrement: true }),
  ownerId:   integer('owner_id').notNull(),   // users.tgId of the user who connected the bot
  chatId:    integer('chat_id').notNull(),
  messageId: integer('message_id').notNull(),
  payload:   json('payload').notNull(),       // the Bot API Message
  sentAt:    integer('sent_at').notNull(),    // unix seconds
  deletedAt: integer('deleted_at'),           // unix seconds
}, (t) => ({
  ownerMessageIdx: uniqueIndex('uidx_messages_owner_message').on(t.ownerId, t.chatId, t.messageId),
}));
