export const calcSubtotal = (items=[]) =>
  items.reduce((sum, it) => sum + (Number(it.price || 0) * Number(it.qty || 1)), 0);

export const calcShipping = (subtotal) => (subtotal >= 999 ? 0 : 49);

export const formatINR = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);

export const calcTotal = (items=[]) => {
  const subtotal = calcSubtotal(items);
  const shipping = calcShipping(subtotal);
  return { subtotal, shipping, total: subtotal + shipping };
};
