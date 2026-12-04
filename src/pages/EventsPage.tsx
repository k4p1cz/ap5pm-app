import {
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonPage,
  IonTitle,
  IonToolbar,
  useIonViewWillEnter,
} from '@ionic/react';
import { add, personCircleOutline } from 'ionicons/icons';
import { useState } from 'react';

import { useAuth } from '../contexts/auth';
import { eventService } from '../services/eventService';
import type { AppEvent } from '../types/event';
import { formatDate } from '../utils/format';

const EventsPage: React.FC = () => {
  const { user } = useAuth();
  const uid = user?.uid ?? '';
  const [events, setEvents] = useState<AppEvent[]>([]);

  useIonViewWillEnter(() => {
    void eventService.listEvents(uid).then(setEvents);
  }, [uid]);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Události</IonTitle>
          <IonButtons slot="end">
            <IonButton routerLink="/profile" aria-label="Profil">
              <IonIcon slot="icon-only" icon={personCircleOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {events.length === 0 ? (
          <div className="ion-padding ion-text-center">
            <p>Zatím nemáš žádnou událost. Vytvoř první tlačítkem +.</p>
          </div>
        ) : (
          <IonList>
            {events.map((event) => (
              <IonItem key={event.id} routerLink={`/events/${event.id}`} detail>
                <IonLabel>
                  <h2>{event.name}</h2>
                  <p>{formatDate(event.date)}</p>
                </IonLabel>
                <IonNote slot="end">{event.status === 'active' ? 'Probíhá' : 'Ukončeno'}</IonNote>
              </IonItem>
            ))}
          </IonList>
        )}
        <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton routerLink="/events/new" aria-label="Nová událost">
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>
      </IonContent>
    </IonPage>
  );
};

export default EventsPage;
