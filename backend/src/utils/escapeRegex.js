/**
 * Escape user input before embedding it in a RegExp (search filters).
 */
export default function escapeRegex(value = "") {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
