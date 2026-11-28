import { campaignKeys } from '../../src/quote.js';

export function track(env, event, dimension, fields) {
  const campaign = campaignKeys.map(key => {
    const value = fields.get(key) ?? '';
    return /^[a-z\d][a-z\d._-]{0,63}$/i.test(value) ? value : '';
  });
  try {
    env.NTS_ANALYTICS?.writeDataPoint({ indexes: [event], blobs: [event, dimension, ...campaign] });
  } catch {
    // Analytics must never cause a successful inquiry to be retried.
  }
}
