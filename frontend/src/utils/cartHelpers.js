export const isSameProductVariant = (item, product) => {
  const itemId = item.id ?? item.product_id;
  const productId = product.id ?? product.product_id;

  return (
    String(itemId) === String(productId) &&
    (item.size || 'Regular') === (product.size || 'Regular') &&
    (item.sugar || '50%') === (product.sugar || '50%') &&
    (item.ice || 'Normal') === (product.ice || 'Normal')
  );
};

export function calculateCartTotals(items) {
  return items.reduce(
    (totals, item) => {
      const quantity = Number(item.quantity) || 0;
      const price = Number(item.price || item.harga || 0);
      return {
        totalItems: totals.totalItems + quantity,
        totalPrice: totals.totalPrice + price * quantity,
      };
    },
    { totalItems: 0, totalPrice: 0 },
  );
}
