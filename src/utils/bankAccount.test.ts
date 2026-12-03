import { describe, expect, it } from 'vitest';

import { parseCzechBankAccount } from './bankAccount';

describe('parseCzechBankAccount', () => {
  it('převede český účet s předčíslím na IBAN', () => {
    expect(parseCzechBankAccount('19-2000145399/0800')).toBe('CZ6508000000192000145399');
  });

  it('převede český účet bez předčíslí na IBAN', () => {
    expect(parseCzechBankAccount('2000145399/0800')).toBe('CZ7908000000002000145399');
  });

  it('přijme IBAN s mezerami a vrátí ho bez nich', () => {
    expect(parseCzechBankAccount('CZ65 0800 0000 1920 0014 5399')).toBe('CZ6508000000192000145399');
  });

  it('odmítne IBAN s chybným kontrolním součtem', () => {
    expect(parseCzechBankAccount('CZ6608000000192000145399')).toBeUndefined();
  });

  it('odmítne neplatný formát', () => {
    expect(parseCzechBankAccount('moje účet')).toBeUndefined();
    expect(parseCzechBankAccount('')).toBeUndefined();
  });
});
