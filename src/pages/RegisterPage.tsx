import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonPage,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { useState } from 'react';
import { Navigate } from 'react-router-dom';

import { useAuth } from '../contexts/auth';
import { authService, getAuthErrorMessage } from '../services/authService';

const RegisterPage: React.FC = () => {
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/events" replace />;
  }

  const handleSubmit = async (submitEvent: React.FormEvent) => {
    submitEvent.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await authService.register(displayName.trim(), email.trim(), password);
    } catch (caught) {
      setError(getAuthErrorMessage(caught));
      setSubmitting(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/login" />
          </IonButtons>
          <IonTitle>Registrace</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <form onSubmit={handleSubmit}>
          <IonList>
            <IonItem>
              <IonInput
                label="Jméno"
                labelPlacement="stacked"
                value={displayName}
                onIonInput={(inputEvent) => setDisplayName(inputEvent.detail.value ?? '')}
                required
              />
            </IonItem>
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
                label="Heslo (alespoň 6 znaků)"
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
              Vytvořit účet
            </IonButton>
          </div>
        </form>
      </IonContent>
    </IonPage>
  );
};

export default RegisterPage;
