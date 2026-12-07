# Dungeon Desk

Dungeon Desk is a React single-page application that provides a convenient reference for Dungeons & Dragons 5th Edition content. Browse monsters, spells, and equipment using the D&D 5e SRD API, save your favorite entries, and organize your tabletop adventures with personal campaigns and notes.

**Live Demo:** https://dungeon-desk-mvp.vercel.app/

## Features

### D&D Reference Library
- Browse official SRD monsters, spells, and equipment.
- View dedicated detail pages for individual entries.
- Search and filter list pages to quickly find specific content.
- Loading and error states with retry support.

### Favorites
- Save favorite monsters, spells, and equipment.
- Dedicated Favorites page for viewing saved entries.
- Favorites persist between sessions using localStorage.
- Manage favorites across all supported content categories.

### Campaign Manager
- Create and manage personal campaigns.
- View individual campaign notebooks.
- Create, edit, and delete campaign notes.
- Automatic note saving after 600 milliseconds of inactivity.
- Campaigns and notes persist using localStorage.

### General
- Responsive design.
- Client-side routing with React Router.
- Custom 404 Not Found page.
- Reusable components and modular styling.

## Tech Stack

- **React 19** - UI development
- **Vite 8** - Development server and build tooling
- **React Router 7** - Client-side routing
- **React Context API** - Shared application state
- **localStorage** - Persistent favorites, campaigns, and notes
- **CSS Modules** - Component-scoped styling
- **Vitest 5** - Automated testing
- **React Testing Library** - Component and interaction testing
- **Oxlint** - Code linting
- **Vercel** - Deployment

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/TheKillerMockingbird/Dungeon-Desk-MVP.git
cd Dungeon-Desk-MVP
```

Install dependencies:

```bash
npm install
```

### Run Locally

Start the Vite development server:

```bash
npm run dev
```

Open the local URL provided in your terminal to view the application.

### Run Tests

Execute the automated test suite:

```bash
npm run test:run
```

The project currently includes **143 passing automated tests across 11 test files**, covering components, context providers, pages, and API services.

## Project Structure

```text
src/
├── components/     # Reusable UI components
├── context/        # Shared application state
│   ├── AuthContext.jsx
│   ├── CampaignsContext.jsx
│   └── FavoritesContext.jsx
├── pages/          # Route-level pages
│   ├── Campaigns.jsx
│   ├── CampaignDetail.jsx
│   ├── NoteEditor.jsx
│   ├── Favorites.jsx
│   └── ...
├── services/       # API service layer
└── ...
```

## Application Routes

| Route | Description |
|---|---|
| `/` | Home page |
| `/monsters` | Browse monsters |
| `/monsters/:index` | Monster details |
| `/spells` | Browse spells |
| `/spells/:index` | Spell details |
| `/equipment` | Browse equipment |
| `/equipment/:index` | Equipment details |
| `/favorites` | View saved favorites |
| `/campaigns` | Campaign library |
| `/campaigns/:campaignId` | Campaign notebook |
| `/campaigns/:campaignId/notes/:noteId` | Create and edit campaign notes |
| `*` | 404 Not Found |

## API

Dungeon Desk uses the free [D&D 5e SRD API](https://www.dnd5eapi.co/).

- **Base URL:** `https://www.dnd5eapi.co/api`
- **Authentication:** No API key required.
- **Endpoints:** Monsters, spells, equipment, and individual entries by index.

## Design Patterns

- **Context API and custom hooks:** Shared state management through `FavoritesContext` and `CampaignsContext`.
- **Separation of concerns:** UI components, route-level pages, context providers, and API services are organized independently.
- **Reusable components:** Shared interface elements reduce duplication.
- **Persistent client-side state:** localStorage keeps favorites, campaigns, and notes available between browser sessions.
- **Debounced auto-save:** Campaign notes automatically save after the user stops typing.

## Current Limitations

- No user authentication or protected routes.
- Favorites, campaigns, and notes are stored locally in the browser and are not synchronized across devices.
- Campaign data is not shared between users.

### Build for Production

Create an optimized production build:

```bash
npm run build
```

### Linting

Run Oxlint to check the codebase for potential issues:

```bash
npm run lint
```

## Deployment

The application is deployed on Vercel.

Pushing changes to the main branch triggers a new production deployment.

## Author

Judah Olson