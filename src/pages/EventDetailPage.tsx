import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonModal,
  IonNote,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonText,
  IonTitle,
  IonToolbar,
  type RefresherCustomEvent,
  useIonAlert,
  useIonViewWillEnter,
} from '@ionic/react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

import PaymentQr from '../components/PaymentQr';
import { useAuth } from '../contexts/auth';
import { eventService } from '../services/eventService';
import { userService } from '../services/userService';
import type { AppEvent, Expense } from '../types/event';
import type { UserProfile } from '../types/user';
import { formatAmount, formatDate } from '../utils/format';
import { calculateSettlement, type SettlementDebt } from '../utils/settlement';
import { buildSpaydString } from '../utils/spayd';

const sumOf = (expenses: Expense[]): number => expenses.reduce((total, expense) => total + expense.amount, 0);

const EventDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [presentAlert] = useIonAlert();
  const [event, setEvent] = useState<AppEvent>();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [participants, setParticipants] = useState<UserProfile[]>([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [qrDebt, setQrDebt] = useState<SettlementDebt>();

  const loadData = async () => {
    try {
      const [loadedEvent, loadedExpenses] = await Promise.all([
        eventService.getEvent(id),
        eventService.listExpenses(id),
      ]);
      setEvent(loadedEvent);
      setExpenses(loadedExpenses);
      setLoadError('');
      if (loadedEvent) {
        const profiles = await Promise.all(
          loadedEvent.participantIds.map((participantId) => userService.getProfile(participantId)),
        );
        setParticipants(profiles.filter((profile): profile is UserProfile => profile !== undefined));
      }
    } catch {
      setLoadError('Událost nenalezena nebo k ní nemáš přístup.');
    }
  };

  useIonViewWillEnter(() => {
    void loadData();
  });

  const handleRefresh = async (refreshEvent: RefresherCustomEvent) => {
    await loadData();
    refreshEvent.detail.complete();
  };

  const handleInvite = async () => {
    setInviteError('');
    const invited = await userService.findByEmail(inviteEmail.trim());
    if (!invited) {
      setInviteError('Uživatel s tímto e-mailem není zaregistrovaný.');
      return;
    }
    if (event?.participantIds.includes(invited.uid)) {
      setInviteError('Tento uživatel už je účastník.');
      return;
    }
    await eventService.inviteParticipant(id, invited.uid);
    setInviteEmail('');
    await loadData();
  };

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
  const isOwner = event?.ownerId === user?.uid;
  const settlement = event ? calculateSettlement(expenses, event.participantIds, event.ownerId) : undefined;
  const nameOf = (uid: string): string =>
    participants.find((participant) => participant.uid === uid)?.displayName ?? 'Účastník';
  const ownerIban = participants.find((participant) => participant.uid === event?.ownerId)?.iban;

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
        <IonRefresher slot="fixed" onIonRefresh={(refreshEvent) => void handleRefresh(refreshEvent)}>
          <IonRefresherContent />
        </IonRefresher>
        {loadError && (
          <div className="ion-padding ion-text-center">
            <IonText color="danger">
              <p>{loadError}</p>
            </IonText>
          </div>
        )}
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
                <IonLabel>Účastníci</IonLabel>
              </IonListHeader>
              {participants.map((participant) => (
                <IonItem key={participant.uid}>
                  <IonLabel>
                    <h2>{participant.displayName}</h2>
                    <p>{participant.email}</p>
                  </IonLabel>
                  {participant.uid === event.ownerId && (
                    <IonBadge slot="end" color="primary">
                      Zakladatel
                    </IonBadge>
                  )}
                </IonItem>
              ))}
            </IonList>

            {isOwner && isActive && (
              <div className="ion-padding">
                <IonItem>
                  <IonInput
                    label="E-mail kamaráda"
                    labelPlacement="stacked"
                    type="email"
                    value={inviteEmail}
                    onIonInput={(inputEvent) => setInviteEmail(inputEvent.detail.value ?? '')}
                  />
                </IonItem>
                {inviteError && (
                  <IonText color="danger">
                    <p>{inviteError}</p>
                  </IonText>
                )}
                <IonButton
                  expand="block"
                  fill="outline"
                  disabled={!inviteEmail.trim()}
                  onClick={() => void handleInvite()}
                >
                  Pozvat kamaráda
                </IonButton>
              </div>
            )}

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

            {!isActive && settlement && (
              <IonList>
                <IonListHeader>
                  <IonLabel>Vyúčtování</IonLabel>
                </IonListHeader>
                <IonItem>
                  <IonLabel>Podíl na osobu ({event.participantIds.length} účastníků)</IonLabel>
                  <IonNote slot="end">{formatAmount(settlement.sharePerParticipant)}</IonNote>
                </IonItem>
                {settlement.debts.length === 0 && (
                  <IonItem>
                    <IonLabel color="medium">Nikdo nic nedluží.</IonLabel>
                  </IonItem>
                )}
                {settlement.debts.length > 0 && !ownerIban && (
                  <IonItem>
                    <IonLabel color="warning">
                      Zakladatel nemá v profilu vyplněné číslo účtu, QR kódy nelze vygenerovat.
                    </IonLabel>
                  </IonItem>
                )}
                {settlement.debts.map((debt) => (
                  <IonItem
                    key={debt.uid}
                    button={Boolean(ownerIban)}
                    detail={Boolean(ownerIban)}
                    onClick={() => ownerIban && setQrDebt(debt)}
                  >
                    <IonLabel>
                      <h2>{nameOf(debt.uid)}</h2>
                      <p>dluží {nameOf(event.ownerId)}</p>
                    </IonLabel>
                    <IonNote slot="end">{formatAmount(debt.amount)}</IonNote>
                  </IonItem>
                ))}
              </IonList>
            )}

            <IonModal isOpen={qrDebt !== undefined} onDidDismiss={() => setQrDebt(undefined)}>
              <IonHeader>
                <IonToolbar>
                  <IonTitle>QR platba</IonTitle>
                  <IonButtons slot="end">
                    <IonButton onClick={() => setQrDebt(undefined)}>Zavřít</IonButton>
                  </IonButtons>
                </IonToolbar>
              </IonHeader>
              <IonContent>
                {qrDebt && ownerIban && (
                  <div className="ion-padding ion-text-center">
                    <h2>{formatAmount(qrDebt.amount)}</h2>
                    <p>
                      {nameOf(qrDebt.uid)} platí {nameOf(event.ownerId)}
                    </p>
                    <PaymentQr value={buildSpaydString(ownerIban, qrDebt.amount, `EventSplit ${event.name}`)} />
                    <p>
                      <IonNote>{ownerIban}</IonNote>
                    </p>
                    <p>
                      <IonNote>Naskenuj v bankovní aplikaci.</IonNote>
                    </p>
                  </div>
                )}
              </IonContent>
            </IonModal>

            <div className="ion-padding">
              {isOwner && isActive && (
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
