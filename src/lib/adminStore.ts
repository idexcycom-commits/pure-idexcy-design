// Simple localStorage-backed store for products and orders (admin panel).
// Later this can be swapped for a real backend table.

export type Product = {
  id: string;
  name: string;
  price: number;
  description?: string;
  image?: string;
  stock?: number;
};

export type OrderItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  createdAt: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    location: string;
  };
  items: OrderItem[];
  total: number;
  status: "pending" | "paid" | "shipped" | "delivered" | "cancelled";
  paymentId?: string;
};

const PRODUCTS_KEY = "idexcy_admin_products";
const ORDERS_KEY = "idexcy_admin_orders";

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: "idexcy-dark-75",
    name: "IDEXCY Pure Dark Chocolate 75%",
    price: 359,
    description: "Pure dark chocolate with monk fruit. No refined sugar.",
    stock: 100,
  },
];

const read = <T,>(key: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key: string, value: unknown) => {
  localStorage.setItem(key, JSON.stringify(value));
};

// ---------- Products ----------
export const getProducts = (): Product[] => {
  const list = read<Product[]>(PRODUCTS_KEY, []);
  if (list.length === 0) {
    write(PRODUCTS_KEY, DEFAULT_PRODUCTS);
    return DEFAULT_PRODUCTS;
  }
  return list;
};

export const saveProducts = (list: Product[]) => write(PRODUCTS_KEY, list);

export const upsertProduct = (p: Product) => {
  const list = getProducts();
  const idx = list.findIndex((x) => x.id === p.id);
  if (idx >= 0) list[idx] = p;
  else list.push(p);
  saveProducts(list);
};

export const deleteProduct = (id: string) => {
  saveProducts(getProducts().filter((p) => p.id !== id));
};

// ---------- Orders ----------
export const getOrders = (): Order[] =>
  read<Order[]>(ORDERS_KEY, []).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

export const saveOrders = (list: Order[]) => write(ORDERS_KEY, list);

export const addOrder = (o: Order) => {
  const list = read<Order[]>(ORDERS_KEY, []);
  list.push(o);
  saveOrders(list);
};

export const updateOrder = (id: string, patch: Partial<Order>) => {
  const list = read<Order[]>(ORDERS_KEY, []);
  const idx = list.findIndex((o) => o.id === id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...patch };
    saveOrders(list);
  }
};

export const deleteOrder = (id: string) => {
  saveOrders(read<Order[]>(ORDERS_KEY, []).filter((o) => o.id !== id));
};
