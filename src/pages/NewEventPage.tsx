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
  IonTextarea,
  IonTitle,
  IonToolbar,
  useIonRouter,
} from '@ionic/react';
import { useState } from 'react';

import { useAuth } from '../contexts/auth';
import { eventService } from '../services/eventService';
import { todayIsoDate } from '../utils/format';

const NewEventPage: React.FC = () => {
  const router = useIonRouter();
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(todayIsoDate);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (submitEvent: React.FormEvent) => {
    submitEvent.preventDefault();
    setSaving(true);
    const created = await eventService.createEvent(
      {
        name: name.trim(),
        description: description.trim(),
        date,
      },
      user?.uid ?? '',
    );
    router.push(`/events/${created.id}`, 'forward', 'replace');
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/events" />
          </IonButtons>
          <IonTitle>Nová událost</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <form onSubmit={handleSubmit}>
          <IonList>
            <IonItem>
              <IonInput
                label="Název"
                labelPlacement="stacked"
                value={name}
                onIonInput={(inputEvent) => setName(inputEvent.detail.value ?? '')}
                required
              />
            </IonItem>
            <IonItem>
              <IonTextarea
                label="Popis"
                labelPlacement="stacked"
                value={description}
                onIonInput={(inputEvent) => setDescription(inputEvent.detail.value ?? '')}
                autoGrow
              />
            </IonItem>
            <IonItem>
              <IonInput
                label="Datum"
                labelPlacement="stacked"
                type="date"
                value={date}
                onIonInput={(inputEvent) => setDate(inputEvent.detail.value ?? '')}
                required
              />
            </IonItem>
          </IonList>
          <div className="ion-padding">
            <IonButton expand="block" type="submit" disabled={!name.trim() || !date || saving}>
              Vytvořit událost
            </IonButton>
          </div>
        </form>
      </IonContent>
    </IonPage>
  );
};

export default NewEventPage;
