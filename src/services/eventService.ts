import type { AppEvent, Expense, NewEvent, NewExpense } from '../types/event';

const events: AppEvent[] = [];
const expenses: Expense[] = [];

const createId = (): string => crypto.randomUUID();

export const eventService = {
  async listEvents(): Promise<AppEvent[]> {
    return [...events].sort((a, b) => b.date.localeCompare(a.date));
  },

  async getEvent(id: string): Promise<AppEvent | undefined> {
    return events.find((event) => event.id === id);
  },

  async createEvent(input: NewEvent): Promise<AppEvent> {
    const event: AppEvent = {
      ...input,
      id: createId(),
      status: 'active',
      participants: [],
      createdAt: new Date().toISOString(),
    };
    events.push(event);
    return event;
  },

  async finishEvent(id: string): Promise<void> {
    const event = events.find((item) => item.id === id);
    if (event) {
      event.status = 'finished';
    }
  },

  async listExpenses(eventId: string): Promise<Expense[]> {
    return expenses
      .filter((expense) => expense.eventId === eventId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async addExpense(eventId: string, input: NewExpense): Promise<Expense> {
    const expense: Expense = {
      ...input,
      id: createId(),
      eventId,
      createdAt: new Date().toISOString(),
    };
    expenses.push(expense);
    return expense;
  },
};
