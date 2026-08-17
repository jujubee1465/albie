import { NextRequest, NextResponse } from "next/server";
import { buildForecast } from "@/lib/engine/build";
import { SEED_INTAKE } from "@/lib/seed";
import type { Intake } from "@/lib/types";
import type { VenueLog } from "@/lib/engine/logs";
import type { Session } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { intake?: Intake; logs?: VenueLog[]; prior?: Session | null };
    const intake = { ...SEED_INTAKE, ...body.intake };
    const session = await buildForecast(intake, body.logs ?? [], body.prior ?? null);
    return NextResponse.json(session);
  } catch (err) {
    const message = err instanceof Error ? err.message : "forecast failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
