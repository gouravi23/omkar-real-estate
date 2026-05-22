export function formatPrice(price: number): string {
  if (price >= 10000000) {
    const cr = price / 10000000;
    // Strip trailing zero if it's an integer
    return `₹${Number.isInteger(cr) ? cr : cr.toFixed(2)} Cr`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(price);
}

export function formatArea(area: number): string {
  return `${new Intl.NumberFormat('en-IN').format(area)} sq.ft`;
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(new Date(dateString));
}
