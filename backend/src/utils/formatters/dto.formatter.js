/**
 * Canonical DTO (Data Transfer Object) helpers.
 * Guarantees consistent `id` exposure and strips internal Mongoose / security
 * fields (`_id`, `__v`, `password`, `token_version`, `security`) across all API responses.
 */

const INTERNAL_FIELDS = new Set(["__v", "password", "token_version", "security"]);

export const toPlain = (doc) => {
  if (!doc) return null;
  if (typeof doc.toJSON === "function") return doc.toJSON();
  if (typeof doc.toObject === "function") return doc.toObject();
  return { ...doc };
};

export const normalizeId = (doc) => {
  if (!doc) return null;
  if (Array.isArray(doc)) return doc.map(normalizeId);
  const plain = toPlain(doc);
  if (plain._id !== undefined && plain.id === undefined) {
    plain.id = String(plain._id);
  }
  delete plain.__v;
  return plain;
};

export const toUserDTO = (user) => {
  if (!user) return null;
  const plain = toPlain(user);
  const out = {};
  for (const [k, v] of Object.entries(plain)) {
    if (INTERNAL_FIELDS.has(k) || k === "_id") continue;
    out[k] = v;
  }
  out.id = String(plain.id || plain._id);
  if (out.profile === undefined) {
    out.profile = { bio: "", avatar_url: "", headline: "", social_links: {} };
  }
  return out;
};

export const toPaginationDTO = ({ total = 0, page = 1, limit = 20 }) => ({
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit) || 1,
});

export default { toPlain, normalizeId, toUserDTO, toPaginationDTO };
