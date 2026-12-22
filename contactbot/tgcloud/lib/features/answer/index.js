// The admin's answer to a user, from start to finish:
//   1. startAnswer         — Answer button pressed: ask the admin for the answer.
//   2. handleAnswerMessage — the admin wrote something: send it to the user.
//   3. cancelAnswer        — Cancel button pressed: leave answer mode.
//
// This is the feature's public module: code outside this folder imports only it.

import { api, BotApiError } from 'sdk';
import { getState, setState, clearState } from './state.js';
import { openPrompt, closePrompt } from './prompt.js';
import { canBeAnswer, sendAnswer } from './send.js';

export { answerButton, parseAnswerData, CANCEL_DATA } from './buttons.js';

// Answer button: asks the admin to write the answer and turns answer mode on.
export async function startAnswer(query, userId) {
  const adminId = query.from.id;
  const adminChat = query.message.chat.id;

  // Pressing Answer again switches to the new user; the old prompt is closed.
  const previous = await getState(adminId);
  if (previous) {
    await closePrompt(adminChat, previous.promptId, `Answer to ${previous.userId} cancelled`);
  }

  const prompt = await openPrompt(adminChat, query.message.message_id, userId);
  await setState(adminId, { userId, promptId: prompt.message_id });

  await api.answerCallbackQuery({ callback_query_id: query.id });
}

// Cancel button: turns answer mode off.
export async function cancelAnswer(query) {
  const adminId = query.from.id;
  const answer = await getState(adminId);
  await clearState(adminId);

  const text = answer ? `Answer to ${answer.userId} cancelled` : 'Answer cancelled';
  await closePrompt(query.message.chat.id, query.message.message_id, text);

  await api.answerCallbackQuery({ callback_query_id: query.id, text: 'Cancelled' });
}

// The admin's message: in answer mode it goes to the user being answered,
// otherwise the bot only says how to start an answer.
export async function handleAnswerMessage(message) {
  const adminChat = message.chat.id;
  const answer = await getState(message.from.id);

  if (!answer) {
    await api.sendMessage({
      chat_id: adminChat,
      text: 'To answer a user, press Answer under their message.',
    });
    return;
  }

  if (!canBeAnswer(message)) {
    await api.sendMessage({
      chat_id: adminChat,
      text: 'Only text or an image (with or without a caption) can be sent as an answer.',
      reply_parameters: { message_id: message.message_id },
    });
    return;
  }

  try {
    await sendAnswer(answer.userId, message);
  } catch (err) {
    if (!(err instanceof BotApiError)) throw err;
    // E.g. the user blocked the bot. Answer mode stays on so the admin can cancel.
    await api.sendMessage({
      chat_id: adminChat,
      text: `Could not send the answer to ${answer.userId}: ${err.description}`,
      reply_parameters: { message_id: message.message_id },
    });
    return;
  }

  await clearState(message.from.id);
  await closePrompt(adminChat, answer.promptId, `✅ Answer sent to ${answer.userId}`);
}
