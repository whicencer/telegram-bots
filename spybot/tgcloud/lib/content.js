// What a message contains: text or one of the supported media types.

const MEDIA = {
  photo:      { label: '🖼 Photo',         method: 'sendPhoto',     hasCaption: true },
  video:      { label: '🎬 Video',         method: 'sendVideo',     hasCaption: true },
  voice:      { label: '🎤 Voice message', method: 'sendVoice',     hasCaption: true },
  video_note: { label: '📹 Video message', method: 'sendVideoNote', hasCaption: false },
  sticker:    { label: '🏷 Sticker',       method: 'sendSticker',   hasCaption: false },
};

// → { type, label, method, hasCaption, fileId, uniqueId } or null
export function getMedia(message) {
  const type = Object.keys(MEDIA).find((key) => message[key]);
  if (!type) return null;
  // A photo is a list of sizes, the largest one is last.
  const file = type === 'photo' ? message.photo.at(-1) : message[type];
  return { type, ...MEDIA[type], fileId: file.file_id, uniqueId: file.file_unique_id };
}

// The text or the caption, with its formatting.
export function getText(message) {
  return {
    text: message.text ?? message.caption ?? '',
    entities: message.entities ?? message.caption_entities ?? [],
  };
}

export const isSupported = (message) => Boolean(message.text || getMedia(message));

// Telegram also sends "edited" updates when nothing visible has changed, for
// example when a link preview has loaded.
export function isSameContent(a, b) {
  const key = (message) => JSON.stringify([getText(message), getMedia(message)?.uniqueId]);
  return key(a) === key(b);
}
