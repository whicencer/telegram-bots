import { api } from 'sdk';
import { appendSignature } from '../utils/signature.js';
import { answerButton } from './answer/index.js';
import { banButton } from './ban.js';
import { ADMIN_ID } from '../config.js';

// Works out what the user sent and sends it to the admin with the signature.
// Text, photos and videos get the signature appended; video notes, stickers,
// voice messages and anything else get it as a reply. The message with the
// signature carries the Answer and Ban buttons.
export async function forwardToAdmin(message, signature) {
  const chat_id = ADMIN_ID;
  const reply_markup = {
    inline_keyboard: [[answerButton(message.from.id), banButton(message.from.id)]]
  };

  if (message.text) {
    const { text, entities } = appendSignature(message.text, message.entities, signature);
    await api.sendMessage({
      chat_id,
      text,
      entities,
      reply_markup,
      link_preview_options: { is_disabled: true }
    });
    return;
  }

  if (message.photo || message.video) {
    const { text, entities } = appendSignature(message.caption, message.caption_entities, signature);
    await api.copyMessage({
      chat_id,
      from_chat_id: message.chat.id,
      message_id: message.message_id,
      caption: text,
      caption_entities: entities,
      link_preview_options: { is_disabled: true },
      reply_markup
    });
    return;
  }

  // Video notes, stickers, voice messages and anything else: copy as is.
  const sent = await api.copyMessage({ chat_id, from_chat_id: message.chat.id, message_id: message.message_id });

  await api.sendMessage({
    chat_id,
    text: signature.text,
    entities: signature.entities,
    link_preview_options: { is_disabled: true },
    reply_parameters: { message_id: sent.message_id },
    reply_markup
  });
}
