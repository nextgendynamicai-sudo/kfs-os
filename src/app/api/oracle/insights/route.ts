import { NextRequest, NextResponse } from "next/server";

const oracleRateMap = new Map<string, { count: number; resetAt: number }>();

function checkOracleRateLimit(ip: string): boolean {
  const now = Date.now();
  const rec = oracleRateMap.get(ip);
  if (!rec || now > rec.resetAt) {
    oracleRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (rec.count >= 20) return false;
  rec.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "local";
    if (!checkOracleRateLimit(ip)) {
      return NextResponse.json(
        { insight: "🔮 Oráculo Axis Nitro: Límite de consultas por minuto alcanzado. Intenta nuevamente en breve." },
        { status: 429 }
      );
    }
    const body = await req.json();
    const { clientId, role = "owner", products = [], transactions = [] } = body;

    // Filtrar colecciones por el comercio activo si viene clientId
    const clientProducts = (products || []).filter((p: any) =>
      !clientId || clientId === "all" ? true : p.clientId === clientId || p.seller_id === clientId
    );

    const clientTransactions = (transactions || []).filter((t: any) =>
      !clientId || clientId === "all" ? true : t.clientId === clientId || t.sender_id === clientId || t.receiver_id === clientId
    );

    // 1. Análisis de Ruptura de Stock Real
    // Buscar productos con stock <= 5
    const lowStockCandidates = clientProducts
      .filter((p: any) => typeof p.stock === "number" && p.stock <= 5)
      .sort((a: any, b: any) => (a.stock || 0) - (b.stock || 0));

    // Contar demanda histórica de cada producto en las transacciones
    const salesVolumeMap: { [prodIdOrName: string]: { qty: number; revenueUSD: number; name: string } } = {};

    clientTransactions.forEach((tx: any) => {
      const items = tx.items || (tx.raw_data && tx.raw_data.items) || [];
      if (Array.isArray(items)) {
        items.forEach((item: any) => {
          const key = item.productId || item.id || item.name || "desconocido";
          const name = item.name || key;
          const qty = Number(item.quantity) || 1;
          const subtotal = Number(item.subtotalUSD) || Number(item.price) * qty || 0;

          if (!salesVolumeMap[key]) {
            salesVolumeMap[key] = { qty: 0, revenueUSD: 0, name: name };
          }
          salesVolumeMap[key].qty += qty;
          salesVolumeMap[key].revenueUSD += subtotal;
        });
      }
    });

    // Encontrar el producto estrella por ingresos
    let starProduct = "Catálogo General";
    let maxRevenue = 0;
    Object.values(salesVolumeMap).forEach((val) => {
      if (val.revenueUSD > maxRevenue) {
        maxRevenue = val.revenueUSD;
        starProduct = val.name;
      }
    });

    if (starProduct === "Catálogo General" && clientProducts.length > 0) {
      starProduct = clientProducts[0].name;
    }

    // Identificar el producto con mayor urgencia de reposición (menor stock y mayor demanda)
    let criticalProduct: any = null;
    let criticalMargin = 0;

    if (lowStockCandidates.length > 0) {
      criticalProduct = lowStockCandidates[0];
      const price = Number(criticalProduct.price || criticalProduct.priceUSD || 0);
      const cost = Number(criticalProduct.cost || criticalProduct.costUSD || 0);
      criticalMargin = Number((price - cost).toFixed(2));
    }

    // 2. Ticket Promedio y Volumen de Facturación Real
    const completedTxs = clientTransactions.filter(
      (tx: any) => tx.status === "COMPLETED" || tx.status === "completed" || !tx.status
    );
    const totalSalesUSD = completedTxs.reduce((sum: number, tx: any) => {
      return sum + (Number(tx.amount || tx.amountUSD || tx.amount_usd) || 0);
    }, 0);
    const txCount = completedTxs.length;
    const averageTicketUSD = txCount > 0 ? Number((totalSalesUSD / txCount).toFixed(2)) : 0;

    // Resumen cuantitativo exacto
    const metricsSummary = {
      clientProductsCount: clientProducts.length,
      txCount: txCount,
      totalSalesUSD: Number(totalSalesUSD.toFixed(2)),
      averageTicketUSD: averageTicketUSD,
      starProduct: starProduct,
      starProductRevenueUSD: Number(maxRevenue.toFixed(2)),
      criticalProductName: criticalProduct ? criticalProduct.name : null,
      criticalProductStock: criticalProduct ? criticalProduct.stock : null,
      criticalProductMarginUSD: criticalMargin,
    };

    // 3. Generación con LLM si hay API Key disponible
    const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    const openRouterKey = process.env.OPENROUTER_API_KEY;

    let aiInsight = "";

    const llmPrompt = `Eres el Oráculo AI de Axis Nitro / KFS OS. Tu función es actuar como Director Financiero y de Estrategia para un comercio venezolano.
Analiza estrictamente las siguientes métricas REALES del comercio:
${JSON.stringify(metricsSummary, null, 2)}

Genera un único dictamen ejecutivo y de acción inmediata (máximo 2 a 3 oraciones contundentes):
- Si hay producto con stock crítico (<= 5), nómbralo por su nombre exacto, indica cuántas unidades le quedan y sugiere el reabastecimiento o ajuste de margen exacto.
- Menciona el ticket promedio real ($${averageTicketUSD} USD) y el producto que mayor flujo genera (${starProduct}).
- Responde con un tono formal, de alta inteligencia financiera y con emojis sobrios. NUNCA inventes productos ni métricas que no estén en los datos.`;

    if (geminiKey) {
      try {
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`;
        const res = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey },
          body: JSON.stringify({
            contents: [{ parts: [{ text: llmPrompt }] }],
            generationConfig: { temperature: 0.2, maxOutputTokens: 250 },
          }),
        });

        if (res.ok) {
          const gemData = await res.json();
          aiInsight = gemData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
        }
      } catch (e: any) {
        console.warn("[Oracle LLM Gemini Warning]:", e.message);
      }
    }

    if (!aiInsight && openRouterKey) {
      try {
        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openRouterKey}`,
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [{ role: "user", content: llmPrompt }],
            temperature: 0.2,
          }),
        });

        if (res.ok) {
          const routerData = await res.json();
          aiInsight = routerData.choices?.[0]?.message?.content?.trim() || "";
        }
      } catch (e: any) {
        console.warn("[Oracle LLM OpenRouter Warning]:", e.message);
      }
    }

    // 4. Si no hay LLM o la llamada externa falló, generar dictamen determinista exacto
    if (!aiInsight) {
      if (criticalProduct) {
        aiInsight = `🔮 Oráculo Axis Nitro: Alerta de Stock Crítico. Tu producto '${criticalProduct.name}' tiene solo ${criticalProduct.stock} unidades en inventario con un margen de $${criticalMargin.toFixed(2)} USD por unidad. Tu producto estrella es '${starProduct}' y tu ticket promedio se ubica en $${averageTicketUSD.toFixed(2)} USD. Reabastece '${criticalProduct.name}' para proteger tu flujo de caja.`;
      } else if (txCount > 0) {
        aiInsight = `🔮 Oráculo Axis Nitro: Desempeño Operativo en Verde. Registras ${txCount} transacciones completadas con facturación acumulada de $${totalSalesUSD.toFixed(2)} USD y un ticket promedio de $${averageTicketUSD.toFixed(2)} USD. Tu motor de ventas está liderado por '${starProduct}'.`;
      } else {
        aiInsight = `🔮 Oráculo Axis Nitro: Sistema Listo. Catálogo con ${clientProducts.length} productos sincronizados. Registra las primeras ventas en caja para activar los modelos predictivos de rotación e inventario en tiempo real.`;
      }
    }

    return NextResponse.json({
      insight: aiInsight,
      metrics: metricsSummary,
      source: geminiKey || openRouterKey ? "ai_llm" : "deterministic_math",
    });
  } catch (error: any) {
    console.error("[Oracle API Route Error]:", error);
    return NextResponse.json(
      {
        insight: "🔮 Oráculo Axis Nitro: Analizando métricas de ventas y rotación de inventario en tiempo real...",
        error: error.message,
      },
      { status: 500 }
    );
  }
}

