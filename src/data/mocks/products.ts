/** Mock API payloads, shaped exactly like the real `/api/products` responses. */

export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
}

export const MOCK_PRODUCTS: Product[] = [
  { id: 101, name: 'Mock Mechanical Keyboard', price: 1, category: 'Accessories' },
  { id: 102, name: 'Mock 4K Monitor', price: 2, category: 'Computers' },
];

export const MOCK_SEARCH_RESULT: Product[] = [
  { id: 201, name: 'Mock Mouse', price: 3, category: 'Accessories' },
];

export const INJECTED_PRODUCT: Product = { id: 999, name: 'Injected Product', price: 0, category: 'Test' };

export const MOCK_NOTIFICATIONS = {
  notifications: [{ id: 1, message: 'Mocked: build #42 passed' }],
};
