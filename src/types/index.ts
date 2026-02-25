// Menu (GET /menu – backend may include stock, dietaryTags, preparationTime, etc.)
export interface MenuItem {
  _id: string;
  name: string;
  category: string;
  price: number;
  image?: string;
  stock?: number;
  dietaryTags?: string[];
  preparationTime?: number;
  [key: string]: unknown;
}

// Cart
export interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  customizations?: Record<string, unknown>;
}

// Order (API / Redux)
export type OrderStatus =
  | "PENDING"
  | "RECEIVED"
  | "PREPARING"
  | "READY"
  | "COMPLETED";

export interface OrderItem {
  menuItemId: string;
  quantity: number;
  customizations?: Record<string, unknown>;
  name?: string;
  price?: number;
}

export interface Order {
  _id: string;
  status: OrderStatus;
  items: OrderItem[];
  totalAmount?: number;
  createdAt?: string;
  updatedAt?: string;
}

/** Server cart shape (GET/PUT /cart) – no prices/names. */
export interface ServerCartItem {
  menuItemId: string;
  quantity: number;
  customizations?: Record<string, unknown>;
}

// API payloads
export interface CreateOrderPayload {
  items: Array<{
    menuItemId: string;
    quantity: number;
    customizations?: Record<string, unknown>;
  }>;
}

export interface UpdateOrderStatusPayload {
  status: OrderStatus;
}
