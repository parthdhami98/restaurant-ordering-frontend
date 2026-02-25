# Architecture Documentation

This document describes the system architecture, data models (with an ER-style diagram), and the REST API and Socket.IO contracts expected by the frontend.

---

## 1. System Architecture Overview

The application is a **client-side SPA** that talks to a **backend API** over HTTP and **Socket.IO**. The frontend does not own a database; all persistent data (menu, cart, orders) is stored and authored by the backend.

```
┌─────────────────────────────────────────────────────────────────┐
│                     Browser (React SPA)                          │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────────────┐ │
│  │   Pages     │  │  Redux       │  │  API client (Axios)      │ │
│  │  MenuPage   │  │  cart        │  │  + Socket.IO client      │ │
│  │  KitchenPage│  │  orders      │  │  (withCredentials)       │ │
│  │  OrderTrack │  │              │  └────────────┬─────────────┘ │
│  └──────┬──────┘  └──────┬───────┘               │              │
│         │                │                        │              │
│         └────────────────┴────────────────────────┘              │
│                              │                                    │
│  ┌───────────────────────────┴───────────────────────────────┐   │
│  │  CartSync: GET /cart on load; PUT /cart on cart change     │   │
│  │  (optional – backend may not implement /cart)             │   │
│  └───────────────────────────────────────────────────────────┘   │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                    HTTP (REST) + WebSocket (Socket.IO)
                    same origin or CORS + credentials
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Backend Server                               │
│  REST: /menu, /menu/prices, /cart, /orders, /orders/:id,         │
│        /orders/:id/status                                        │
│  Socket.IO: order_created, order_status_updated, join_order_room │
│  Session (e.g. cookie) for cart and auth                          │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Database (backend-owned)                     │
│  Menu items, Orders, Order items, optional Cart per session      │
└─────────────────────────────────────────────────────────────────┘
```

### Frontend architecture (high level)

