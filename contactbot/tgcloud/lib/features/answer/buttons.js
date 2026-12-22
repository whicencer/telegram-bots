// The Answer and Cancel buttons.
//
// Answer button  → callback_data "answer:<user id>"
// Cancel button  → callback_data "answer_cancel"

const ANSWER_PREFIX = 'answer:';
export const CANCEL_DATA = 'answer_cancel';

export function answerButton(userId) {
  return { text: 'Answer', callback_data: `${ANSWER_PREFIX}${userId}` };
}

export function cancelButton() {
  return { text: 'Cancel', callback_data: CANCEL_DATA };
}

// The user id from an Answer button's callback_data, or null for other buttons.
export function parseAnswerData(data) {
  if (!data?.startsWith(ANSWER_PREFIX)) return null;
  const userId = Number(data.slice(ANSWER_PREFIX.length));
  return Number.isSafeInteger(userId) ? userId : null;
}
