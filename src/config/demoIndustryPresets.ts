import { DEMO_COMMERCE_ID, DEMO_COMMERCE_CLIENT, DEMO_COMMERCE_PRODUCTS } from "./demoCommerceDB";

export type DemoIndustryKey = "bodegon" | "restaurante" | "farmacia" | "moda";

export interface DemoIndustryPreset {
  key: DemoIndustryKey;
  shortLabel: string;
  emoji: string;
  company: string;
  bioText: string;
  products: any[];
}

const buildDemoProducts = (
  raw: Array<{
    id: string;
    barcode: string;
    name: string;
    priceUSD: number;
    costUSD: number;
    stock: number;
    category: string;
    brand: string;
    imgUrl: string;
    description: string;
  }>
) =>
  raw.map((p, idx) => ({
    ...p,
    price: p.priceUSD,
    cost: p.costUSD,
    image: p.imgUrl,
    image_url: p.imgUrl,
    clientId: DEMO_COMMERCE_ID,
    seller_id: DEMO_COMMERCE_ID,
    isFeatured: idx < 4,
    status: "active",
  }));

export const DEMO_INDUSTRY_PRESETS: Record<DemoIndustryKey, DemoIndustryPreset> = {
  bodegon: {
    key: "bodegon",
    shortLabel: "Bodegón",
    emoji: "🥫",
    company: DEMO_COMMERCE_CLIENT.company,
    bioText:
      DEMO_COMMERCE_CLIENT.storeSettings?.bioText ||
      "Víveres nacionales, importados, charcutería y bebidas con entrega inmediata en Caracas.",
    products: DEMO_COMMERCE_PRODUCTS,
  },
  restaurante: {
    key: "restaurante",
    shortLabel: "Restaurante",
    emoji: "🍔",
    company: "Burger & Grill Urbano Caracas",
    bioText:
      "Smash burgers artesanales, pepitos caraqueños, tequeños y combos calientes listos para delivery o pick-up.",
    products: buildDemoProducts([
      {
        id: "prod_demo_rest_01",
        barcode: "7599001000011",
        name: "Smash Burger Doble Cheddar + Papas",
        priceUSD: 8.5,
        costUSD: 3.6,
        stock: 45,
        category: "Hamburguesas",
        brand: "Cocina Urbana",
        imgUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60",
        description: "Doble carne 100g, queso americano fundido, tocineta crocante, salsa especial y papas rústicas.",
      },
      {
        id: "prod_demo_rest_02",
        barcode: "7599001000028",
        name: "Pizza Pepperoni Artesanal (Mediana)",
        priceUSD: 11.9,
        costUSD: 4.8,
        stock: 30,
        category: "Pizzas",
        brand: "Horno de Piedra",
        imgUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=60",
        description: "Masa madurada 48h, mozzarella fresca, salsa pomodoro y pepperoni importado.",
      },
      {
        id: "prod_demo_rest_03",
        barcode: "7599001000035",
        name: "Ración de Bastones de Queso / Tequeños (10 u.)",
        priceUSD: 5.5,
        costUSD: 2.1,
        stock: 60,
        category: "Entradas",
        brand: "Tradición Caracas",
        imgUrl: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?w=500&auto=format&fit=crop&q=60",
        description: "Dorados al momento con salsa tártara de ajo y papelón.",
      },
      {
        id: "prod_demo_rest_04",
        barcode: "7599001000042",
        name: "Alitas Crispy BBQ & Miel (12 pzas)",
        priceUSD: 9.8,
        costUSD: 4.2,
        stock: 28,
        category: "Entradas",
        brand: "Cocina Urbana",
        imgUrl: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=500&auto=format&fit=crop&q=60",
        description: "Bañadas en reducción BBQ ahumada con aderezo ranch y bastones de célery.",
      },
      {
        id: "prod_demo_rest_05",
        barcode: "7599001000059",
        name: "Pepito Mixto Lomito & Pollo (35 cm)",
        priceUSD: 9.5,
        costUSD: 4.1,
        stock: 35,
        category: "Pepitos",
        brand: "Cocina Urbana",
        imgUrl: "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=500&auto=format&fit=crop&q=60",
        description: "Pan campesino tostado, lomito, pollo grill, papas hilo, queso gouda y salsas de la casa.",
      },
      {
        id: "prod_demo_rest_06",
        barcode: "7599001000066",
        name: "Combo Familiar 4 Burgers + Refresco 1.5L",
        priceUSD: 27.9,
        costUSD: 12.5,
        stock: 18,
        category: "Combos",
        brand: "Cocina Urbana",
        imgUrl: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=500&auto=format&fit=crop&q=60",
        description: "4 Cheeseburgers clásicas, 2 raciones grandes de papas fritas y bebida familiar.",
      },
      {
        id: "prod_demo_rest_07",
        barcode: "7599001000073",
        name: "Limonada Frappé con Hierbabuena (500ml)",
        priceUSD: 2.8,
        costUSD: 0.85,
        stock: 50,
        category: "Bebidas",
        brand: "Barra Fresca",
        imgUrl: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&auto=format&fit=crop&q=60",
        description: "Preparada al instante con limón natural y toque de hierbabuena fresca.",
      },
      {
        id: "prod_demo_rest_08",
        barcode: "7599001000080",
        name: "Brownie Tibio con Helado de Vainilla",
        priceUSD: 4.9,
        costUSD: 1.8,
        stock: 24,
        category: "Postres",
        brand: "Dulce Cacao",
        imgUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&auto=format&fit=crop&q=60",
        description: "Cacao venezolano 70% horneado en casa con sirope de chocolate.",
      },
    ]),
  },
  farmacia: {
    key: "farmacia",
    shortLabel: "Farmacia",
    emoji: "💊",
    company: "Farmacia & Salud Express Chacao",
    bioText:
      "Medicamentos, vitaminas, cuidado personal y dermocosmética con despacho rápido en 30 minutos.",
    products: buildDemoProducts([
      {
        id: "prod_demo_farm_01",
        barcode: "7599002000018",
        name: "Acetaminofén 500mg (Caja x 20 Tabletas)",
        priceUSD: 2.2,
        costUSD: 1.3,
        stock: 85,
        category: "Analgésicos",
        brand: "Genven",
        imgUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60",
        description: "Alivio efectivo del dolor y la fiebre, presentación en blíster sellado.",
      },
      {
        id: "prod_demo_farm_02",
        barcode: "7599002000025",
        name: "Vitamina C 1000mg + Zinc Efervescente",
        priceUSD: 5.4,
        costUSD: 3.4,
        stock: 42,
        category: "Vitaminas",
        brand: "Plus Salud",
        imgUrl: "https://images.unsplash.com/photo-1550572017-edd951b55104?w=500&auto=format&fit=crop&q=60",
        description: "Tubo de 10 tabletas efervescentes sabor naranja para refuerzo inmunológico.",
      },
      {
        id: "prod_demo_farm_03",
        barcode: "7599002000032",
        name: "Protector Solar Facial Toque Seco FPS 50+",
        priceUSD: 14.5,
        costUSD: 9.8,
        stock: 20,
        category: "Dermocosmética",
        brand: "DermaCare",
        imgUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&auto=format&fit=crop&q=60",
        description: "Alta protección UVA/UVB libre de grasa, envase de 50ml.",
      },
      {
        id: "prod_demo_farm_04",
        barcode: "7599002000049",
        name: "Ibuprofeno 400mg Cápsulas Blandas (x10)",
        priceUSD: 2.9,
        costUSD: 1.75,
        stock: 64,
        category: "Analgésicos",
        brand: "Calox",
        imgUrl: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=500&auto=format&fit=crop&q=60",
        description: "Rápida absorción antiinflamatoria y analgésica.",
      },
      {
        id: "prod_demo_farm_05",
        barcode: "7599002000056",
        name: "Termómetro Clínico Digital Punta Flexible",
        priceUSD: 6.8,
        costUSD: 4.1,
        stock: 19,
        category: "Equipos Médicos",
        brand: "MediCheck",
        imgUrl: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=500&auto=format&fit=crop&q=60",
        description: "Lectura en 10 segundos con alarma sonora de fiebre y estuche protector.",
      },
      {
        id: "prod_demo_farm_06",
        barcode: "7599002000063",
        name: "Crema Hidratante Corporal Dermo-Reparadora",
        priceUSD: 8.9,
        costUSD: 5.6,
        stock: 27,
        category: "Cuidado Personal",
        brand: "DermaCare",
        imgUrl: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=500&auto=format&fit=crop&q=60",
        description: "Hidratación profunda 24 horas con ceramidas y ácido hialurónico (400ml).",
      },
    ]),
  },
  moda: {
    key: "moda",
    shortLabel: "Moda / IG",
    emoji: "👗",
    company: "Aura Moda & Boutique Caracas",
    bioText:
      "Colección urbana, calzado y accesorios con catálogo en vivo para ventas por Instagram, WhatsApp y tienda física.",
    products: buildDemoProducts([
      {
        id: "prod_demo_moda_01",
        barcode: "7599003000015",
        name: "Franela Oversize Algodón Pima (Negra)",
        priceUSD: 18.0,
        costUSD: 8.5,
        stock: 34,
        category: "Tops",
        brand: "Aura Studio",
        imgUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&auto=format&fit=crop&q=60",
        description: "Corte relajado unisex 240 GSM, tallas S, M y L disponibles.",
      },
      {
        id: "prod_demo_moda_02",
        barcode: "7599003000022",
        name: "Zapatillas Urbanas Minimalistas Blancas",
        priceUSD: 45.0,
        costUSD: 24.0,
        stock: 16,
        category: "Calzado",
        brand: "Aura Footwear",
        imgUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60",
        description: "Suela ultraligera antideslizante y plantilla anatómica.",
      },
      {
        id: "prod_demo_moda_03",
        barcode: "7599003000039",
        name: "Chaqueta Denim Clásica Azul Lavado",
        priceUSD: 38.0,
        costUSD: 19.5,
        stock: 12,
        category: "Chaquetas",
        brand: "Aura Studio",
        imgUrl: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&auto=format&fit=crop&q=60",
        description: "Denim 100% algodón con costuras reforzadas y botones metálicos.",
      },
      {
        id: "prod_demo_moda_04",
        barcode: "7599003000046",
        name: "Bolso Crossbody Cuero Vegano estructurado",
        priceUSD: 29.0,
        costUSD: 13.0,
        stock: 21,
        category: "Accesorios",
        brand: "Aura Bags",
        imgUrl: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&auto=format&fit=crop&q=60",
        description: "Correa ajustable, herrajes dorados y compartimento interno con cierre.",
      },
      {
        id: "prod_demo_moda_05",
        barcode: "7599003000053",
        name: "Lentes de Sol Polarizados UV400",
        priceUSD: 22.0,
        costUSD: 9.0,
        stock: 28,
        category: "Accesorios",
        brand: "Aura Eyewear",
        imgUrl: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500&auto=format&fit=crop&q=60",
        description: "Montura acetato ligero con estuche rígido y paño de microfibra.",
      },
      {
        id: "prod_demo_moda_06",
        barcode: "7599003000060",
        name: "Vestido Midi Casual Lino Natural",
        priceUSD: 34.0,
        costUSD: 16.5,
        stock: 15,
        category: "Vestidos",
        brand: "Aura Studio",
        imgUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500&auto=format&fit=crop&q=60",
        description: "Fresco, elegante y versátil para día o noche.",
      },
    ]),
  },
};
