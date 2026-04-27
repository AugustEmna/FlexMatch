// Escape user-provided strings before passing into a Mongo $regex query
// to prevent ReDoS and unintended pattern matches.
module.exports = function escapeRegex(str = '') {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};
