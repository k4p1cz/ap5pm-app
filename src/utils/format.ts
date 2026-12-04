const currencyFormatter = new Intl.NumberFormat('cs-CZ', { style: 'currency', currency: 'CZK' });

export const formatAmount = (amount: number): string => currencyFormatter.format(amount);

export const formatDate = (isoDate: string): string => {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('cs-CZ');
};

//formát YYYY-MM-DD.
export const todayIsoDate = (): string => new Date().toLocaleDateString('sv-SE');
