# Dungeon Desk

Dungeon Desk is a React single-page application that provides a convenient reference for Dungeons & Dragons 5th Edition content. Browse monsters, spells, and equipment using the D&D 5e SRD API, save your favorite entries, and organize your tabletop adventures with personal campaigns and notes.

**Live Demo:** https://dungeon-desk-mvp.vercel.app/

**GitHub Repository:** https://github.com/TheKillerMockingbird/Dungeon-Desk-MVP

## Screenshots

### Main Page
![Dungeon Desk Main Page](public/screenshots/Main.png)

### Monster Library
![Dungeon Desk Monster Library](public/screenshots/Monsters.png)

### Campaign Notes
![Dungeon Desk Campaign Notes](public/screenshots/Notes.png)

### User Registration
![Dungeon Desk Registration Page](public/screenshots/Register.png)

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

### User Authentication
- User registration and login using Supabase Authentication.
- Persistent authentication sessions.
- Protected profile route.
- Logout functionality.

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
- **Supabase Auth** - User registration and authentication
- **localStorage** - Persistent favorites, campaigns, and notes
- **CSS Modules** - Component-scoped styling
- **Vitest 5** - Automated testing
- **React Testing Library** - Component and interaction testing
- **Oxlint** - Code linting
- **GitHub Actions** - Continuous integration and deployment automation
- **Vercel** - Production hosting and deployment

## Getting Started

### Prerequisites

- Node.js 22 or higher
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

### Environment Variables

Dungeon Desk uses Supabase for user authentication.

Create a `.env.local` file in the project root, alongside `package.json`, and configure the following variables:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Replace the placeholder values with the URL and publishable key from your Supabase project.

These variables are required for authentication functionality.

Do not commit `.env.local` or expose Supabase secret/service-role keys in frontend environment variables.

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

The project currently includes **165 passing automated tests across 13 test files**, covering components, context providers, pages, and API services.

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
| `/login` | User login |
| `/register` | User registration |
| `/profile` | Protected user profile |
| `*` | 404 Not Found |

## API

Dungeon Desk uses the free [D&D 5e SRD API](https://www.dnd5eapi.co/).

- **Base URL:** `https://www.dnd5eapi.co/api`
- **Authentication:** No API key required.
- **Endpoints:** Monsters, spells, equipment, and individual entries by index.

## Design Patterns and Architecture

- **Provider Pattern:** React Context providers (`AuthContext`, `FavoritesContext`, and `CampaignsContext`) make shared application state available throughout the component tree without excessive prop drilling.
- **Service Layer Pattern:** API requests are centralized in `src/services/api.js`, separating external data access from UI components.
- **Reusable Components:** Shared interface elements reduce duplication and improve maintainability.
- **Persistent Client-Side State:** localStorage keeps favorites, campaigns, and notes available between browser sessions.
- **Debounced Auto-Save:** Campaign notes automatically save after the user stops typing, reducing unnecessary storage operations.

## CI/CD Pipeline

Dungeon Desk uses **GitHub Actions** for continuous integration and continuous deployment (CI/CD), with Vercel as the production hosting platform.

The workflow is configured in:

```text
.github/workflows/ci.yml
```

### Continuous Integration

The workflow automatically runs when:
- Code is pushed to the `main` branch.
- A pull request targets the `main` branch.

The automated testing and build process includes:

1. Checking out the repository.
2. Setting up Node.js 22.
3. Installing dependencies using `npm ci`.
4. Running the automated test suite using `npm run test:run`.
5. Creating a production build using `npm run build`.

Pull requests are tested and built without triggering a production deployment.

### Continuous Deployment

When changes are pushed to `main`, GitHub Actions proceeds to the deployment stage after the tests and production build succeed.

The workflow:
1. Installs the Vercel CLI.
2. Links the repository workflow to the existing Vercel project using its project and organization identifiers.
3. Authenticates using a securely stored Vercel deployment token.
4. Deploys the production application using the Vercel CLI.

### GitHub Secrets

The deployment workflow uses the following GitHub repository secrets:

- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`

These credentials are stored in the repository's **Settings → Secrets and variables → Actions** section. They are accessed by GitHub Actions at runtime rather than being hardcoded into the repository.

### Benefits of Automation

The CI/CD pipeline improves the development workflow by:

- Automatically identifying test failures before changes are considered ready.
- Ensuring the application builds successfully before deployment.
- Reducing manual deployment steps.
- Keeping the production application updated when changes reach `main`.
- Protecting deployment credentials through encrypted repository secrets.
- Improving consistency and reliability between development and production.

## Deployment

The application is hosted on Vercel:

https://dungeon-desk-mvp.vercel.app/

Production deployment is automated through GitHub Actions. Changes pushed to the `main` branch trigger the CI/CD workflow, and successful tests and builds are followed by a production deployment to Vercel.

## Current Limitations

- Favorites, campaigns, and notes are stored locally in the browser and are not synchronized across devices or user accounts.
- Campaign data is not shared between users.
- Authentication is implemented through Supabase, but application favorites and campaign data are not stored in a cloud database.

## Troubleshooting and Debugging

The following steps can help diagnose common development, testing, authentication, and deployment issues.

### Development Server Issues

If the application does not start:

1. Confirm that Node.js 22 or higher and npm are installed.
2. Run `npm install` to ensure dependencies are installed.
3. Check the terminal output for missing packages, syntax errors, or configuration problems.
4. Restart the development server using `npm run dev`.

### Automated Test Failures

If automated tests fail:

1. Run the full test suite using `npm run test:run`.
2. Review the terminal output to identify the failing test file and assertion.
3. Check component behavior, mocked API responses, and test setup.
4. Run the affected test file independently to isolate the issue.
5. Run the full test suite again after making corrections.

### Production Build Errors

If the production build fails:

1. Run `npm run build` locally.
2. Review the terminal output for compilation errors or unresolved imports.
3. Verify that referenced files and dependencies exist.
4. Confirm that required environment variables are configured.
5. Run the build again after correcting the issue.

### Supabase Authentication Issues

If registration or login does not work:

1. Verify that `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are correctly configured in `.env.local`.
2. Confirm that the Supabase Authentication email provider is enabled.
3. Review the Supabase authentication settings, including email confirmation and redirect URLs.
4. Check the browser console for authentication errors.
5. After changing local environment variables, restart the Vite development server.

### API Request Issues

If monsters, spells, or equipment fail to load:

1. Check the internet connection.
2. Verify that the D&D 5e API is accessible.
3. Review the browser console and Network tab for failed requests.
4. Check the API response status and endpoint.
5. Retry the request using the application's error message retry controls.

### Deployment Issues

If a production deployment fails:

1. Open the GitHub repository's Actions tab.
2. Select the failed workflow run and inspect its logs.
3. Determine whether the failure occurred during dependency installation, testing, building, or deployment.
4. Verify that the required Vercel repository secrets are configured correctly.
5. Correct the issue and push a new commit to `main` to trigger another workflow run.

### Debugging Tools

The following tools are useful when investigating issues:

- **Browser Developer Tools:** Inspect console errors, network requests, and application behavior.
- **Vitest:** Run automated tests and isolate failing functionality.
- **React Testing Library:** Verify component rendering and user interactions.
- **GitHub Actions:** Review automated test, build, and deployment logs.
- **Vercel Dashboard:** Inspect production deployment status and build logs.
- **Supabase Dashboard:** Review authentication configuration and available authentication logs.

## Author

Judah Olson