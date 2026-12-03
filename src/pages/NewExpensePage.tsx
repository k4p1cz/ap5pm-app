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
  IonPage,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
  useIonRouter,
} from '@ionic/react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

import { eventService } from '../services/eventService';
import type { ExpenseType } from '../types/event';

const NewExpensePage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const router = useIonRouter();
  const [description, setDescription] = useState('');
  const [amountText, setAmountText] = useState('');
  const [type, setType] = useState<ExpenseType>('shared');
  const [saving, setSaving] = useState(false);

  const amount = Number(amountText.replace(',', '.'));
  const isValid = description.trim().length > 0 && amount > 0;

  const handleSubmit = async (submitEvent: React.FormEvent) => {
    submitEvent.preventDefault();
    setSaving(true);
    await eventService.addExpense(id, { description: description.trim(), amount, type });
    router.push(`/events/${id}`, 'back', 'pop');
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref={`/events/${id}`} />
          </IonButtons>
          <IonTitle>Nový výdaj</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <form onSubmit={handleSubmit}>
          <IonList>
            <IonItem>
              <IonInput
                label="Popis"
                labelPlacement="stacked"
                value={description}
                onIonInput={(inputEvent) => setDescription(inputEvent.detail.value ?? '')}
                required
              />
            </IonItem>
            <IonItem>
              <IonInput
                label="Částka (Kč)"
                labelPlacement="stacked"
                inputMode="decimal"
                value={amountText}
                onIonInput={(inputEvent) => setAmountText(inputEvent.detail.value ?? '')}
                required
              />
            </IonItem>
            <IonItem>
              <IonLabel className="ion-margin-bottom">Typ výdaje</IonLabel>
            </IonItem>
            <IonSegment value={type} onIonChange={(segmentEvent) => setType(segmentEvent.detail.value as ExpenseType)}>
              <IonSegmentButton value="shared">
                <IonLabel>Společný</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="personal">
                <IonLabel>Osobní</IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </IonList>
          <div className="ion-padding">
            <IonButton expand="block" type="submit" disabled={!isValid || saving}>
              Uložit výdaj
            </IonButton>
          </div>
        </form>
      </IonContent>
    </IonPage>
  );
};

export default NewExpensePage;
