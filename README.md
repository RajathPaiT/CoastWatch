# CoastWatch

Community-powered coastal pollution reporting and cleanup coordination platform, aligned primarily with **UN SDG 14: Life Below Water**.

## Tech Stack

- Next.js (App Router)
- React
- JavaScript
- CSS
- React Context API
- Local sample data
- Browser localStorage for demo persistence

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

This is a functional prototype using local sample data and browser localStorage. Data is stored locally in the browser and is not synchronized between users or devices. A production version would require a backend, database, authentication, and real-time data integration.

## Project Team

- Rajath Pai T
- Aniruddh V Nayak
- Ankush N Shetty


## Project Goal

CoastWatch aims to encourage community participation in coastal conservation by making pollution reporting, cleanup coordination, and environmental impact tracking more accessible.

The project supports **UN SDG 14: Life Below Water**.