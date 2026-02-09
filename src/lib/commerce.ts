const API_URL = 'https://api.chec.io/v1';
const CART_STORAGE_KEY = 'jamalie-commerce-cart-id';

const publicKey = import.meta.env.VITE_COMMERCE_PUBLIC_KEY as string | undefined;

const headers = (key?: string) => ({
  'X-Authorization': key ?? '',
  'Content-Type': 'application/json',
  Accept: 'application/json',
});

const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  if (!publicKey) {
    throw new Error('Missing Commerce public key');
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...headers(publicKey),
      ...(options.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new Error(`Commerce API error: ${response.status}`);
  }

  return (await response.json()) as T;
};

const getStoredCartId = () => localStorage.getItem(CART_STORAGE_KEY);

const storeCartId = (id: string) => {
  localStorage.setItem(CART_STORAGE_KEY, id);
};

const ensureCartId = async () => {
  const existing = getStoredCartId();
  if (existing) return existing;

  const response = await request<{ id: string }>('/carts', {
    method: 'POST',
    body: JSON.stringify({}),
  });
  storeCartId(response.id);
  return response.id;
};

export const commerce = publicKey
  ? {
      products: {
        list: () => request<{ data: any[] }>('/products'),
        retrieve: (id: string) => request<any>(`/products/${id}`),
      },
      cart: {
        retrieve: async () => {
          const cartId = await ensureCartId();
          return request<any>(`/carts/${cartId}`);
        },
        add: async (productId: string, quantity: number) => {
          const cartId = await ensureCartId();
          return request<any>(`/carts/${cartId}`, {
            method: 'POST',
            body: JSON.stringify({ id: productId, quantity }),
          });
        },
        update: async (lineItemId: string, payload: { quantity: number }) => {
          const cartId = await ensureCartId();
          return request<any>(`/carts/${cartId}/items/${lineItemId}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          });
        },
        remove: async (lineItemId: string) => {
          const cartId = await ensureCartId();
          return request<any>(`/carts/${cartId}/items/${lineItemId}`, {
            method: 'DELETE',
          });
        },
        empty: async () => {
          const cartId = await ensureCartId();
          return request<any>(`/carts/${cartId}/items`, {
            method: 'DELETE',
          });
        },
      },
      checkout: {
        generateToken: async (cartId: string, payload: { type: 'cart' }) =>
          request<any>(`/checkouts/${cartId}`, {
            method: 'POST',
            body: JSON.stringify(payload),
          }),
        capture: async (checkoutTokenId: string, payload: Record<string, unknown>) =>
          request<any>(`/checkouts/${checkoutTokenId}`, {
            method: 'POST',
            body: JSON.stringify(payload),
          }),
      },
    }
  : null;

export const hasCommerceKey = Boolean(publicKey);
