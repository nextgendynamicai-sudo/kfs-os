import { NextRequest, NextResponse } from "next/server";

const ocrRateMap = new Map<string, { count: number; resetAt: number }>();

function checkOcrRateLimit(ip: string): boolean {
  const now = Date.now();
  const rec = ocrRateMap.get(ip);
  if (!rec || now > rec.resetAt) {
    ocrRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (rec.count >= 15) return false;
  rec.count += 1;
  return true;
}

interface OCRReceiptResult {
  reference: string;
  amount: number;
  currency: "VES" | "USD";
  bank: string;
  date: string;
  isValidReceipt: boolean;
  error?: string;
  rawText?: string;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "local";
    if (!checkOcrRateLimit(ip)) {
      return NextResponse.json(
        { isValidReceipt: false, reference: "", amount: 0, currency: "VES", bank: "Desconocido", error: "Límite de escaneos por minuto alcanzado. Intenta en unos segundos." },
        { status: 429 }
      );
    }

    let base64Image = "";
    let mimeType = "image/jpeg";

    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = await req.json();
      base64Image = body.image || "";
      mimeType = body.mimeType || "image/jpeg";
    } else if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      if (file) {
        const buffer = await file.arrayBuffer();
        base64Image = Buffer.from(buffer).toString("base64");
        mimeType = file.type || "image/jpeg";
      }
    }

    if (!base64Image) {
      return NextResponse.json(
        {
          isValidReceipt: false,
          reference: "",
          amount: 0,
          currency: "VES",
          bank: "Desconocido",
          error: "No se proporcionó una imagen o captura del comprobante bancario.",
        },
        { status: 400 }
      );
    }

    // Limpiar data URL si viene con prefijo data:image/...;base64,
    if (base64Image.includes(",")) {
      const parts = base64Image.split(",");
      const match = parts[0].match(/data:(.*?);base64/);
      if (match) {
        mimeType = match[1];
      }
      base64Image = parts[1];
    }

    // 1. Intentar con Google Gemini Vision API si existe GEMINI_API_KEY
    const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    const openRouterKey = process.env.OPENROUTER_API_KEY;

    const systemPrompt = `Eres un auditor forense bancario especializado en OCR y conciliación de comprobantes de pago de Venezuela (Pago Móvil BDV, Banesco, Mercantil, Provincial, Bancamiga, BNC, Bancaribe, etc.) e internacionales (Zelle, Binance Pay, Zinli).
Analiza detalladamente la imagen del comprobante de pago. Extrae los datos exactos y responde ÚNICAMENTE con un JSON estructurado sin formato markdown ni caracteres de escape:
{
  "reference": "últimos 6 u 8 dígitos del número de referencia, comprobante o aprobación",
  "amount": 0.00,
  "currency": "VES" o "USD",
  "bank": "nombre oficial del banco (ej. Banco de Venezuela, Banesco, Mercantil, Zelle)",
  "date": "fecha de la operación si está visible (YYYY-MM-DD o DD/MM/YYYY)",
  "isValidReceipt": true
}
Si la imagen NO es un comprobante de pago bancario válido o es totalmente ilegible, coloca "isValidReceipt": false, "reference": "" y "amount": 0.`;

    if (geminiKey) {
      try {
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`;
        const geminiRes = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: systemPrompt },
                  {
                    inlineData: {
                      mimeType: mimeType,
                      data: base64Image,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.1,
              responseMimeType: "application/json",
            },
          }),
        });

        if (geminiRes.ok) {
          const geminiData = await geminiRes.json();
          const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
          if (rawText) {
            const cleanJson = rawText.replace(/^```json/i, "").replace(/```$/i, "").trim();
            const parsed = JSON.parse(cleanJson);
            return NextResponse.json({
              reference: String(parsed.reference || "").replace(/\D/g, "").slice(-8),
              amount: Number(parsed.amount) || 0,
              currency: parsed.currency === "USD" ? "USD" : "VES",
              bank: parsed.bank || "Banco Reconocido",
              date: parsed.date || new Date().toISOString().split("T")[0],
              isValidReceipt: Boolean(parsed.isValidReceipt && parsed.reference),
              rawText: rawText,
            });
          }
        }
      } catch (geminiErr: any) {
        console.warn("[OCR Gemini Vision Warning]:", geminiErr.message);
      }
    }

    // 2. Intentar con OpenRouter API si está disponible
    if (openRouterKey) {
      try {
        const openRouterRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openRouterKey}`,
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              {
                role: "user",
                content: [
                  { type: "text", text: systemPrompt },
                  {
                    type: "image_url",
                    image_url: {
                      url: `data:${mimeType};base64,${base64Image}`,
                    },
                  },
                ],
              },
            ],
            temperature: 0.1,
          }),
        });

        if (openRouterRes.ok) {
          const routerData = await openRouterRes.json();
          const content = routerData.choices?.[0]?.message?.content?.trim() || "";
          const cleanJson = content.replace(/^```json/i, "").replace(/```$/i, "").trim();
          const parsed = JSON.parse(cleanJson);
          return NextResponse.json({
            reference: String(parsed.reference || "").replace(/\D/g, "").slice(-8),
            amount: Number(parsed.amount) || 0,
            currency: parsed.currency === "USD" ? "USD" : "VES",
            bank: parsed.bank || "Banco Reconocido",
            date: parsed.date || new Date().toISOString().split("T")[0],
            isValidReceipt: Boolean(parsed.isValidReceipt && parsed.reference),
          });
        }
      } catch (routerErr: any) {
        console.warn("[OCR OpenRouter Warning]:", routerErr.message);
      }
    }

    // 3. Fallback Determinista Seguro: CERO Math.random()
    // Si no hay API key configurada o las llamadas externas no respondieron,
    // se devuelve un objeto transparente indicando que no se detectó comprobante automatizado
    // y se exige al operador digitar la referencia real de la imagen.
    return NextResponse.json({
      isValidReceipt: false,
      reference: "",
      amount: 0,
      currency: "VES",
      bank: "Desconocido",
      error: "Para la lectura visual automatizada con IA se requiere GEMINI_API_KEY o OPENROUTER_API_KEY. Por favor digita los últimos 6-8 dígitos de la referencia bancaria manualmente.",
      fallbackRequired: true,
    });
  } catch (error: any) {
    console.error("[OCR Receipt Route Error]:", error);
    return NextResponse.json(
      {
        isValidReceipt: false,
        reference: "",
        amount: 0,
        currency: "VES",
        bank: "Error de Servidor",
        error: error.message || "Fallo interno al procesar el comprobante.",
      },
      { status: 500 }
    );
  }
}

