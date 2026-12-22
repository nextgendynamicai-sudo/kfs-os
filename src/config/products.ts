import {
  VENEZUELAN_BARCODES_MASTER,
  MASTER_PRODUCTS_LIST,
  TOP_VENEZUELA_STARTER_KIT,
  MasterBarcodeProduct
} from "./venezuelanBarcodesMaster";

export {
  VENEZUELAN_BARCODES_MASTER,
  MASTER_PRODUCTS_LIST,
  TOP_VENEZUELA_STARTER_KIT
};
export type { MasterBarcodeProduct };

export interface StarterProductItem {
  id?: string;
  name: string;
  priceUSD: number;
  costUSD: number;
  stock: number;
  category: string;
  brand: string;
  barcode: string;
  imgUrl: string;
  description: string;
}

// Catálogo indexado por código de barras de ultra-alta velocidad (Más de 900 productos venezolanos)
export const VENEZUELAN_PRODUCTS_CATALOG: Record<
  string,
  { name: string; imgUrl: string; category: string; brand: string; priceUSD?: number; costUSD?: number }
> = Object.fromEntries(
  Object.entries(VENEZUELAN_BARCODES_MASTER).map(([code, p]) => [
    code,
    {
      name: p.name,
      imgUrl: p.imgUrl,
      category: p.category,
      brand: p.brand,
      priceUSD: p.priceUSD,
      costUSD: p.costUSD
    }
  ])
);

// Kit de inicio de inventario enriquecido (+65 productos icónicos de rotación garantizada)
export const STARTER_VENEZUELAN_PRODUCTS: StarterProductItem[] = TOP_VENEZUELA_STARTER_KIT.map((p, idx) => ({
  id: `starter_${p.barcode}_${idx}`,
  barcode: p.barcode,
  name: p.name,
  priceUSD: p.priceUSD,
  costUSD: p.costUSD,
  stock: p.stock || 30,
  category: p.category,
  brand: p.brand,
  imgUrl: p.imgUrl,
  description: p.description || `${p.name} - ${p.brand}`
}));
