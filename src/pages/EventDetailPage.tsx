import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonPage,
  IonTitle,
  IonToolbar,
  useIonAlert,
  useIonViewWillEnter,
} from '@ionic/react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

import { eventService } from '../services/eventService';
import type { AppEvent, Expense } from '../types/event';
import { formatAmount, formatDate } from '../utils/format';

const sumOf = (expenses: Expense[]): number => expenses.reduce((total, expense) => total + expense.amount, 0);

const EventDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const [presentAlert] = useIonAlert();
  const [event, setEvent] = useState<AppEvent>();
  const [expenses, setExpenses] = useState<Expense[]>([]);

  const loadData = async () => {
    const [loadedEvent, loadedExpenses] = await Promise.all([eventService.getEvent(id), eventService.listExpenses(id)]);
    setEvent(loadedEvent);
    setExpenses(loadedExpenses);
  };

  useIonViewWillEnter(() => {
    void loadData();
  });

  const finishEvent = () => {
    presentAlert({
      header: 'Ukončit událost?',
      message: 'Po ukončení už nepůjde přidávat výdaje.',
      buttons: [
        { text: 'Zrušit', role: 'cancel' },
        {
          text: 'Ukončit',
          role: 'destructive',
          handler: () => {
            void eventService.finishEvent(id).then(loadData);
          },
        },
      ],
    });
  };

  const sharedExpenses = expenses.filter((expense) => expense.type === 'shared');
  const personalExpenses = expenses.filter((expense) => expense.type === 'personal');
  const isActive = event?.status === 'active';

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/events" />
          </IonButtons>
          <IonTitle>{event?.name ?? 'Událost'}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {event && (
          <>
            <IonList>
              <IonItem>
                <IonLabel>
                  <h2>{formatDate(event.date)}</h2>
                  {event.description && <p>{event.description}</p>}
                </IonLabel>
                <IonBadge slot="end" color={isActive ? 'success' : 'medium'}>
                  {isActive ? 'Probíhá' : 'Ukončeno'}
                </IonBadge>
              </IonItem>
              <IonItem>
                <IonLabel>Společné výdaje</IonLabel>
                <IonNote slot="end">{formatAmount(sumOf(sharedExpenses))}</IonNote>
              </IonItem>
              <IonItem>
                <IonLabel>Osobní výdaje</IonLabel>
                <IonNote slot="end">{formatAmount(sumOf(personalExpenses))}</IonNote>
              </IonItem>
            </IonList>

            <IonList>
              <IonListHeader>
                <IonLabel>Výdaje</IonLabel>
              </IonListHeader>
              {expenses.length === 0 && (
                <IonItem>
                  <IonLabel color="medium">Zatím žádné výdaje.</IonLabel>
                </IonItem>
              )}
              {expenses.map((expense) => (
                <IonItem key={expense.id}>
                  <IonLabel>
                    <h2>{expense.description}</h2>
                    <p>{expense.type === 'shared' ? 'Společný' : 'Osobní'}</p>
                  </IonLabel>
                  <IonNote slot="end">{formatAmount(expense.amount)}</IonNote>
                </IonItem>
              ))}
            </IonList>

            <div className="ion-padding">
              {isActive && (
                <>
                  <IonButton expand="block" routerLink={`/events/${id}/expenses/new`}>
                    Přidat výdaj
                  </IonButton>
                  <IonButton expand="block" fill="outline" color="danger" onClick={finishEvent}>
                    Ukončit událost
                  </IonButton>
                </>
              )}
            </div>
          </>
        )}
      </IonContent>
    </IonPage>
  );
};

export default EventDetailPage;
