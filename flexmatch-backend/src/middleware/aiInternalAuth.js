// Used by the Node backend to attach the internal shared secret when
// proxying calls to the FastAPI service. The same secret is required
// inbound on the FastAPI side (see flexmatch-ai/main.py).

const getAIHeaders = () => {
  const secret = process.env.AI_INTERNAL_SECRET;
  return secret ? { 'x-internal-secret': secret } : {};
};

module.exports = { getAIHeaders };
