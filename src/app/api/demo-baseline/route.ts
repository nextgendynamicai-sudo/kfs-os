import { NextResponse } from "next/server";
import { getS25OfflineDatabase } from "../../../config/demoCommerceDB";

export const dynamic = "force-static";

const SENSITIVE_KEYS = new Set(["password", "tempPassword", "pin", "kioskPin"]);

const sanitizePublicDemo = (val: any): any => {
  if (Array.isArray(val)) return val.map(sanitizePublicDemo);
  if (val && typeof val === "object") {
    const out: any = {};
    for (const key of Object.keys(val)) {
      if (SENSITIVE_KEYS.has(key)) continue;
      out[key] = sanitizePublicDemo(val[key]);
    }
    return out;
  }
  return val;
};

export async function GET() {
  const rawDemoDb = getS25OfflineDatabase();
  const s25Db = sanitizePublicDemo({
    ...rawDemoDb,
    kreatekCore: {
      ...(rawDemoDb.kreatekCore || {}),
      team: [],
    },
  });
  return NextResponse.json(s25Db, {
    headers: {
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400"
    }
  });
}
