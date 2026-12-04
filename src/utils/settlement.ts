import type { Expense } from '../types/event';

export interface SettlementDebt {
  uid: string;
  amount: number;
}

export interface Settlement {
  totalShared: number;
  sharePerParticipant: number;
  debts: SettlementDebt[];
}

// Společné výdaje se dělí rovným dílem mezi všechny účastníky včetně zakladatele.
// Každý účastník kromě zakladatele mu dluží svůj podíl; zbytek po zaokrouhlení nese zakladatel.
export const calculateSettlement = (expenses: Expense[], participantIds: string[], ownerId: string): Settlement => {
  const totalShared = expenses
    .filter((expense) => expense.type === 'shared')
    .reduce((total, expense) => total + expense.amount, 0);

  const count = participantIds.length;
  const sharePerParticipant = count > 0 ? Math.round((totalShared / count) * 100) / 100 : 0;

  const debts = participantIds.filter((uid) => uid !== ownerId).map((uid) => ({ uid, amount: sharePerParticipant }));

  return { totalShared, sharePerParticipant, debts };
};
