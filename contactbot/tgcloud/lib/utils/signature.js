// Signature added to every message forwarded to the admin:
//   👤 <first name> (Source: <link to the original chat>)   ← Source only for forwards

// Builds the signature only: who sent it and, for forwarded messages, the source.
// Returns { text, entities } — the source link is a text_link entity.
export function buildSignature(message) {
  let text = `👤 ${message.from.first_name}`;
  const entities = [];

  const origin = message.forward_origin;
  if (origin) {
    const chat = origin.chat ?? origin.sender_chat;
    const user = origin.sender_user;
    const title = chat?.title ?? user?.first_name ?? origin.sender_user_name ?? 'unknown';
    const username = chat?.username ?? user?.username;

    text += ' (Source: ';
    if (username) {
      entities.push({
        type: 'text_link',
        offset: text.length,
        length: title.length,
        url: `https://t.me/${username}`,
      });
    }
    text += `${title})`;
  }

  return { text, entities };
}

// Original text + blank line + signature, with the signature's entities shifted
// to their new position (offsets are UTF-16 units, same as JS string length).
export function appendSignature(text = '', entities = [], signature) {
  const prefix = text ? `${text}\n\n` : '';
  return {
    text: prefix + signature.text,
    entities: [
      ...entities,
      ...signature.entities.map((e) => ({ ...e, offset: e.offset + prefix.length })),
    ],
  };
}
