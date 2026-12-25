export const dayKey = (date = new Date()) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
// Accept Brazilian grouping or an ungrouped decimal value. Reject signs, stray text and ambiguous decimals.
export function money(text) {
  const value = String(text ?? '')
    .trim()
    .replace(/^R\$\s*/, '');
  if (!/^(?:\d{1,9}(?:[,.]\d{1,2})?|\d{1,3}(?:\.\d{3}){1,2}(?:,\d{1,2})?)$/.test(value)) return null;
  return Number((/\.\d{3}/.test(value) ? value.replace(/\./g, '') : value).replace(',', '.'));
}

export const normalizeSearch = (str) =>
  str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
