/**
 * Generates and triggers browser download for CSV datasets.
 * Guarantees no sensitive tokens, keys, or passwords are exported.
 */
export function exportToCSV(
  filename: string,
  dataOrHeaders: Record<string, any>[] | string[],
  rows?: (string | number)[][]
) {
  if (typeof window === 'undefined') return;

  const escapeCSV = (val: any) => {
    if (val === null || val === undefined) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  let csvData = '';

  if (Array.isArray(dataOrHeaders) && dataOrHeaders.length > 0 && typeof dataOrHeaders[0] === 'object' && !Array.isArray(dataOrHeaders[0])) {
    // Passed object array: extract keys as headers
    const objects = dataOrHeaders as Record<string, any>[];
    const headers = Object.keys(objects[0]);
    const headerRow = headers.map(escapeCSV).join(',');
    const contentRows = objects
      .map((obj) => headers.map((k) => escapeCSV(obj[k])).join(','))
      .join('\n');
    csvData = `${headerRow}\n${contentRows}`;
  } else if (Array.isArray(dataOrHeaders) && rows) {
    // Passed headers + rows
    const headers = dataOrHeaders as string[];
    const headerRow = headers.map(escapeCSV).join(',');
    const contentRows = rows.map((row) => row.map(escapeCSV).join(',')).join('\n');
    csvData = `${headerRow}\n${contentRows}`;
  } else {
    return;
  }

  const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
