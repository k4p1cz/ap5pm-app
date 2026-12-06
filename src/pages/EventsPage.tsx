import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonChip,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonTitle,
  IonToolbar,
  useIonViewWillEnter,
  type RefresherCustomEvent,
} from '@ionic/react';
import { add, calendarOutline, peopleOutline, personCircleOutline } from 'ionicons/icons';
import { useState } from 'react';

import { useAuth } from '../contexts/auth';
import { eventService } from '../services/eventService';
import type { AppEvent } from '../types/event';
import { formatDate } from '../utils/format';

import './EventsPage.css';

const EventsPage: React.FC = () => {
  const { user } = useAuth();
  const uid = user?.uid ?? '';
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEvents = async () => {
    try {
      setEvents(await eventService.listEvents(uid));
    } finally {
      setLoading(false);
    }
  };

  useIonViewWillEnter(() => {
    void loadEvents();
  }, [uid]);

  const handleRefresh = async (refreshEvent: RefresherCustomEvent) => {
    await loadEvents();
    refreshEvent.detail.complete();
  };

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
        <IonRefresher slot="fixed" onIonRefresh={(refreshEvent) => void handleRefresh(refreshEvent)}>
          <IonRefresherContent />
        </IonRefresher>
        {loading ? (
          <div className="ion-padding ion-text-center">
            <IonSpinner />
          </div>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <IonIcon icon={calendarOutline} />
            <h2>Zatím žádná událost</h2>
            <p>Založ první akci a pozvi kamarády. Výdaje se rozpočítají samy.</p>
            <IonButton routerLink="/events/new">Vytvořit událost</IonButton>
          </div>
        ) : (
          events.map((event) => (
            <IonCard key={event.id} routerLink={`/events/${event.id}`} button>
              <IonCardHeader>
                <IonChip color={event.status === 'active' ? 'success' : 'medium'}>
                  {event.status === 'active' ? 'Probíhá' : 'Ukončeno'}
                </IonChip>
                <IonCardTitle>{event.name}</IonCardTitle>
                <IonCardSubtitle>
                  <IonIcon icon={calendarOutline} /> {formatDate(event.date)}
                </IonCardSubtitle>
              </IonCardHeader>
              <IonCardContent>
                <IonIcon icon={peopleOutline} /> {event.participantIds.length} účastníků
              </IonCardContent>
            </IonCard>
          ))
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
