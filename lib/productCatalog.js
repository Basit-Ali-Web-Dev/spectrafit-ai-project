import { TRY_ON_FRAMES } from "./tryOnCatalog";

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatPrice(price) {
  return moneyFormatter.format(price);
}

export const PRODUCT_GROUPS = {
  glassesGrid: [
    {
      id: "aero-frame",
      name: "Aero Frame",
      price: 129.99,
      category: "Glasses",
      image: "/glasses/1.png",
    },
    {
      id: "sunset-ray",
      name: "Sunset Ray",
      price: 149.99,
      category: "Sunglasses",
      image: "/glasses/2.png",
    },
    {
      id: "classic-oval",
      name: "Classic Oval",
      price: 99.99,
      category: "Glasses",
      image: "/glasses/3.png",
    },
    {
      id: "pilot-edge",
      name: "Pilot Edge",
      price: 179.99,
      category: "Sunglasses",
      image: "/glasses/4.png",
    },
  ],
  glassesGrid1: [
    {
      id: "luna-frame",
      name: "Luna Frame",
      price: 119.99,
      category: "Glasses",
      image: "/glasses/5.png",
    },
    {
      id: "horizon-tint",
      name: "Horizon Tint",
      price: 159.99,
      category: "Sunglasses",
      image: "/glasses/6.png",
    },
  ],
  glassesRowTwo: [
    {
      id: "golden-hour",
      name: "Golden Hour",
      price: 149.99,
      description: "Golden frame sunglasses with premium reflective lenses",
      category: "Sunglasses",
      tag: "Sunglasses",
      color: "Gold",
      image: "/golden-hour.png",
    },
    {
      id: "google-aviator",
      name: "Google Aviator",
      price: 199.99,
      description: "Modern aviator sunglasses with a tech twist",
      category: "Sunglasses",
      tag: "Sunglasses",
      color: "Gold",
      image: "/google-aviator.png",
    },
  ],
  glassesRow3: [
    {
      id: "shades-supreme",
      name: "Shades Supreme",
      price: 139.99,
      description: "Supreme shades for ultimate sun protection",
      category: "Sunglasses",
      tag: "Sunglasses",
      color: "Black",
      image: "https://i.imgur.com/3QZQZQk.png",
    },
    {
      id: "sunset-vibe",
      name: "Sunset Vibe",
      price: 129.99,
      description: "Trendy sunglasses for a vibrant lifestyle",
      category: "Sunglasses",
      tag: "Sunglasses",
      color: "Brown",
      image: "https://i.imgur.com/8sZQZQk.png",
    },
  ],
  glassesCard5: [
    {
      id: "crystal-vision",
      name: "Crystal Vision",
      price: 159.99,
      description: "Sleek crystal-clear lenses for a modern look",
      category: "Glasses",
      tag: "Glasses",
      color: "Silver",
      image: "https://i.imgur.com/7QZQZQk.png",
    },
    {
      id: "twilight-shades",
      name: "Twilight Shades",
      price: 149.99,
      description: "Perfect balance of style and sun protection",
      category: "Sunglasses",
      tag: "Sunglasses",
      color: "Blue",
      image: "https://i.imgur.com/6sZQZQk.png",
    },
  ],
  glassesRow4: [
    {
      id: "urban-explorer",
      name: "Urban Explorer",
      price: 134.99,
      description: "Perfect for city adventures and sunny days",
      category: "Sunglasses",
      tag: "Sunglasses",
      color: "Black",
      image: "https://i.imgur.com/6Xg1ZQk.png",
    },
  ],
};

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

export const PRODUCT_CATALOG = [
  ...Object.values(PRODUCT_GROUPS).flat(),
  ...TRY_ON_PRODUCTS,
];

const PRODUCT_MAP = Object.fromEntries(
  PRODUCT_CATALOG.map((product) => [product.id, product])
);

export function getProductsForGroup(groupName) {
  return PRODUCT_GROUPS[groupName] ?? [];
}

export function getProductById(productId) {
  return PRODUCT_MAP[productId] ?? null;
}
