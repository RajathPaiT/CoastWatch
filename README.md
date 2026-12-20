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

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open http://localhost:3000 in your browser.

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
- Protected routes and Firebase data
- Shared report and event data using Firestore

## Data and Limitations

The app uses Firebase Cloud Firestore for shared pollution reports and event registrations. The sample reports and event descriptions remain local illustrative data. Configure the Firebase web app settings in `.env.local` using `.env.example` as a template, create a Firestore database on the Spark plan, then publish the rules in `firestore.rules` from the Firebase console.

Firebase Authentication provides Google and email/password sign-in. Sign-in is required before accessing application pages, Firestore data, or the chat API. Enable both providers in Firebase Console under **Authentication → Sign-in method**, and add `localhost` to authorized domains for local development.

Firestore rules require an authenticated user to read data and create validated reports or event registrations; edits and deletes are not allowed. The web app config is exposed to the browser by design, while Firestore rules enforce access. Submitted reports and registrations sync between signed-in users in real time. Event registrations are tied to the signed-in Firebase user. Previously saved demo reports and registrations are migrated the first time a user signs in on that browser.

## Project Team

- Rajath Pai T
- Aniruddh V Nayak
- Ankush N Shetty


## Project Goal

CoastWatch aims to encourage community participation in coastal conservation by making pollution reporting, cleanup coordination, and environmental impact tracking more accessible.

The project supports **UN SDG 14: Life Below Water**.