export const bundles = [
  { count: 1, name: '1 Hat', subtitle: 'One for your table', price: 97, compare: 129, save: 32, tag: '' },
  { count: 2, name: '2 Hats', subtitle: 'One to gift, one to keep', price: 179, compare: 258, save: 79, tag: 'Most popular' },
  { count: 3, name: '3 Hats', subtitle: 'Host the whole crew', price: 259, compare: 387, save: 128, tag: 'Best value' },
] as const;
export type Bundle = typeof bundles[number];
export type Color = 'Silver' | 'Brass';
export type CartItem = { color: Color; bundleCount: number; quantity: number; price: number };
export const money = (value: number) => `$${value.toFixed(2)}`;
export function secondsToMidnight(now: Date): number {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return Math.ceil((midnight.getTime() - now.getTime()) / 1000);
}
export function countdownParts(seconds: number) {
  return [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60].map(n => String(n).padStart(2, '0'));
}
export function addCartItem(items: CartItem[], color: Color, bundle: Bundle): CartItem[] {
  const existing = items.find(item => item.color === color && item.bundleCount === bundle.count);
  if (existing) return items.map(item => item === existing ? { ...item, quantity: item.quantity + 1 } : item);
  return [...items, { color, bundleCount: bundle.count, quantity: 1, price: bundle.price }];
}
export const cartTotal = (items: CartItem[]) => items.reduce((total, item) => total + item.price * item.quantity, 0);

// Stripe Payment Link shoppers are sent to at checkout. Leave empty until the link is provided.
export const STRIPE_CHECKOUT_URL = '';
