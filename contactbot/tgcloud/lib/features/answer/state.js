// Answer mode. While it is on, kv key `answer:<admin id>` holds
// { userId, promptId }: who gets the answer, and the "write your answer"
// message whose Cancel button is shown.

import { kv } from 'sdk';

// Answer mode ends by itself after a day if the admin never writes.
const STATE_TTL = 24 * 60 * 60;

const stateKey = (adminId) => `answer:${adminId}`;

// { userId, promptId }, or null when the admin is not answering anyone.
export async function getState(adminId) {
  return kv.get(stateKey(adminId), { consistent: true });
}

export async function setState(adminId, state) {
  await kv.set(stateKey(adminId), state, { ttl: STATE_TTL });
}

export async function clearState(adminId) {
  await kv.delete(stateKey(adminId));
}
