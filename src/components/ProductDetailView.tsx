"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Product } from "@/types";
import { useCartStore } from "@/store/useCartStore";
import { formatARS } from "@/utils/currency";
import { generateProductInquiryWhatsAppUrl } from "@/utils/whatsapp";
import {
  getDefaultProductUrl,
  getProductUrl,
  shareProductLink,
  generateShareProductWhatsAppUrl,
} from "@/utils/share";
import { ProductCard } from "./ProductCard";
import {
  ArrowLeft,
  ShoppingCart,
  Check,
  ShieldCheck,
  MessageCircle,
  Plus,
  Minus,
  Share2,
  Link2,
  MapPin,
} from "lucide-react";

interface ProductDetailViewProps {
  product: Product;
  relatedProducts?: Product[];
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  relatedProducts = [],
}) => {
  const { addItem } = useCartStore();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [shareState, setShareState] = useState<"idle" | "copied" | "shared">("idle");
  const [productUrl, setProductUrl] = useState<string>(() =>
    getDefaultProductUrl(product.id)
  );

  useEffect(() => {
    setProductUrl(getProductUrl(product.id));
  }, [product.id]);

  const handleAddToCart = () => {
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleShare = async () => {
    const result = await shareProductLink(product);
    if (result === "copied" || result === "shared") {
      setShareState(result);
      setTimeout(() => setShareState("idle"), 2400);
    }
  };

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

  return (
    <div className="pt-52 sm:pt-56 md:pt-32 pb-20 bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Back */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <nav className="flex items-center gap-2 text-xs font-mono text-zinc-500">
            <Link href="/" className="hover:text-zinc-900 transition-colors">
              Inicio
            </Link>
            <span>/</span>
            <Link href="/catalogo" className="hover:text-zinc-900 transition-colors">
              Catálogo
            </Link>
            <span>/</span>
            <span className="text-orange-600 font-semibold truncate max-w-[200px] sm:max-w-xs">
              {product.categoryLabel}
            </span>
          </nav>

          <Link
            href="/catalogo"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-950 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al catálogo</span>
          </Link>
        </div>

        {/* Main Product Card */}
        <div className="rounded-3xl bg-white border border-zinc-200 shadow-sm p-5 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
            {/* Left: Product Image */}
            <div className="lg:sticky lg:top-28">
              <div className="relative rounded-2xl overflow-hidden bg-zinc-50 border border-zinc-200 aspect-square flex items-center justify-center p-6 max-h-[520px] w-full">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-contain object-center"
                />
                <div className="absolute top-4 left-4 flex flex-col gap-1.5">
                  {product.badge && (
                    <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-200 shadow-sm">
                      {product.badge}
                    </span>
                  )}
                  {discountPercent && discountPercent >= 5 && (
                    <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm">
                      {discountPercent}% OFF
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Product Info & Actions */}
            <div className="flex flex-col">
              {/* Category & Stock */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-xs font-mono text-orange-600 font-bold uppercase tracking-wider">
                  {product.categoryLabel}
                </span>
                <span className="text-xs text-zinc-500 font-mono flex items-center gap-1.5">
                  <span>•</span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      product.inStock ? "bg-emerald-500" : "bg-zinc-400"
                    }`}
                  />
                  <span>
                    {product.inStock
                      ? "Stock disponible en Bv. Segui 1501"
                      : "Consultar disponibilidad"}
                  </span>
                </span>
              </div>

              {/* Title */}
              <h1 className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-zinc-950 mb-4 leading-tight">
                {product.name}
              </h1>

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-6 pb-5 border-b border-zinc-100">
                <span className="font-mono font-black text-3xl sm:text-4xl text-zinc-950 tracking-tight">
                  {formatARS(product.price)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-base text-zinc-400 line-through font-mono">
                    {formatARS(product.originalPrice)}
                  </span>
                )}
              </div>

              {/* Purchase & Share Box */}
              <div className="space-y-3 mb-7 p-4 sm:p-5 rounded-2xl bg-zinc-50 border border-zinc-200/80">
                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-full bg-white border border-zinc-200 p-1 shadow-sm">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2 rounded-full text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors"
                      aria-label="Disminuir cantidad"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center font-mono font-bold text-sm text-zinc-950">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-2 rounded-full text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors"
                      aria-label="Aumentar cantidad"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    disabled={!product.inStock}
                    className={`flex-1 py-3.5 px-6 rounded-full font-headline font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${
                      added
                        ? "bg-emerald-600 text-white"
                        : "bg-zinc-950 hover:bg-orange-500 text-white active:scale-95"
                    }`}
                  >
                    {added ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>¡Agregado al Carrito!</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4 text-orange-400" />
                        <span>
                          {product.inStock
                            ? `Agregar al carrito ${quantity > 1 ? `(${quantity})` : ""}`
                            : "Sin stock"}
                        </span>
                      </>
                    )}
                  </button>
                </div>

                {/* WhatsApp inquiry button */}
                <a
                  href={generateProductInquiryWhatsAppUrl(
                    product.name,
                    product.price,
                    productUrl
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Consultar disponibilidad por WhatsApp</span>
                </a>

                {/* Share Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleShare}
                    className={`w-full py-2.5 px-4 rounded-full border font-semibold text-xs flex items-center justify-center gap-2 transition-all ${
                      shareState !== "idle"
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "bg-white hover:bg-zinc-100 border-zinc-200 text-zinc-800"
                    }`}
                  >
                    {shareState !== "idle" ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>
                          {shareState === "shared" ? "¡Compartido!" : "¡Link copiado!"}
                        </span>
                      </>
                    ) : (
                      <>
                        <Link2 className="w-4 h-4 text-orange-500" />
                        <span>Copiar link del producto</span>
                      </>
                    )}
                  </button>

                  <a
                    href={generateShareProductWhatsAppUrl(product, productUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 rounded-full bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-800 font-semibold text-xs flex items-center justify-center gap-2 transition-all"
                  >
                    <Share2 className="w-4 h-4 text-emerald-600" />
                    <span>Compartir por WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Description */}
              {product.description && (
                <div className="mb-6">
                  <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-400 font-bold mb-2">
                    Descripción
                  </h2>
                  <p className="font-body text-sm sm:text-base text-zinc-600 leading-relaxed whitespace-pre-line">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Features */}
              {product.features && product.features.length > 0 && (
                <div className="mb-6 space-y-2">
                  <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-400 font-bold">
                    Destacados
                  </h2>
                  <ul className="space-y-1.5 text-sm text-zinc-700">
                    {product.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-orange-500 mt-0.5">•</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Specs */}
              {product.specs && Object.keys(product.specs).length > 0 && (
                <div className="mb-6">
                  <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-400 font-bold mb-2">
                    Especificaciones técnicas
                  </h2>
                  <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 divide-y divide-zinc-200/50 text-xs sm:text-sm">
                    {Object.entries(product.specs).map(([key, val]) => (
                      <div
                        key={key}
                        className="flex justify-between items-center py-2.5 first:pt-1 last:pb-1 gap-4"
                      >
                        <span className="text-zinc-500 shrink-0">{key}:</span>
                        <span className="text-zinc-900 font-mono font-semibold text-right break-words">
                          {val}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Warranty & Pickup Info */}
              <div className="space-y-2 pt-2 border-t border-zinc-100 text-xs sm:text-sm text-zinc-600">
                {product.warranty && (
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{product.warranty}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
                  <span>Retiro sin cargo en Bv. Segui 1501, Rosario o envíos a coordinar.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-14">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-headline font-black text-xl sm:text-2xl text-zinc-950">
                Productos relacionados
              </h2>
              <Link
                href="/catalogo"
                className="text-xs sm:text-sm font-semibold text-orange-600 hover:text-orange-700 transition-colors"
              >
                Ver todo el catálogo →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
