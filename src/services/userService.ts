import { doc, getDoc, setDoc } from 'firebase/firestore';

import type { UserProfile } from '../types/user';

import { db } from './firebase';

const userDoc = (uid: string) => doc(db, 'users', uid);

export const userService = {
  async getProfile(uid: string): Promise<UserProfile | undefined> {
    const snapshot = await getDoc(userDoc(uid));
    return snapshot.exists() ? (snapshot.data() as UserProfile) : undefined;
  },

  async createProfile(profile: UserProfile): Promise<void> {
    await setDoc(userDoc(profile.uid), profile);
  },

  async updateIban(uid: string, iban: string): Promise<void> {
    await setDoc(userDoc(uid), { iban }, { merge: true });
  },
};
