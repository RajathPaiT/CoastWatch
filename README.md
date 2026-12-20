# CoastWatch

Community-powered coastal pollution reporting and cleanup coordination platform, aligned primarily with **UN SDG 14: Life Below Water**.

## Tech Stack

- Next.js (App Router)
- React
- JavaScript
- CSS
- React Context API
- Firebase Cloud Firestore
- Local sample data
- Browser localStorage for a pseudonymous event-registration ID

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
| `/` | Landing page |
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
- Persistent demo data using localStorage

## Data and Limitations

The app uses Firebase Cloud Firestore for shared pollution reports and event registrations. The sample reports and event descriptions remain local illustrative data. Configure the Firebase web app settings in `.env.local` using `.env.example` as a template, create a Firestore database on the Spark plan, then publish the rules in `firestore.rules` from the Firebase console.

Authentication is intentionally not enabled. The rules allow public reads and validated document creation, but do not allow edits or deletes. Because access is public, this setup is suitable only for a non-sensitive college demo; anyone can submit records and potentially consume the project's free quota. Do not store personal or confidential information. Firebase web app config is exposed to the browser by design; Firestore rules, not the config values, control database access.

Submitted reports and registrations sync between visitors in real time. Event registrations use a random ID stored in the visitor's browser to prevent repeat sign-ups from that browser; this is not authentication and can be reset or bypassed. Previously saved demo reports and registrations are migrated to Firestore the first time the app connects.

## Project Team

- Rajath Pai T
- Aniruddh V Nayak
- Ankush N Shetty


## Project Goal

CoastWatch aims to encourage community participation in coastal conservation by making pollution reporting, cleanup coordination, and environmental impact tracking more accessible.

The project supports **UN SDG 14: Life Below Water**.