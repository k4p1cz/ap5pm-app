import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonPage,
  IonSegment,
  IonSegmentButton,
  IonText,
  IonTitle,
  IonToolbar,
  type SegmentValue,
  useIonRouter,
} from '@ionic/react';
import { useEffect, useState } from 'react';

import { useAuth } from '../contexts/auth';
import { authService } from '../services/authService';
import { userService } from '../services/userService';
import { parseCzechBankAccount } from '../utils/bankAccount';
import { getThemeMode, setThemeMode, type ThemeMode } from '../utils/theme';

const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const router = useIonRouter();
  const uid = user?.uid;
  const [savedIban, setSavedIban] = useState<string | null>(null);
  const [accountText, setAccountText] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [themeMode, setThemeModeState] = useState<ThemeMode>(getThemeMode);

  useEffect(() => {
    if (!uid) {
      return;
    }
    void userService.getProfile(uid).then((profile) => {
      setSavedIban(profile?.iban ?? null);
    });
  }, [uid]);

  const handleSave = async () => {
    if (!uid) {
      return;
    }
    const iban = parseCzechBankAccount(accountText);
    if (!iban) {
      setMessage('');
      setError('Zadej český účet (např. 19-2000145399/0800) nebo platný IBAN.');
      return;
    }
    await userService.updateIban(uid, iban);
    setSavedIban(iban);
    setAccountText('');
    setError('');
    setMessage('Číslo účtu je uložené.');
  };

  const handleLogout = async () => {
    await authService.logout();
    router.push('/login', 'root', 'replace');
  };

  const handleThemeChange = (value: SegmentValue | undefined) => {
    if (value === 'light' || value === 'dark' || value === 'system') {
      setThemeMode(value);
      setThemeModeState(value);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/events" />
          </IonButtons>
          <IonTitle>Profil</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonList>
          <IonItem>
            <IonLabel>
              <p>Jméno</p>
              <h3>{user?.displayName}</h3>
            </IonLabel>
          </IonItem>
          <IonItem>
            <IonLabel>
              <p>E-mail</p>
              <h3>{user?.email}</h3>
            </IonLabel>
          </IonItem>
        </IonList>

        <IonList>
          <IonListHeader>
            <IonLabel>Vzhled</IonLabel>
          </IonListHeader>
          <div className="ion-padding-horizontal ion-padding-bottom">
            <IonSegment value={themeMode} onIonChange={(segmentEvent) => handleThemeChange(segmentEvent.detail.value)}>
              <IonSegmentButton value="light">
                <IonLabel>Světlý</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="dark">
                <IonLabel>Tmavý</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="system">
                <IonLabel>Automatický</IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </div>
        </IonList>

        <IonList>
          <IonListHeader>
            <IonLabel>Účet pro QR platby</IonLabel>
          </IonListHeader>
          <IonItem>
            <IonLabel>
              <p>Uložený IBAN</p>
              <h3>{savedIban ?? 'Zatím nevyplněno'}</h3>
            </IonLabel>
          </IonItem>
          <IonItem>
            <IonInput
              label="Nový účet"
              labelPlacement="stacked"
              placeholder="19-2000145399/0800"
              value={accountText}
              onIonInput={(inputEvent) => setAccountText(inputEvent.detail.value ?? '')}
            />
          </IonItem>
        </IonList>

        {error && (
          <div className="ion-padding-horizontal">
            <IonText color="danger">
              <p>{error}</p>
            </IonText>
          </div>
        )}
        {message && (
          <div className="ion-padding-horizontal">
            <IonText color="success">
              <p>{message}</p>
            </IonText>
          </div>
        )}

        <div className="ion-padding">
          <IonButton expand="block" disabled={!accountText.trim()} onClick={handleSave}>
            Uložit účet
          </IonButton>
          <IonButton expand="block" fill="outline" color="danger" onClick={() => void handleLogout()}>
            Odhlásit se
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default ProfilePage;
