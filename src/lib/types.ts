export type Money = {
  raw: number;
  formatted_with_symbol: string;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  price: Money;
  image?: { url: string } | null;
  inventory?: number;
};

export type CartItem = {
  id: string;
  name: string;
  price: Money;
  image?: { url: string } | null;
  quantity: number;
};

export type CartState = {
  id?: string;
  items: CartItem[];
  subtotal: Money;
};
