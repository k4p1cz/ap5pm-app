import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonPage,
  IonText,
  IonTitle,
  IonToolbar,
  useIonRouter,
  useIonViewWillEnter,
} from '@ionic/react';
import { useState } from 'react';

import { useAuth } from '../contexts/auth';
import { authService, getAuthErrorMessage } from '../services/authService';

const LoginPage: React.FC = () => {
  const { user } = useAuth();
  const router = useIonRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useIonViewWillEnter(() => {
    if (user) {
      router.push('/events', 'root', 'replace');
    }
  }, [user]);

  const handleSubmit = async (submitEvent: React.FormEvent) => {
    submitEvent.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await authService.login(email.trim(), password);
      router.push('/events', 'root', 'replace');
    } catch (caught) {
      setError(getAuthErrorMessage(caught));
      setSubmitting(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Přihlášení</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <form onSubmit={handleSubmit}>
          <IonList>
            <IonItem>
              <IonInput
                label="E-mail"
                labelPlacement="stacked"
                type="email"
                value={email}
                onIonInput={(inputEvent) => setEmail(inputEvent.detail.value ?? '')}
                required
              />
            </IonItem>
            <IonItem>
              <IonInput
                label="Heslo"
                labelPlacement="stacked"
                type="password"
                value={password}
                onIonInput={(inputEvent) => setPassword(inputEvent.detail.value ?? '')}
                required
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
          <div className="ion-padding">
            <IonButton expand="block" type="submit" disabled={submitting}>
              Přihlásit se
            </IonButton>
            <IonButton expand="block" fill="clear" routerLink="/register">
              Nemám účet, zaregistrovat se
            </IonButton>
          </div>
        </form>
      </IonContent>
    </IonPage>
  );
};

export default LoginPage;
