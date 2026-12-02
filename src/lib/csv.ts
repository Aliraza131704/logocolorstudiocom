/** Quote a CSV cell and prevent untrusted values from becoming formulas. */
export function csvCell(value: unknown): string {
  let text = String(value ?? "");
  if (/^\s*[=+@\-\t\r\n]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}