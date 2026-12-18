// Builds a CSV string. A UTF-8 BOM is prepended so Excel shows Arabic text correctly.
// Cells starting with = + - @ are prefixed with an apostrophe to block spreadsheet formula injection.
export function toCsv(rows, columns) {
  const escapeCell = (value) => {
    let text = value == null ? '' : String(value);
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };

  const header = columns.map((c) => escapeCell(c.label)).join(',');
  const body = rows.map((row) => columns.map((c) => escapeCell(row[c.key])).join(','));
  return `﻿${[header, ...body].join('\r\n')}`;
}
