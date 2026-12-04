export type ExpenseType = 'shared' | 'personal';

export type EventStatus = 'active' | 'finished';

export interface Expense {
  id: string;
  eventId: string;
  description: string;
  amount: number;
  type: ExpenseType;
  createdAt: string;
}

export interface AppEvent {
  id: string;
  name: string;
  description: string;
  date: string;
  status: EventStatus;
  ownerId: string;
  participantIds: string[];
  createdAt: string;
}

export type NewEvent = Pick<AppEvent, 'name' | 'description' | 'date'>;

export type NewExpense = Pick<Expense, 'description' | 'amount' | 'type'>;
