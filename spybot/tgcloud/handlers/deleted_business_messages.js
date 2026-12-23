// Messages were deleted in a chat of a user who connected the bot. Telegram
// sends only their ids, so the content is taken from the database.
import { deleteMessages } from '../lib/messages.js';
import { notifyDeleted } from '../lib/notifications.js';
import { getOwnerId } from '../lib/users.js';

export default async function ({ business_connection_id, chat, message_ids }) {
  const ownerId = await getOwnerId(business_connection_id);
  for (const { payload, deletedAt } of await deleteMessages(ownerId, chat.id, message_ids)) {
    try {
      await notifyDeleted(ownerId, payload, deletedAt);
    } catch (error) {
      // One failed notification must not stop the others.
      console.error(error);
    }
  }
}
