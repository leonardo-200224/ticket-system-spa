# TicketSystem – Technical Support Ticket Management SPA

## Description

A Single Page Application (SPA) built with **Vanilla JavaScript** for managing internal technical support tickets. The system supports three roles (Admin, Technician, Client) with full CRUD operations, session persistence, inactivity logout, and simulated authentication via two independent `json-server` instances.

---

## Technologies Used

| Technology       | Purpose                               |
|-----------------|---------------------------------------|
| Vanilla JS (ES Modules) | Application logic, SPA routing |
| Vite            | Dev server and module bundler         |
| Axios           | HTTP client for API calls             |
| json-server      | Simulated REST APIs                   |
| Bootstrap 5     | UI components and layout              |
| Bootstrap Icons | Icon set                              |
| localStorage    | Session persistence                   |

---

## Prerequisites

- **Node.js ≥ 18** — [Download here](https://nodejs.org)
- **npm** (included with Node.js)

---

## Installation

```bash

# 2. Install all dependencies (Vite, Axios, json-server)
npm install
```

---

## How to Run the Project

You need **3 terminals open at the same time**:

### Terminal 1 — Authentication Server (port 3001)
```bash
npm run auth-server
# Runs: json-server --watch auth-db.json --port 3001
# Handles: users, roles, login
```

### Terminal 2 — Data Server (port 3002)
```bash
npm run data-server
# Runs: json-server --watch data-db.json --port 3002
# Handles: tickets, technicians
```

### Terminal 3 — Frontend (Vite dev server)
```bash
npm run dev
# Open http://localhost:5173 in your browser
```

>  All three must be running at the same time.

---

## Default Users for Testing

| Role    | Email                  | Password     |
|---------|------------------------|--------------|
| Admin   | admin@tickets.com      | admin123     |
| Técnico | carlos@tickets.com     | tecnico123   |
| Técnico | maria@tickets.com      | tecnico123   |
| Cliente | juan@cliente.com       | cliente123   |

---

## Project Structure

```
ticket-system/
│
├── index.html                        # Single HTML entry point
├── auth-db.json                      # json-server: users & roles (port 3001)
├── data-db.json                      # json-server: tickets & technicians (port 3002)
├── package.json                      # Scripts and dependencies
├── .env                              # Environment variables (API URLs, timeout)
│
└── assets/
    ├── css/
    │   └── styles.css                # Global styles
    │
    └── js/
        ├── app.js                    # Main entry: initializes router and events
        ├── router.js                 # SPA router (maps URLs to page renderers)
        │
        ├── middleware/
        │   └── authMiddleware.js     # Route protection (requireAuth, requireRole)
        │
        ├── services/
        │   ├── httpClient.js         # Axios instances (authClient, dataClient)
        │   ├── authService.js        # Login, register, session management
        │   └── ticketService.js      # CRUD operations for tickets
        │
        ├── components/
        │   └── navbar.js             # Dynamic navbar (changes per role)
        │
        └── pages/
            ├── login.js              # Login page
            ├── register.js           # Registration page (client role)
            ├── dashboard.js          # Welcome dashboard with stats
            ├── ticketList.js         # Ticket list (filtered by role)
            ├── ticketForm.js         # Create / Edit ticket form
            ├── adminPanel.js         # Admin-only panel
            ├── tecnicoPanel.js       # Technician-only panel
            └── clientePanel.js       # Client-only panel
```

---

## Role Behavior

### Admin
- Sees **all** tickets in the system
- Can create, edit, and **delete** tickets
- Can assign any technician to any ticket
- Can change ticket status to: `en proceso`, `asignado`, `solucionado`
- Status `asignado` is only available after a technician is assigned
- Has access to `/admin` panel (user and technician overview)

### Técnico (Technician)
- Sees only tickets they are assigned to (or created)
- Can create tickets — **automatically assigned as the responsible technician**
- Can edit their own tickets
- Can change ticket status
- **Cannot** assign other technicians
- Access restricted to `/tecnico` panel; denied access to `/admin`

### Cliente (Client)
- Registers via the public `/register` page
- Sees only their own tickets
- Can edit a ticket **only if no technician has been assigned yet**, or if the status is `cerrado`
- Cannot assign technicians
- Access restricted to `/cliente` panel

---

## Session Persistence

- Session is stored in `localStorage` under the key `session`
- Session survives page refresh
- **Inactivity logout**: after **5 minutes** of no user interaction (no click, keypress, scroll, or mouse movement), the session is automatically cleared and the user is redirected to login
- Manual logout button is always visible in the navbar

---

## Simulated Middleware (Route Protection)

Route protection is handled in `middleware/authMiddleware.js`:

- `requireAuth()` — Checks if a valid session exists. Redirects to `/login` if not.
- `requireRole('admin', 'tecnico', ...)` — Checks the user's role. Renders an "Access Denied" page if the role doesn't match.

Both functions are called at the top of every protected page render function inside `router.js`.

---

## Environment Variables (.env)

```env
VITE_AUTH_URL=http://localhost:3001       # Auth json-server base URL
VITE_DATA_URL=http://localhost:3002       # Data json-server base URL
VITE_TIME_OUT=5000                        # Axios timeout in milliseconds
VITE_CONTENT_TYPE=application/json        # Default content type
VITE_SESSION_TIMEOUT=300000               # Inactivity timeout: 5 min in ms
```

---

## Technical Decisions

| Decision | Reasoning |
|----------|-----------|
| Two json-server instances | Simulates separation between auth service and business data, as required |
| Axios with interceptors | Centralizes request logging and error handling; easy to extend with real tokens |
| ES Modules (type: module) | Native browser module system; no bundler required for logic; Vite handles dev serving |
| localStorage for session | Simple, persistent across refresh; adequate for a simulated auth system |
| Bootstrap 5 via CDN | Fast setup, responsive grid, consistent components; no build step needed for CSS |
| Middleware pattern | Keeps route protection logic separate from page rendering; reusable across routes |
| Role-filtered service calls | Business rules applied in the service layer, not in UI components |

---

## Team Members

- Leonardo Ivan Ayala Perez