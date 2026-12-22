import { NextRequest, NextResponse } from "next/server";
import { VENEZUELAN_BARCODES_MASTER } from "@/config/venezuelanBarcodesMaster";

// Cache en memoria para respuestas frecuentes de la API
const runtimeMemoryCache = new Map<string, any>();

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const cleanCode = (code || "").trim();

    if (!cleanCode || cleanCode.length < 3) {
      return NextResponse.json(
        { error: "Código de barras inválido o demasiado corto." },
        { status: 400 }
      );
    }

    // 1. Verificación en catálogo local maestro venezolano (+900 productos)
    if (VENEZUELAN_BARCODES_MASTER[cleanCode]) {
      const p = VENEZUELAN_BARCODES_MASTER[cleanCode];
      return NextResponse.json({
        found: true,
        source: "venezuela_master_catalog",
        product: {
          barcode: p.barcode,
          name: p.name,
          brand: p.brand,
          category: p.category,
          priceUSD: p.priceUSD,
          costUSD: p.costUSD,
          stock: p.stock || 25,
          imgUrl: p.imgUrl,
          description: p.description || `${p.name} (${p.brand})`,
        },
      });
    }

    // 2. Verificación en caché runtime en memoria
    if (runtimeMemoryCache.has(cleanCode)) {
      return NextResponse.json({
        found: true,
        source: "runtime_cache",
        product: runtimeMemoryCache.get(cleanCode),
      });
    }

    // 3. Consulta en vivo a Open Food Facts para códigos globales / nuevos
    try {
      const offUrl = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(cleanCode)}.json?fields=code,product_name,product_name_es,brands,categories,categories_tags,image_front_url,image_url`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      const res = await fetch(offUrl, {
        headers: {
          "User-Agent": "KFS-OS-Barcode-Lookup/1.0 (contact@kreatekflow.com)",
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        if (data && data.product && (data.product.product_name || data.product.product_name_es)) {
          const raw = data.product;
          const name = (raw.product_name_es || raw.product_name || "Producto Importado").trim();
          const brand = (raw.brands || "General").split(",")[0].trim();
          const imgUrl =
            raw.image_front_url ||
            raw.image_url ||
            "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60";

          let category = "Alimentos";
          const catText = (raw.categories || "" + " " + (raw.categories_tags || []).join(" ")).toLowerCase();
          if (
            catText.includes("beverage") ||
            catText.includes("bebida") ||
            catText.includes("soda") ||
            catText.includes("cerveza") ||
            catText.includes("juice") ||
            catText.includes("refresco")
          ) {
            category = "Bebidas";
          } else if (
            catText.includes("snack") ||
            catText.includes("dulce") ||
            catText.includes("chocolate") ||
            catText.includes("galleta") ||
            catText.includes("candy")
          ) {
            category = "Dulces";
          } else if (
            catText.includes("clean") ||
            catText.includes("detergent") ||
            catText.includes("limpieza") ||
            catText.includes("jabon")
          ) {
            category = "Limpieza";
          } else if (
            catText.includes("care") ||
            catText.includes("shampoo") ||
            catText.includes("dental") ||
            catText.includes("higiene")
          ) {
            category = "Cuidado Personal";
          }

          const parsedProduct = {
            barcode: cleanCode,
            name,
            brand,
            category,
            priceUSD: 1.99,
            costUSD: 1.45,
            stock: 20,
            imgUrl,
            description: `${name} de marca ${brand}.`,
          };

          runtimeMemoryCache.set(cleanCode, parsedProduct);

          return NextResponse.json({
            found: true,
            source: "open_food_facts_global",
            product: parsedProduct,
          });
        }
      }
    } catch (_) {
      // Si falla o timeout en Open Food Facts, continuamos limpiamente
    }

    // 4. Si no se encuentra en ningún catálogo
    return NextResponse.json(
      {
        found: false,
        barcode: cleanCode,
        message: "Código no registrado en el catálogo maestro.",
      },
      { status: 404 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Error procesando consulta de código de barras" },
      { status: 500 }
    );
  }
}

