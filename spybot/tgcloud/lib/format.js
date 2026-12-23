// Text with Telegram entities. JS strings and entity offsets both count UTF-16
// units, so `length` works as an offset.

// Joins strings and { text, entities } into one { text, entities }.
export function join(...parts) {
  let text = '';
  const entities = [];
  for (const part of parts) {
    const rich = typeof part === 'string' ? { text: part, entities: [] } : part;
    for (const entity of rich.entities) entities.push({ ...entity, offset: entity.offset + text.length });
    text += rich.text;
  }
  return { text, entities };
}

function wrap(content, entity) {
  const { text, entities } = join(content);
  return { text, entities: [{ ...entity, offset: 0, length: text.length }, ...entities] };
}

export const bold = (content) => wrap(content, { type: 'bold' });

// Telegram does not allow a quote inside a quote.
export function quote(content) {
  const { text, entities } = join(content);
  return wrap({ text, entities: entities.filter(({ type }) => !type.endsWith('blockquote')) }, { type: 'blockquote' });
}

export function truncate({ text, entities }, maxLength) {
  if (text.length <= maxLength) return { text, entities };
  // Do not cut an emoji in half.
  const end = /[\uD800-\uDBFF]/.test(text[maxLength - 1]) ? maxLength - 1 : maxLength;
  return {
    text: `${text.slice(0, end)}…`,
    entities: entities
      .filter((entity) => entity.offset < end)
      .map((entity) => ({ ...entity, length: Math.min(entity.length, end - entity.offset) })),
  };
}

// A link to the dialog with a user or a private chat.
export function userLink({ id, first_name, last_name, username }) {
  const name = [first_name, last_name].filter(Boolean).join(' ') || `id ${id}`;
  return wrap(name, { type: 'text_link', url: username ? `https://t.me/${username}` : `tg://user?id=${id}` });
}

export function duration(seconds) {
  const plural = (count, unit) => `${count} ${unit}${count === 1 ? '' : 's'}`;
  if (seconds < 60) return `${seconds} sec`;
  if (seconds < 60 * 60) return `${Math.floor(seconds / 60)} min`;
  if (seconds < 24 * 60 * 60) return plural(Math.floor(seconds / 60 / 60), 'hour');
  return plural(Math.floor(seconds / 24 / 60 / 60), 'day');
}
