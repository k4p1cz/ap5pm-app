// Build stringu pro QR platbu podle standardu Short Payment Descriptor (SPD).
const MAX_MESSAGE_LENGTH = 60;

const sanitizeMessage = (message: string): string =>
  message
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/gu, '')
    .replace(/\*/g, ' ')
    .trim()
    .slice(0, MAX_MESSAGE_LENGTH);

export const buildSpaydString = (iban: string, amount: number, message: string): string => {
  const parts = [`SPD*1.0`, `ACC:${iban}`, `AM:${amount.toFixed(2)}`, `CC:CZK`];
  const sanitized = sanitizeMessage(message);
  if (sanitized) {
    parts.push(`MSG:${sanitized}`);
  }
  return parts.join('*');
};
