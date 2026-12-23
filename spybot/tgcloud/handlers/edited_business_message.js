// A message in a chat of a user who connected the bot was edited.
import { isSameContent } from '../lib/content.js';
import { replaceMessage } from '../lib/messages.js';
import { notifyEdited } from '../lib/notifications.js';
import { getOwnerId } from '../lib/users.js';

export default async function (message) {
  if (message.from.is_bot) return;
  const ownerId = await getOwnerId(message.business_connection_id);
  if (message.from.id === ownerId) return;

  const before = await replaceMessage(ownerId, message);
  if (before && !isSameContent(before, message)) await notifyEdited(ownerId, before, message);
}
