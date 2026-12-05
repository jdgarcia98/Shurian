import Link from "next/link";
import { PackageOpen, ArrowLeft } from "lucide-react";

export default function ProductNotFound() {
  return (
    <div className="pt-52 sm:pt-56 md:pt-36 pb-20 bg-white min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center bg-zinc-50 border border-zinc-200 rounded-3xl p-8 sm:p-10">
        <div className="w-16 h-16 rounded-2xl bg-zinc-200 text-zinc-600 flex items-center justify-center mx-auto mb-5">
          <PackageOpen className="w-8 h-8 opacity-80" />
        </div>
        <h1 className="font-headline font-black text-2xl text-zinc-950 mb-2">
          Producto no encontrado
        </h1>
        <p className="font-body text-sm text-zinc-600 mb-6 leading-relaxed">
          El enlace puede haber expirado o este producto ya no se encuentra disponible en el catálogo.
        </p>
        <Link
          href="/catalogo"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-zinc-950 hover:bg-orange-500 text-white font-headline font-bold text-sm transition-all shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Explorar catálogo</span>
        </Link>
      </div>
    </div>
  );
}
