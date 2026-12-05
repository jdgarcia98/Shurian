import { NextRequest, NextResponse } from "next/server";
import { getProductById } from "@/services/products";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Producto no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("API /api/products/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Error al obtener el producto" },
      { status: 500 }
    );
  }
}
