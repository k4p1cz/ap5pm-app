import { describe, expect, it } from 'vitest';

import type { Expense } from '../types/event';

import { calculateSettlement } from './settlement';

const expense = (amount: number, type: Expense['type']): Expense => ({
  id: `id-${amount}-${type}`,
  eventId: 'event-1',
  description: 'test',
  amount,
  type,
  createdAt: '2026-12-03T10:00:00.000Z',
});

describe('calculateSettlement', () => {
  it('rozdělí společné výdaje rovným dílem mezi všechny účastníky', () => {
    const result = calculateSettlement([expense(300, 'shared')], ['owner', 'a', 'b'], 'owner');
    expect(result.totalShared).toBe(300);
    expect(result.sharePerParticipant).toBe(100);
    expect(result.debts).toEqual([
      { uid: 'a', amount: 100 },
      { uid: 'b', amount: 100 },
    ]);
  });

  it('nezapočítává osobní výdaje', () => {
    const result = calculateSettlement([expense(300, 'shared'), expense(500, 'personal')], ['owner', 'a'], 'owner');
    expect(result.totalShared).toBe(300);
    expect(result.debts).toEqual([{ uid: 'a', amount: 150 }]);
  });

  it('zaokrouhluje podíl na haléře', () => {
    const result = calculateSettlement([expense(100, 'shared')], ['owner', 'a', 'b'], 'owner');
    expect(result.sharePerParticipant).toBe(33.33);
  });

  it('vrátí prázdné dluhy, když je zakladatel jediný účastník', () => {
    const result = calculateSettlement([expense(300, 'shared')], ['owner'], 'owner');
    expect(result.sharePerParticipant).toBe(300);
    expect(result.debts).toEqual([]);
  });

  it('vrátí nuly bez výdajů', () => {
    const result = calculateSettlement([], ['owner', 'a'], 'owner');
    expect(result.totalShared).toBe(0);
    expect(result.sharePerParticipant).toBe(0);
    expect(result.debts).toEqual([{ uid: 'a', amount: 0 }]);
  });

  it('sečte více společných výdajů', () => {
    const result = calculateSettlement([expense(200, 'shared'), expense(400, 'shared')], ['owner', 'a'], 'owner');
    expect(result.totalShared).toBe(600);
    expect(result.debts).toEqual([{ uid: 'a', amount: 300 }]);
  });
});
