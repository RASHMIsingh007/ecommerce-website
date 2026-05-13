// frontend/src/utils/cart.js
const KEY = "cart";

export function getCart() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
}

export function saveCart(c) {
  localStorage.setItem(KEY, JSON.stringify(c || []));
}

export function clearCart() {
  localStorage.removeItem(KEY);
}

export function calcTotals(cart = []) {
  const subtotal = cart.reduce((s, i) => s + (i.price || 0) * (i.qty || 1), 0);
  const shipping = subtotal > 999 ? 0 : (cart.length ? 69 : 0); // free > ₹999
  const discount = 0;
  const total = subtotal + shipping - discount;
  return { subtotal, shipping, discount, total };
}
