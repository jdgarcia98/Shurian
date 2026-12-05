import { Product } from "@/types";
import { INITIAL_PRODUCTS } from "@/data/products";
import { fetchElitProductById, fetchElitProducts } from "@/services/elit";
import { fetchTiendanubeProductById, fetchTiendanubeProducts } from "@/services/tiendanube";

/**
 * Resolves a single product by its ID across local curated products,
 * Tiendanube, and Elit.
 */
export async function getProductById(rawId: string): Promise<Product | null> {
  if (!rawId) return null;

  let id = rawId;
  try {
    id = decodeURIComponent(rawId).trim();
  } catch {
    id = rawId.trim();
  }

  // 1. Local curated products
  const localProduct = INITIAL_PRODUCTS.find((p) => p.id === id);
  if (localProduct) {
    return localProduct;
  }

  // 2. Tiendanube products
  if (id.startsWith("tiendanube-")) {
    return fetchTiendanubeProductById(id);
  }

  // 3. Elit products
  if (id.startsWith("elit-")) {
    return fetchElitProductById(id);
  }

  // 4. Fallback for unprefixed IDs
  const [tnProduct, elitProduct] = await Promise.all([
    fetchTiendanubeProductById(id).catch(() => null),
    fetchElitProductById(id).catch(() => null),
  ]);

  return tnProduct || elitProduct || null;
}

/**
 * Fetches related products in the same category, excluding the current product.
 */
export async function getRelatedProducts(
  product: Product,
  limit = 4
): Promise<Product[]> {
  const candidates: Product[] = [];

  const [tnProducts, elitRes] = await Promise.all([
    fetchTiendanubeProducts().catch(() => []),
    fetchElitProducts({ limit: 24 }).catch(() => ({ products: [] })),
  ]);

  candidates.push(...tnProducts, ...INITIAL_PRODUCTS, ...elitRes.products);

  const seen = new Set<string>([product.id]);
  const sameCategory: Product[] = [];
  const fallback: Product[] = [];

  for (const item of candidates) {
    if (seen.has(item.id) || !item.inStock) continue;
    seen.add(item.id);

    if (item.category === product.category) {
      sameCategory.push(item);
    } else {
      fallback.push(item);
    }
  }

  return [...sameCategory, ...fallback].slice(0, limit);
}
