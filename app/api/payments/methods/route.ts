import { NextResponse } from "next/server";
import { availableMethods } from "@/lib/payments";

export const dynamic = "force-dynamic";
export function GET() {
  return NextResponse.json(availableMethods());
}
