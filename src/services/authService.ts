import { FirebaseError } from 'firebase/app';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';

import { auth } from './firebase';
import { userService } from './userService';

const errorMessages: Record<string, string> = {
  'auth/invalid-email': 'Neplatný e-mail.',
  'auth/email-already-in-use': 'Účet s tímto e-mailem už existuje.',
  'auth/weak-password': 'Heslo musí mít alespoň 6 znaků.',
  'auth/invalid-credential': 'Nesprávný e-mail nebo heslo.',
  'auth/too-many-requests': 'Příliš mnoho pokusů. Zkus to později.',
  'auth/network-request-failed': 'Nepodařilo se připojit k internetu.',
};

const defaultErrorMessage = 'Něco se nepovedlo. Zkus to znovu.';

export const authService = {
  async register(displayName: string, email: string, password: string): Promise<void> {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName });
    await userService.createProfile({
      uid: credential.user.uid,
      displayName,
      email: email.toLowerCase(),
      iban: null,
    });
  },

  async login(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(auth, email, password);
  },

  async logout(): Promise<void> {
    await signOut(auth);
  },
};

export const getAuthErrorMessage = (error: unknown): string => {
  if (error instanceof FirebaseError) {
    return errorMessages[error.code] ?? defaultErrorMessage;
  }
  return defaultErrorMessage;
};
