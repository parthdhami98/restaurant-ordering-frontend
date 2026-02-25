# Restaurant Ordering Frontend

A React single-page application for browsing a restaurant menu, managing a cart, placing orders, and tracking order status in real time. Includes a kitchen view for staff to see and update orders. Designed to work with a backend API and Socket.IO for live updates.

## Features

- **Menu** — Browse menu by category, add items to cart with quantity and optional customizations
- **Cart** — Sidebar cart with quantity controls, stale-price detection, and optional session sync (GET/PUT `/cart`)
- **Place order** — Pay confirmation modal (amount, item list) then create order; cart clears locally and on server
- **Order tracking** — Real-time status updates via Socket.IO; “Go to Kitchen” opens kitchen view in a new tab
- **Kitchen** — List of orders with status updates; real-time new orders and status changes

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** (build and dev server)
- **Redux Toolkit** (cart and order state)
- **React Router** (routes)
- **Axios** (REST API, `withCredentials` for cookies)
- **Socket.IO Client** (real-time order events)
- **Tailwind CSS** (styling)

## Prerequisites

- **Node.js** 18+ (recommend LTS)
- **npm** or **yarn**
- A running **backend API** that implements the [API contract](docs/ARCHITECTURE.md#api-documentation) (orders, menu, optional cart, Socket.IO)

## Setup

1. **Clone the repository** (if applicable):
   ```bash
   git clone <repo-url>
   cd restaurant-ordering-frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment** (see [Environment variables](#environment-variables)):
   ```bash
   cp .env.example .env
   # Edit .env and set VITE_API_URL to your backend base URL (e.g. http://localhost:5000)
   ```

4. **Start the backend** (your own server) so it is reachable at the URL set in `VITE_API_URL`.

## How to Run

- **Development** (with hot reload):
  ```bash
  npm run dev
  ```
  The app is usually available at `http://localhost:5173`. Vite will print the exact URL.

- **Production build**:
  ```bash
  npm run build
  ```
  Output is in the `dist/` directory. Serve with any static file server (e.g. `npx serve dist`).

- **Preview production build locally**:
  ```bash
  npm run preview
  ```

- **Tests**:
  ```bash
  npm test          # watch mode
  npm run test:run  # single run (e.g. for CI)
  ```

- **Lint**:
  ```bash
  npm run lint
  ```

## Environment Variables

All client-visible variables must be prefixed with `VITE_` so Vite can expose them to the app.

| Variable           | Required | Default                 | Description |
|--------------------|----------|-------------------------|-------------|
| `VITE_API_URL`     | Yes      | `http://localhost:5000` | Backend base URL for REST API and Socket.IO. Must start with `http://` or `https://`. No trailing slash. Used by `src/api/client.ts` and `src/socket/socket.ts`. |
| `VITE_APP_TITLE`   | No       | `Restaurant Ordering`   | App title shown in the header. |

Example `.env`:

```env
# Backend base URL for REST API and Socket.IO (must start with http:// or https://)
VITE_API_URL=http://localhost:5000

# Optional: App title shown in the header
# VITE_APP_TITLE=Restaurant Ordering
```

For production, set `VITE_API_URL` to your deployed backend URL (e.g. `https://api.yourdomain.com`). Ensure the backend allows the frontend origin in CORS and supports credentials if using session cookies.

## Project Structure (high level)

```
src/
  api/          # REST client and endpoints (orders, menu, cart)
  components/   # CartSidebar, PayModal, CartSync, OrderStatusStepper, etc.
  config.ts     # Reads VITE_* env vars
  constants/    # orderStatus, storage keys
  hooks/        # useOrderById, useSocket
  pages/        # MenuPage, KitchenPage, OrderTrackingPage
  redux/        # store, slices (cart, orders), selectors
  socket/       # Socket.IO client
  types/        # Shared TypeScript types
  utils/        # format, apiErrors
docs/
  ARCHITECTURE.md  # System architecture, data schema, API and Socket.IO docs
```

## Documentation

- **[Architecture & API documentation](docs/ARCHITECTURE.md)** — System architecture, database/data model overview with ER diagram, REST API endpoints (request/response formats), and Socket.IO events.

## License

Private / as specified by the repository.
