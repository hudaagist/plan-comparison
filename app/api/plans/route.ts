import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const batchId = req.nextUrl.searchParams.get("batchId");

  if (!batchId) {
    return NextResponse.json({ error: "Batch ID required" }, { status: 400 });
  }

  const auth = Buffer.from(
    `${process.env.LOCUS_USERNAME}:${process.env.LOCUS_PASSWORD}`
  ).toString("base64");

  const response = await fetch(
    `${process.env.LOCUS_BASE_URL}/batch/${batchId}/plan`,
    {
      headers: {
        Authorization: `Basic ${auth}`,
      },
    }
  );

  const data = await response.json();

  const planIds =
    data?.plans?.map((p: any) => p?.planId?.planId) || [];

  return NextResponse.json({ planIds });
}