- **Routing:** React Router — `/` (menu), `/kitchen`, `/order/:id`.
- **State:** Redux Toolkit — `cart` (items with name, price, quantity), `orders` (currentOrder, kitchenOrders).
- **Persistence:** Cart is persisted to `localStorage` (with TTL) and optionally synced to backend via GET/PUT `/cart`.
- **Real time:** Socket.IO — kitchen listens for `order_created` and `order_status_updated`; order tracking page joins `join_order_room(id)` and updates on `order_status_updated`.
- **Config:** `VITE_API_URL` (and optional `VITE_APP_TITLE`) from environment; see [README.md](../README.md#environment-variables).

---

## 2. Data Models and ER Diagram

The frontend uses the following types; the backend is expected to expose data that matches these shapes (or a superset). The “database” is owned by the backend; this section describes the logical entities and relationships as seen by the app.

### Entities (frontend types)

- **MenuItem** — Menu entry: id, name, category, price; optional image, stock, dietaryTags, preparationTime.
- **CartItem** — Line in the cart: menuItemId, name, price, quantity, optional customizations. (Server cart uses a slimmer shape without name/price.)
- **Order** — Order header: _id, status, items[], optional totalAmount, createdAt, updatedAt.
- **OrderItem** — Line in an order: menuItemId, quantity, optional customizations, name, price (often from backend).

Relationships:

- A **Cart** is a list of CartItems; each CartItem references a MenuItem (by menuItemId).
- An **Order** has many OrderItems; each OrderItem references a MenuItem (by menuItemId).
- Order status is one of: PENDING, RECEIVED, PREPARING, READY, COMPLETED.

### ER diagram (Mermaid)

```mermaid
erDiagram
    MENU_ITEM {
        string _id PK
        string name
        string category
        number price
        string image "optional"
        number stock "optional"
        string[] dietaryTags "optional"
        number preparationTime "optional"
    }

    CART_ITEM {
        string menuItemId FK
        string name
        number price
        number quantity
        object customizations "optional"
    }

    ORDER {
        string _id PK
        string status
        number totalAmount "optional"
        string createdAt "optional"
        string updatedAt "optional"
    }

    ORDER_ITEM {
        string menuItemId FK
        number quantity
        object customizations "optional"
        string name "optional"
        number price "optional"
    }

    MENU_ITEM ||--o{ CART_ITEM : "referenced by"
    MENU_ITEM ||--o{ ORDER_ITEM : "referenced by"
    ORDER ||--o{ ORDER_ITEM : "contains"
```

- **Cart** is a logical aggregate of CART_ITEM rows (session- or client-scoped); not a separate table in the diagram.
- **ORDER** and **ORDER_ITEM** are the core order aggregate the backend stores and the API returns.

### TypeScript types (reference)

Defined in `src/types/index.ts`:

| Type | Main fields |
|------|-------------|
| `MenuItem` | `_id`, `name`, `category`, `price`, `image?`, `stock?`, `dietaryTags?`, `preparationTime?` |
| `CartItem` | `menuItemId`, `name`, `price`, `quantity`, `customizations?` |
| `ServerCartItem` | `menuItemId`, `quantity`, `customizations?` (no name/price) |
| `Order` | `_id`, `status`, `items: OrderItem[]`, `totalAmount?`, `createdAt?`, `updatedAt?` |
| `OrderItem` | `menuItemId`, `quantity`, `customizations?`, `name?`, `price?` |
| `OrderStatus` | `"PENDING" \| "RECEIVED" \| "PREPARING" \| "READY" \| "COMPLETED"` |

---

## 3. API Documentation

Base URL is configured via `VITE_API_URL` (e.g. `http://localhost:5000`). All requests that support credentials use **cookies** (`withCredentials: true`). The backend should use **JSON** for request and response bodies and set CORS and credentials as needed.

### 3.1 Menu

#### GET /menu

Returns the full menu.

**Response:** `200 OK`

```json
[
  {
    "_id": "menu-item-id-1",
    "name": "Margherita Pizza",
    "category": "Pizza",
    "price": 12.99,
    "image": "https://example.com/margherita.jpg",
    "stock": 50,
    "dietaryTags": ["vegetarian"],
    "preparationTime": 15
  }
]
```

- **MenuItem** fields: `_id`, `name`, `category`, `price` are required. Others are optional.

---

#### POST /menu/prices

Returns current prices for given menu item IDs. Used for stale-price checks before placing an order. Optional endpoint; if not implemented, the frontend may fall back to GET /menu.

**Request body:**

```json
{
  "ids": ["menu-item-id-1", "menu-item-id-2"]
}
```

**Response:** `200 OK`

```json
[
  { "id": "menu-item-id-1", "price": 12.99 },
  { "id": "menu-item-id-2", "price": 8.50 }
]
```

---

### 3.2 Cart (optional)

If the backend does not implement cart, the frontend still works using only in-memory and localStorage cart; CartSync will no-op or fail GET/PUT without breaking the app.

#### GET /cart

Returns the session cart. Requires credentials (session cookie).

**Response:** `200 OK`

```json
{
  "items": [
    {
      "menuItemId": "menu-item-id-1",
      "quantity": 2,
      "customizations": { "size": "large" }
    }
  ]
}
```

- `items` is an array of **ServerCartItem** (no name/price). Frontend merges with menu to resolve names and prices.

#### PUT /cart

Saves the cart to the session. Requires credentials.

**Request body:**

```json
{
  "items": [
    {
      "menuItemId": "menu-item-id-1",
      "quantity": 2,
      "customizations": { "size": "large" }
    }
  ]
}
```

**Response:** `200 OK`

```json
{
  "items": [
    {
      "menuItemId": "menu-item-id-1",
      "quantity": 2,
      "customizations": { "size": "large" }
    }
  ]
}
```

- After placing an order, the frontend calls PUT /cart with `items: []` to clear the server cart.

---

### 3.3 Orders

#### POST /orders

Creates a new order. Requires credentials if the backend uses session-based auth.

**Request body (CreateOrderPayload):**

```json
{
  "items": [
    {
      "menuItemId": "menu-item-id-1",
      "quantity": 2,
      "customizations": { "notes": "no onions" }
    }
  ]
}
```

**Response:** `201 Created` (or `200 OK`)

```json
{
  "_id": "order-id-123",
  "status": "PENDING",
  "items": [
    {
      "menuItemId": "menu-item-id-1",
      "quantity": 2,
      "customizations": { "notes": "no onions" },
      "name": "Margherita Pizza",
      "price": 12.99
    }
  ],
  "totalAmount": 25.98,
  "createdAt": "2025-02-26T12:00:00.000Z",
  "updatedAt": "2025-02-26T12:00:00.000Z"
}
```

**Error responses:** The frontend maps known statuses/messages to user-friendly text:

- `401` / `403` → session/expired message.
- `400`, `409`, `422` → message parsed from body; if `success === false` and `message` is present, that string is shown. Specific handling for “unavailable/stock” and “price changed” messages.

---

#### GET /orders/:id

Fetches a single order by ID. Used for the order tracking page.

**Response:** `200 OK`

Same **Order** shape as in POST /orders response.

**Errors:** `404` or other → frontend shows “Order not found or not yet available.”

---

#### GET /orders

Fetches all orders (e.g. for kitchen dashboard). Requires appropriate auth.

**Response:** `200 OK`

```json
[
  {
    "_id": "order-id-123",
    "status": "PREPARING",
    "items": [ ... ],
    "totalAmount": 25.98,
    "createdAt": "2025-02-26T12:00:00.000Z",
    "updatedAt": "2025-02-26T12:05:00.000Z"
  }
]
```

---

#### PATCH /orders/:id/status

Updates order status (e.g. kitchen moving order through stages).

**Request body (UpdateOrderStatusPayload):**

```json
{
  "status": "PREPARING"
}
```

Allowed values: `PENDING`, `RECEIVED`, `PREPARING`, `READY`, `COMPLETED`.

**Response:** `200 OK`

Full **Order** object with updated `status` and `updatedAt`.

---

## 4. Socket.IO Documentation

The frontend connects to the same base URL as the API (`VITE_API_URL`) with `withCredentials: true`. Namespaces (e.g. `/orders`) are backend-defined; the frontend uses the default namespace unless the backend documents otherwise.

### Client → Server (emit)

| Event | Payload | When used |
|-------|---------|-----------|
| `join_order_room` | `orderId: string` | Emitted when the user is on the order tracking page for that order so the server can add the client to a room for that order. |

### Server → Client (on)

| Event | Payload | When used |
|-------|---------|-----------|
| `order_created` | `Order` | Emitted when a new order is created. Kitchen page uses this to append the order to the list without refreshing. |
| `order_status_updated` | `Order` | Emitted when an order’s status (or other fields) is updated. Kitchen page updates the list; order tracking page updates the current order if the payload `_id` matches the viewed order. |

The frontend does not emit order creation or status changes over Socket.IO; those are done via REST (POST /orders, PATCH /orders/:id/status). Socket.IO is used only for real-time subscription to new orders and status updates.

---

## 5. Summary Table (REST)

| Method | Path | Purpose |
|--------|------|---------|
| GET | /menu | Get full menu |
| POST | /menu/prices | Get current prices for given IDs (optional) |
| GET | /cart | Get session cart (optional) |
| PUT | /cart | Save session cart (optional) |
| POST | /orders | Create order |
| GET | /orders/:id | Get one order |
| GET | /orders | Get all orders (e.g. kitchen) |
| PATCH | /orders/:id/status | Update order status |

All request/response bodies described above are JSON. Error responses that the frontend parses for create-order errors may include `{ "success": false, "message": "Human-readable message" }` and optional `code` / `error` for mapping to specific UI messages.
