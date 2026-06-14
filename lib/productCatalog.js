import { TRY_ON_FRAMES } from "./tryOnCatalog";

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatPrice(price) {
  return moneyFormatter.format(price);
}

// The shop sells frames defined in TRY_ON_FRAMES. Each frame becomes one
// product entry. The Product table in the DB is the runtime source of
// truth for stock + admin edits — this static list seeds it and gives
// the AI chatbot a stable catalog snapshot to reason over.
const TRY_ON_PRODUCTS = TRY_ON_FRAMES.filter(
  (frame) => typeof frame.price === "number"
).map((frame) => ({
  id: frame.id,
  name: frame.name,
  price: frame.price,
  category: frame.category,
  description: frame.description,
  image: frame.previewSrc ?? frame.assetSrc,
}));

export const PRODUCT_CATALOG = TRY_ON_PRODUCTS;

const PRODUCT_MAP = Object.fromEntries(
  PRODUCT_CATALOG.map((product) => [product.id, product])
);

export function getProductById(productId) {
  return PRODUCT_MAP[productId] ?? null;
}
