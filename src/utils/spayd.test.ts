import { describe, expect, it } from 'vitest';

import { buildSpaydString } from './spayd';

describe('buildSpaydString', () => {
  it('sestaví platební řetězec s IBAN, částkou a zprávou', () => {
    expect(buildSpaydString('CZ6508000000192000145399', 300, 'EventSplit Pivo')).toBe(
      'SPD*1.0*ACC:CZ6508000000192000145399*AM:300.00*CC:CZK*MSG:EventSplit Pivo',
    );
  });

  it('formátuje částku na dvě desetinná místa', () => {
    expect(buildSpaydString('CZ6508000000192000145399', 33.333, '')).toBe(
      'SPD*1.0*ACC:CZ6508000000192000145399*AM:33.33*CC:CZK',
    );
  });

  it('odstraní diakritiku a hvězdičky ze zprávy', () => {
    expect(buildSpaydString('CZ6508000000192000145399', 100, 'Výlet*na Sněžku')).toContain('MSG:Vylet na Snezku');
  });

  it('zkrátí zprávu na 60 znaků', () => {
    const result = buildSpaydString('CZ6508000000192000145399', 100, 'a'.repeat(100));
    expect(result).toContain(`MSG:${'a'.repeat(60)}`);
    expect(result).not.toContain('a'.repeat(61));
  });

  it('vynechá prázdnou zprávu', () => {
    expect(buildSpaydString('CZ6508000000192000145399', 100, '   ')).toBe(
      'SPD*1.0*ACC:CZ6508000000192000145399*AM:100.00*CC:CZK',
    );
  });
});
