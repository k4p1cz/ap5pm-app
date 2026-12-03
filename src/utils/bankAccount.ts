const CZ_ACCOUNT_PATTERN = /^(?:(\d{1,6})-)?(\d{1,10})\/(\d{4})$/;
const CZ_IBAN_PATTERN = /^CZ\d{22}$/;

const mod97 = (numericValue: string): number => {
  let remainder = 0;
  for (const digit of numericValue) {
    remainder = (remainder * 10 + Number(digit)) % 97;
  }
  return remainder;
};

const toNumericValue = (value: string): string =>
  value.replace(/[A-Z]/g, (letter) => String(letter.charCodeAt(0) - 55));

const isValidIban = (iban: string): boolean => mod97(toNumericValue(iban.slice(4) + iban.slice(0, 4))) === 1;

const buildCzechIban = (bankCode: string, prefix: string, number: string): string => {
  const bban = bankCode + prefix.padStart(6, '0') + number.padStart(10, '0');
  const checkDigits = 98 - mod97(toNumericValue(bban + 'CZ00'));
  return `CZ${String(checkDigits).padStart(2, '0')}${bban}`;
};

export const parseCzechBankAccount = (input: string): string | undefined => {
  const normalized = input.replace(/\s/g, '').toUpperCase();

  const match = CZ_ACCOUNT_PATTERN.exec(normalized);
  if (match) {
    const [, prefix = '', number, bankCode] = match;
    return buildCzechIban(bankCode, prefix, number);
  }

  return CZ_IBAN_PATTERN.test(normalized) && isValidIban(normalized) ? normalized : undefined;
};
