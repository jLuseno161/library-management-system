# Library Management System: Client

The React frontend for the library management system. It talks to the NestJS API in [`../api`](../api) to browse books, manage a reading list, handle login, book study spaces and provide librarian admin tools.

## Tech stack

- [React](https://react.dev/) with hooks, context and `useReducer`
- [Vite](https://vite.dev/) for the dev server and build
- [React Router](https://reactrouter.com/) for client-side routing
- Plain CSS (`src/index.css`), no UI library

## Features

- **Browse and search:** responsive book grid with a debounced search box (title or author), genre filter and sort by title or author
- **Loading, error and empty states:** skeleton cards while loading, a clear message on failure, and a friendly note when nothing matches
- **Book details:** full information for a single book at `/books/:id`
- **Reading list:** add or remove books, persisted in `localStorage`, with a live count in the navbar
- **Guest to account merge:** a list built while logged out is merged into your account when you log in
- **Authentication:** register and log in; the JWT is stored in `localStorage` and sent with API requests
- **Protected routes:** booking a space requires login, and admin pages require the `LIBRARIAN` role
- **Borrow requests:** submit your reading list to the library from the Reading List page
- **Space booking:** choose a space, date and start and end times; the server rejects overlapping bookings
- **Admin pages (librarians):** review borrow requests (approve, reject, mark returned) and view or cancel space bookings

## Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer
- The API running locally (see the API setup in the root README), with the database migrated and seeded

## Getting started

From the repository root:

```powershell
cd client
npm install
```

Create `client/.env` (this file is committed because it contains no secrets):

```
VITE_API_URL=http://localhost:3000
```

Start the API in another terminal (`cd api`, then `npm run start:dev`), then:

```powershell
npm run dev
```

Open the address Vite prints, usually <http://localhost:5173>.

> Vite reads `.env` at startup, so restart `npm run dev` after changing it.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server with hot reload |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Check the code with ESLint |

## Environment variables

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Base URL of the NestJS API | `http://localhost:3000` |

Only variables starting with `VITE_` are exposed to the browser. Never put secrets in this file, because anyone can read frontend code.

## Test accounts

After running the API's seed script, these local development accounts exist:

| Role | Email | Password |
|---|---|---|
| Librarian | `librarian@library.test` | `password123` |
| Patron | `patron@library.test` | `password123` |

These exist only in your seeded local database. Don't reuse these credentials anywhere real.

## Routes

| Path | Page | Access |
|---|---|---|
| `/` | Catalog with search, genre filter and sort | Public |
| `/books/:id` | Book details | Public |
| `/reading-list` | Reading list and borrow request | Public (login needed to submit) |
| `/login` | Log in | Public |
| `/register` | Create an account | Public |
| `/book-space` | Space booking form | Logged-in users |
| `/admin/borrow-requests` | Manage borrow requests | Librarians |
| `/admin/bookings` | View and cancel bookings | Librarians |

## Project structure

```
client/
├── .env                      API URL (committed, no secrets)
├── index.html
└── src/
    ├── main.jsx              Entry point: wraps the app in BrowserRouter
    ├── App.jsx               Providers, navbar and route definitions
    ├── index.css             All styles
    ├── authFetch.js          fetch helper that attaches the JWT
    ├── context/
    │   ├── AuthContext.jsx         Logged-in user and token
    │   └── ReadingListContext.jsx  Reading list reducer with localStorage
    ├── components/
    │   ├── Navbar.jsx              Navigation, reading list count, login/logout
    │   ├── SearchBar.jsx           Debounced search input
    │   ├── BookGrid.jsx            Fetches and shows books (loading, error, empty)
    │   ├── BookCard.jsx            One book in the grid
    │   ├── ReadingListButton.jsx   Add or remove a book from the list
    │   ├── ProtectedRoute.jsx      Redirects to /login without a token
    │   └── AdminRoute.jsx          Librarian-only wrapper
    └── pages/
        ├── HomePage.jsx
        ├── BookDetail.jsx
        ├── ReadingListPage.jsx
        ├── LoginPage.jsx
        ├── RegisterPage.jsx
        ├── SpaceBookingPage.jsx
        ├── AdminBorrowRequestsPage.jsx
        └── AdminBookingsPage.jsx
```

## How it works

### State management
- **`HomePage`** holds the shared filter state (`search`, `genreId`, `sortBy`) and passes it to `BookGrid` as props.
- **`ReadingListContext`** uses a reducer with three actions (`ADD_BOOK`, `REMOVE_BOOK`, `CLEAR_LIST`) and saves every change to `localStorage`, restoring it on load. Guests use one storage key, and each logged-in user has their own. On login, the guest list is merged into the user's list without duplicates.
- **`AuthContext`** restores the session from `localStorage` on load and discards expired tokens.

### Search
`SearchBar` waits 400 ms after the last keystroke (`setTimeout` plus a cleanup that clears the previous timer) before telling `HomePage`, so typing "dune" sends one request instead of four. `BookGrid` cancels any in-flight request when the filters change, so a slow older response can't overwrite a newer one.

### Authentication
Login and register call the API, which returns a JWT and the user. The token is saved in `localStorage` and attached as `Authorization: Bearer <token>` by `authFetch`. `ProtectedRoute` and `AdminRoute` guard pages in the browser, while the API enforces the same rules on the server, so hiding a link is never the only protection.

## API endpoints used

| Method | Endpoint | Used for |
|---|---|---|
| GET | `/books?search=&genreId=&sortBy=&page=&limit=` | Catalog |
| GET | `/books/:id` | Book details |
| GET | `/genres` | Genre filter |
| POST | `/auth/register`, `/auth/login` | Accounts |
| POST | `/borrow-requests` | Submit the reading list |
| GET, PATCH | `/borrow-requests`, `/borrow-requests/:id` | Admin (librarian) |
| GET | `/spaces` | Space dropdown |
| POST | `/bookings` | Book a space |
| GET, PATCH | `/bookings`, `/bookings/:id/cancel` | Admin (librarian) |

Full request and response details are in the API docs (`docs/postman_collection.json`).

## Troubleshooting

| Problem | Fix |
|---|---|
| Requests go to `undefined/books` | `client/.env` is missing, in the wrong folder, or has a typo in `VITE_API_URL`. Restart `npm run dev`. |
| CORS error in the browser console | The API must be running with `app.enableCors()` in `api/src/main.ts`. Restart it after changing. |
| "Could not load books" | The API isn't running or `VITE_API_URL` points at the wrong port. |
| Logged out unexpectedly | JWTs expire after one day. Log in again. |
| Booking says the space is taken | That slot overlaps an existing booking. Pick another time or space. |
| Admin links missing | Only `LIBRARIAN` accounts see them. |