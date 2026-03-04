import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const batchId = req.nextUrl.searchParams.get("batchId");
  const planId = req.nextUrl.searchParams.get("planId");

  if (!batchId || !planId) {
    return NextResponse.json({ error: "Missing params" }, { status: 400 });
  }

  const auth = Buffer.from(
    `${process.env.LOCUS_USERNAME}:${process.env.LOCUS_PASSWORD}`
  ).toString("base64");

  const response = await fetch(
    `${process.env.LOCUS_BASE_URL}/batch/${batchId}/compact-plan/${planId}`,
    {
      headers: {
        Authorization: `Basic ${auth}`,
      },
    }
  );

  const data = await response.json();
  const summary = data?.planSummary;

  const volumeUtilization =
    summary.volume.total / summary.volume.available;

  const timeUtilization =
    summary.time.used / summary.time.available;

  return NextResponse.json({
    tourCount: summary.tourCount,
    plannedCarbonEmission:
      summary.carbonEmissionMetrics?.plannedCarbonEmission,
    savedCarbonEmission:
      summary.carbonEmissionMetrics?.savedCarbonEmission,
    volumeTotal: summary.volume.total,
    volumeAvailable: summary.volume.available,
    volumeUtilization,
    timeUsed: summary.time.used,
    timeAvailable: summary.time.available,
    timeUtilization,
    totalTravelDistance: summary.totalTravelDistance,
    totalTravelDuration: summary.totalTravelDuration,
  });
}