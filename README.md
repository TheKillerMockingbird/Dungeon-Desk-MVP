# Dungeon Desk

A React single-page application for quick reference of Dungeons & Dragons 5th Edition monsters, spells, and equipment, powered by the official SRD API.

**Live Demo:** https://dungeon-desk-mvp.vercel.app/


## Features

- Browse official SRD Monsters, Spells, and Equipment
- Dynamic detail pages for every item
- Favorites system (React Context + localStorage) — works across monsters, spells, and equipment
- Responsive design
- Loading and error states with retry support
- 404 Not Found page
- Clean component architecture

## Tech Stack

- React 18 + Vite
- React Router v6
- React Context API
- CSS Modules
- Vitest + React Testing Library
- Deployed on Vercel

## Getting Started

### Prerequisites
- Node.js 18 or higher
- npm

### Installation

bash
git clone https://github.com/TheKillerMockingbird/Dungeon-Desk-MVP.git
cd Dungeon-Desk-MVP
npm install


### Run Locally
bash
npm run dev

### Run Tests
bash
npm run test:run

### Project Structure
Text
src/
├── components/     # Reusable UI components (Layout, Navbar, LoadingSpinner, ErrorMessage)
├── pages/          # Route-level pages (Home, lists, details, NotFound)
├── context/        # React Context (FavoritesContext)
├── services/       # API service layer (dnd5eapi.co)
└── ...

### Routes
Route	Description
/	Home
/monsters	Monsters list
/monsters/:index	Monster detail
/spells	Spells list
/spells/:index	Spell detail
/equipment	Equipment list
/equipment/:index	Equipment detail
*	404 Not Found

### API
Uses the free [D&D 5e SRD API](https://www.dnd5eapi.co/):

Base URL: https://www.dnd5eapi.co/api
No API key required
Endpoints used: /monsters, /spells, /equipment (+ detail by index)

### Design Patterns
React Context + Custom Hook (useFavorites) for global favorites state
Clear separation of concerns: UI components, pages, services, and context
Container-style data fetching inside page components with presentational child components

### Testing
Basic unit tests are included for:

LoadingSpinner component
FavoritesContext (add/remove/toggle behavior)
Run tests with:

bash
npm run test:run

### Deployment
The application is deployed on Vercel.
Pushing to the main branch triggers a new production deployment.

Known Limitations (Current Version)
No user authentication yet
No dedicated Favorites page (favorites can be toggled and counted)
Limited test coverage (being expanded)
No search/filtering on list pages yet

Future Plans
Full Favorites page
User authentication + protected routes
Search and filtering
Expanded test coverage + CI/CD
Campaign notes feature

Author
Judah Olson