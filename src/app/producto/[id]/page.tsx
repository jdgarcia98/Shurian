import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductById, getRelatedProducts } from "@/services/products";
import { ProductDetailView } from "@/components/ProductDetailView";
import { formatARS } from "@/utils/currency";
import { getProductPath } from "@/utils/share";

export const revalidate = 60;

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    return {
      title: "Producto no encontrado | SHURIAN Rosario",
      description: "El producto que buscás no está disponible actualmente en SHURIAN.",
    };
  }

  const priceText = formatARS(product.price);
  const shortDesc =
    product.description.length > 140
      ? `${product.description.slice(0, 137)}...`
      : product.description;
  const description = `${priceText} · ${shortDesc}`;
  const urlPath = getProductPath(product.id);

  return {
    title: `${product.name} | SHURIAN`,
    description,
    openGraph: {
      title: `${product.name} - ${priceText} | SHURIAN`,
      description,
      url: urlPath,
      type: "website",
      locale: "es_AR",
      siteName: "SHURIAN",
      images: product.image
        ? [
            {
              url: product.image,
              alt: product.name,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} - ${priceText} | SHURIAN`,
      description,
      images: product.image ? [product.image] : undefined,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(product, 4).catch(() => []);

  return <ProductDetailView product={product} relatedProducts={relatedProducts} />;
}
