import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    gemini: !!process.env.GEMINI_API_KEY,
    tavily: !!(process.env.TAVILY_API_KEY && process.env.TAVILY_API_KEY !== "YOUR_TAVILY_API_KEY")
  });
}
