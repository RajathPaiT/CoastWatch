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
   git clone https://github.com/RajathPai/CoastWatch.git
   ```
2. Navigate into the project:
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

## Application Pages

| Route | Description |
|---|---|
| `/` | Landing page |
| `/dashboard` | Community dashboard |
| `/reports` | Search and filter pollution reports |
| `/reports/new` | Submit a demo pollution report |
| `/reports/CW-1042` | Example report details |
| `/events` | Browse and join demo cleanup events |
| `/impact` | Demo activity and impact breakdown |

## State Management and Data

- `context/CoastWatchContext.js` uses React Context API to share reports, events and event registrations.
- `data/dummyData.js` contains sample application data.
- Browser localStorage is used for demo persistence.

## Project Limitations

This is a frontend MVP prototype. It does not currently include:

- A backend or cloud database
- Real-time geolocation
- Government or authority integration
- Verified real-world cleanup events
- Persistent photo uploads

## Demo Data Disclaimer

Locations, people, pollution reports, event details and impact metrics are illustrative sample data. They should not be presented as verified environmental reports or confirmed real-world events.

## Team Contributions

**Rajath Pai T (Member 1)**
- Application setup and configuration (Issue 1)
- Shared layout and navigation bar (Issue 2)
- Community dashboard (Issue 4)
- Reusable UI components (Issue 8)
- React Context provider and state management (Issue 9)
- Optional dark mode (Issue 12)

**Aniruddh V Nayak (Member 2)**
- Landing page (Issue 3)
- Pollution report submission form (Issue 5)
- Reports explorer and filtering (Issue 6)
- Cleanup events and volunteer registration (Issue 7)
- Sample data creation (Issue 10)
- Responsive design (Issue 11)

**Ankush N Shetty (Member 3)**
- Collaborative testing and bug identification (Issue 13)
- Collaborative documentation and final presentation (Issue 14)

**All Three Members**
- Testing CoastWatch functionality and fixing bugs (Issue 13)
- Preparing project documentation and final presentation (Issue 14)
- Product research and idea discussion
- Wireframe planning and review
- Pull request reviews
- Final project demonstration

## Commit Message Convention

We use descriptive commit messages to track development:

- `feat: add coastal dashboard layout`
- `feat: implement report submission flow`
- `feat: add cleanup event registration`
- `feat: add impact summary`
- `docs: add design system and setup guide`
- `fix: improve mobile report cards`

---


## Product Inspiration

**Inspired by:** DWaste – AI Insights for Waste Reduction

**Source:** https://www.producthunt.com/products/deep-waste

DWaste is a waste management platform that focuses on improving waste reduction through technology, analytics, and community engagement.

CoastWatch takes inspiration from the idea of using technology to make environmental problems more visible and encourage community participation.

While DWaste focuses on general waste management, CoastWatch focuses specifically on coastal pollution. It allows users to submit pollution reports, explore reported issues, view community activity, and participate in cleanup events..

CoastWatch is an independent student project and is not affiliated with DWaste..


**CoastWatch — Together for Cleaner Coasts.**
## Testing & Verification

Core user flows verified during testing (Issue 13):
- [x] Landing page layout and navigation
- [x] Pollution report submission form validation
- [x] Reports explorer search and category filtering
- [x] Cleanup events listing and volunteer registration
- [x] Dark mode toggle consistency
- [x] Mobile and tablet responsive layouts
