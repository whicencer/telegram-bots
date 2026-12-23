// Notifications about edited and deleted messages.
import { api } from 'sdk';
import { getMedia, getText } from './content.js';
import { bold, duration, join, quote, truncate, userLink } from './format.js';

// Telegram allows 4096 characters in a message and 1024 in a caption. The rest
// of the message limit is left for the template itself.
const MAX_CAPTION = 1024;
const MAX_DELETED_TEXT = 3700;
const MAX_EDITED_TEXT = 1800;   // there are two texts in this one

async function sendText(ownerId, { text, entities }) {
  const { message_id } = await api.sendMessage({
    chat_id: ownerId, text, entities, link_preview_options: { is_disabled: true },
  });
  return message_id;
}

// Sends the file of `message` as a reply to the notification.
async function sendMedia(ownerId, replyTo, message, caption) {
  const media = getMedia(message);
  if (!media) return;
  await api[media.method]({
    chat_id: ownerId,
    [media.type]: media.fileId,
    reply_parameters: { message_id: replyTo },
    ...(media.hasCaption && caption.text.length <= MAX_CAPTION && {
      caption: caption.text, caption_entities: caption.entities,
    }),
  });
}

// What to quote: the text, the kind of media, or both. With a caption, the kind
// of media is named only if `showMedia` is set.
function content(message, maxLength, showMedia) {
  const text = truncate(getText(message), maxLength);
  if (message.text || (text.text && !showMedia)) return text;
  const label = getMedia(message)?.label ?? '📎 File';
  return text.text ? join(`${label}\n`, text) : join(label);
}

export async function notifyEdited(ownerId, before, after) {
  const isMediaChanged = getMedia(before)?.uniqueId !== getMedia(after)?.uniqueId;

  const notification = await sendText(ownerId, join(
    '✏️ ', bold('Message edited'), `\nafter ${duration(after.edit_date - after.date)}\n\n`,
    'Chat with: ', userLink(after.chat), '\n\n',
    'Before:\n', quote(content(before, MAX_EDITED_TEXT, isMediaChanged)), '\n\n',
    'Now:\n', quote(content(after, MAX_EDITED_TEXT, isMediaChanged)),
  ));

  if (isMediaChanged) {
    await sendMedia(ownerId, notification, before, bold('Before'));
    await sendMedia(ownerId, notification, after, bold('Now'));
  } else {
    await sendMedia(ownerId, notification, after, getText(after));
  }
}

export async function notifyDeleted(ownerId, message, deletedAt) {
  const notification = await sendText(ownerId, join(
    '🗑 ', bold('Deleted message'), ` after ${duration(deletedAt - message.date)}\n\n`,
    'Message from ', userLink(message.from), ' was deleted in chat with ', userLink(message.chat), ':\n\n',
    quote(content(message, MAX_DELETED_TEXT, true)),
  ));
  await sendMedia(ownerId, notification, message, getText(message));
}
