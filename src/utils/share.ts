import { Product } from "@/types";
import { formatARS } from "./currency";

const DEFAULT_SITE_ORIGIN = "https://shurian.com.ar";

/**
 * Returns the relative path for a product detail page.
 */
export function getProductPath(productId: string): string {
  return `/producto/${encodeURIComponent(productId)}`;
}

/**
 * Returns the canonical default URL for a product (SSR-safe).
 */
export function getDefaultProductUrl(productId: string): string {
  return `${DEFAULT_SITE_ORIGIN}${getProductPath(productId)}`;
}

/**
 * Returns the absolute shareable URL for a product using current origin when in browser.
 */
export function getProductUrl(productId: string): string {
  const path = getProductPath(productId);
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}${path}`;
  }
  return `${DEFAULT_SITE_ORIGIN}${path}`;
}

/**
 * Copies text to clipboard using Clipboard API with a DOM fallback.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document === "undefined") return false;

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export type ShareResult = "shared" | "copied" | "cancelled" | "failed";

/**
 * Shares a product link via Web Share API on mobile devices,
 * or copies the direct URL to clipboard on desktop / as fallback.
 */
export async function shareProductLink(
  product: Pick<Product, "id" | "name" | "price">,
  options: { preferCopy?: boolean } = {}
): Promise<ShareResult> {
  const url = getProductUrl(product.id);
  const shareText = `${product.name} - ${formatARS(product.price)} en SHURIAN`;

  const isMobile =
    typeof navigator !== "undefined" &&
    /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  if (
    !options.preferCopy &&
    isMobile &&
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function"
  ) {
    try {
      await navigator.share({
        title: `${product.name} | SHURIAN`,
        text: shareText,
        url,
      });
      return "shared";
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return "cancelled";
      }
      // Fall back to copying link
    }
  }

  const copied = await copyToClipboard(url);
  return copied ? "copied" : "failed";
}

/**
 * Builds a WhatsApp share link (to any contact/group) with the product name, price, and direct URL.
 */
export function generateShareProductWhatsAppUrl(
  product: Pick<Product, "id" | "name" | "price">,
  productUrl?: string
): string {
  const url = productUrl || getProductUrl(product.id);
  const message = `Mirá este producto en SHURIAN:\n*${product.name}* (${formatARS(
    product.price
  )})\n${url}`;

  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
