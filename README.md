# EventSplit

Android aplikace pro společné akce (výlety, večírky, dovolené). Zakladatel události zapisuje výdaje, označí je jako společné nebo osobní a po ukončení události každý účastník uvidí, kolik má zaplatit zakladateli, včetně QR kódu pro platbu.

Spustitelné .apk se také nachází v "ap5pm-app\android\app\release\app-release.apk" (Release sestaven na verzi 0.0.7)

Odkaz na repozitář: `https://github.com/k4p1cz/ap5pm-app`

## Funkce

- Registrace a přihlášení e-mailem a heslem (Firebase Authentication)
- Profil s číslem účtu, které se převádí na IBAN (validace kontrolním součtem mod 97)
- Vytváření událostí s názvem, popisem a datem
- Pozvání registrovaných kamarádů podle e-mailu
- Zápis výdajů: společné (dělí se mezi účastníky) a osobní (nedělí se)
- Ukončení události a vyúčtování: podíl na osobu a dluh každého účastníka vůči zakladateli
- QR kódy podle standardu QR Platba (SPD) pro každou platbu zakladateli
- Offline cache dat (Firestore), pull-to-refresh na seznamu událostí
- Přepínání vzhledu: světlý, tmavý nebo automatický podle systému (v profilu)

## Použité technologie

- Ionic 9 a React 19 (TypeScript), React Router
- Capacitor 9 (Android platforma)
- Firebase: Authentication a Cloud Firestore (web SDK)
- Vite, Vitest (unit testy), Playwright (end-to-end testy)
- ESLint a Prettier
- `qrcode` pro generování QR kódů

## Struktura projektu

- `src/pages/` obrazovky aplikace
- `src/contexts/` kontext přihlášeného uživatele
- `src/services/` komunikace s Firebase (auth, Firestore, události, profily)
- `src/utils/` čisté funkce: výpočet vyúčtování, SPD řetězec, IBAN, formátování
- `src/components/` sdílené komponenty (ochrana obrazovek, QR kód)
- `e2e/` end-to-end testy
- `android/` nativní Android projekt generovaný Capacitorem
- `firestore.rules` pravidla zabezpečení Firestore
- `resources/` zdrojová ikona a splash pro Android

## Požadavky

- Node.js 20 nebo novější
- Android Studio (pro sestavení APK)
- Firebase projekt s povolenou e-mailovou autentizací a databází Cloud Firestore

## Nastavení Firebase

1. V konzoli Firebase vytvořte webovou aplikaci a zkopírujte její konfiguraci.
2. Zkopírujte `.env.example` do `.env.local` a doplňte hodnoty:

   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

3. Ve Firebase otevřete **Authentication → Sign-in method** a zapněte **Email/Password**.
4. Ve **Firestore Database → Rules** vložte obsah souboru `firestore.rules` a publikujte.

## Spuštění ve vývoji

```bash
npm install
npm run dev
```

Aplikace běží na `http://localhost:5173`.

## Sestavení APK

```bash
npm run build
npx cap sync android
```

Potom v Android Studiu otevřete složku `android/` a zvolte **Build → Build Bundle(s) / APK(s) → Build APK(s)**. Hotové APK najdete v `android/app/build/outputs/apk/debug/`.

`.env.local` se do APK zabudovává při `npm run build`, proto musí existovat před sestavením.

## Testy

```bash
npm run test:unit      # unit testy (Vitest)
npm run test:e2e       # end-to-end testy (Playwright, vyžaduje připojení k Firebase)
npm run lint           # ESLint a Prettier
```

End-to-end testy vytvářejí účty s náhodnými e-maily v vašem Firebase projektu.

## Rozdělení práce

- `Teodor Kapitanov`: `Firebase Auth, profil, číslo účtu, události a výdaje ve Firestore, pozvánky, offline cache, ikona, UX, dokumentace`
- `Patrik Zelenický`: `Navigace, události, výdaje, výpočet vyúčtování po ukončení události, QR kody pro platbu`
