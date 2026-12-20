# CoastWatch

Community-powered coastal pollution reporting and cleanup coordination platform, aligned primarily with **UN SDG 14: Life Below Water**.

## Tech Stack

- Next.js (App Router)
- React
- JavaScript
- CSS
- React Context API
- Firebase Authentication (Google and email/password)
- Firebase Cloud Firestore
- Gemini chat assistant (Next.js API route)
- Local sample data

## Getting Started

### Prerequisites

- Node.js (LTS)
- npm
- VS Code (recommended)

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/RajathPaiT/CoastWatch.git
   ```

2. Navigate to the project folder:

   ```bash
   cd CoastWatch
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create `.env.local` from `.env.example` and fill in the values:

   ```powershell
   Copy-Item .env.example .env.local
   ```

   Skip the copy command if `.env.local` already exists. Set the `NEXT_PUBLIC_FIREBASE_*` values from your Firebase web app config. `GOOGLE_API_KEY` is optional and is only needed for the Gemini chat assistant. Keep `.env.local` private; it is ignored by Git.

5. In Firebase Console, enable **Google** and **Email/Password** under **Authentication → Sign-in method**. Add `localhost` to **Authorized domains** for local development.

6. Create a Cloud Firestore database on the Spark plan. In its **Rules** tab, publish the contents of `firestore.rules`.

7. Start the development server:

   ```bash
   npm run dev
   ```

8. Open http://localhost:3000 in your browser.

## Available Routes

| Route | Description |
|---|---|
| `/` | Sign in or create an account |
| `/dashboard` | Pollution statistics dashboard |
| `/reports` | View and filter pollution reports |
| `/reports/new` | Submit a pollution report |
| `/reports/[id]` | View individual report details |
| `/events` | Cleanup events and participation |
| `/impact` | Environmental impact dashboard |

## Features

- Community pollution reporting
- Pollution severity classification
- Report status tracking
- Report filtering by status
- Cleanup event participation
- Impact statistics dashboard
- Google and email/password sign-in, with account creation
- Protected routes and Firebase data
- Shared report and event data using Firestore
- Authenticated coastal-care chat assistant

## Data and Limitations

Firebase Authentication provides Google and email/password sign-in. The sign-in page also lets visitors create an email/password account. Sign-in is required before accessing app pages, Firestore data, or the chat API.

Firestore rules require an authenticated user to read data and create validated reports or event registrations; edits and deletes are not allowed. The Firebase web app config is exposed to the browser by design, while Firestore rules enforce database access. Submitted reports and registrations sync between signed-in users in real time. Event registrations are tied to the signed-in Firebase user. Previously saved demo reports and registrations are migrated the first time a user signs in on that browser.

Sample reports and event descriptions are illustrative. Report photos use a sample image; the app does not upload user photos. The Gemini chat assistant requires a separate server-side `GOOGLE_API_KEY`; do not prefix it with `NEXT_PUBLIC_` or commit it.

## Project Team

- Rajath Pai T
- Aniruddh V Nayak
- Ankush N Shetty


## Project Goal

CoastWatch aims to encourage community participation in coastal conservation by making pollution reporting, cleanup coordination, and environmental impact tracking more accessible.

The project supports **UN SDG 14: Life Below Water**.