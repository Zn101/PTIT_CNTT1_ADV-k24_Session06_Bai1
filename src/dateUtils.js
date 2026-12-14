export function formatDateVN(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
}

export function formatTime24(timeValue) {
  if (!timeValue || typeof timeValue !== 'string') return '';
  return timeValue.slice(0, 5);
}
