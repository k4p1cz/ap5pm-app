import {
  addDoc,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
  type DocumentSnapshot,
} from 'firebase/firestore';

import type { AppEvent, Expense, NewEvent, NewExpense } from '../types/event';

import { db } from './firebase';

const eventsRef = collection(db, 'events');
const eventDoc = (id: string) => doc(db, 'events', id);
const expensesRef = (eventId: string) => collection(db, 'events', eventId, 'expenses');

const toEvent = (snapshot: DocumentSnapshot): AppEvent => ({
  id: snapshot.id,
  ...(snapshot.data() as Omit<AppEvent, 'id'>),
});

const toExpense = (snapshot: DocumentSnapshot): Expense => ({
  id: snapshot.id,
  ...(snapshot.data() as Omit<Expense, 'id'>),
});

export const eventService = {
  async listEvents(uid: string): Promise<AppEvent[]> {
    const snapshot = await getDocs(query(eventsRef, where('participantIds', 'array-contains', uid)));
    return snapshot.docs.map(toEvent).sort((a, b) => b.date.localeCompare(a.date));
  },

  async getEvent(id: string): Promise<AppEvent | undefined> {
    const snapshot = await getDoc(eventDoc(id));
    return snapshot.exists() ? toEvent(snapshot) : undefined;
  },

  async createEvent(input: NewEvent, ownerId: string): Promise<AppEvent> {
    const data: Omit<AppEvent, 'id'> = {
      ...input,
      ownerId,
      status: 'active',
      participantIds: [ownerId],
      createdAt: new Date().toISOString(),
    };
    const reference = await addDoc(eventsRef, data);
    return { id: reference.id, ...data };
  },

  async finishEvent(id: string): Promise<void> {
    await updateDoc(eventDoc(id), { status: 'finished' });
  },

  async inviteParticipant(id: string, uid: string): Promise<void> {
    await updateDoc(eventDoc(id), { participantIds: arrayUnion(uid) });
  },

  async listExpenses(eventId: string): Promise<Expense[]> {
    const snapshot = await getDocs(expensesRef(eventId));
    return snapshot.docs.map(toExpense).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async addExpense(eventId: string, input: NewExpense): Promise<Expense> {
    const data: Omit<Expense, 'id'> = {
      ...input,
      eventId,
      createdAt: new Date().toISOString(),
    };
    const reference = await addDoc(expensesRef(eventId), data);
    return { id: reference.id, ...data };
  },
};
