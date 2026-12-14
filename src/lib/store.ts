export const bundles = [
  { count: 1, name: '1 Hat', subtitle: 'One for your table', price: 97, compare: 129, save: 32, tag: '' },
  { count: 2, name: '2 Hats', subtitle: 'One to gift, one to keep', price: 179, compare: 258, save: 79, tag: 'Most popular' },
  { count: 3, name: '3 Hats', subtitle: 'Host the whole crew', price: 259, compare: 387, save: 128, tag: 'Best value' },
] as const;
export type Bundle = typeof bundles[number];
// Bowl colors. `swatch` is the CSS background of the color circle.
export const colors = [
  { name: 'Pure White', swatch: '#FFFFFF' },
  { name: 'Brown with Spots', swatch: 'radial-gradient(circle at 30% 30%, #F3E6D3 0 3px, transparent 3.5px), radial-gradient(circle at 68% 62%, #F3E6D3 0 3px, transparent 3.5px), radial-gradient(circle at 40% 75%, #F3E6D3 0 2px, transparent 2.5px), #7A4B2A' },
  { name: 'Pure Blue', swatch: '#2F6FB5' },
  { name: 'Blue with Spots', swatch: 'radial-gradient(circle at 30% 30%, #FFFFFF 0 3px, transparent 3.5px), radial-gradient(circle at 68% 62%, #FFFFFF 0 3px, transparent 3.5px), radial-gradient(circle at 40% 75%, #FFFFFF 0 2px, transparent 2.5px), #2F6FB5' },
  { name: 'Pink with Spots', swatch: 'radial-gradient(circle at 30% 30%, #FFFFFF 0 3px, transparent 3.5px), radial-gradient(circle at 68% 62%, #FFFFFF 0 3px, transparent 3.5px), radial-gradient(circle at 40% 75%, #FFFFFF 0 2px, transparent 2.5px), #E58FB1' },
  { name: 'Pure Brown', swatch: '#7A4B2A' },
  { name: 'Pure Pink', swatch: '#E58FB1' },
] as const;
export type Color = typeof colors[number]['name'];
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
