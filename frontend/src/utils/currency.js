export function formatKsh(amount) {
  const num = Number(amount) || 0;
  const formattedAmount = new Intl.NumberFormat("en-KE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
  return `KSh ${formattedAmount}`;
}