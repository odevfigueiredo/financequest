export async function share(csv) {
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'financequest.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
