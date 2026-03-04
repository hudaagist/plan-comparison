"use client";

import { useState } from "react";

export default function Home() {
  const [batchId, setBatchId] = useState("");
  const [planIds, setPlanIds] = useState<string[]>([]);
  const [originalPlan, setOriginalPlan] = useState("");
  const [roadBanPlan, setRoadBanPlan] = useState("");
  const [originalData, setOriginalData] = useState<any>(null);
  const [roadBanData, setRoadBanData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchPlans = async () => {
    if (!batchId) return;
    setLoading(true);

    const res = await fetch(`/api/plans?batchId=${batchId}`);
    const data = await res.json();

    setPlanIds(data.planIds || []);
    setLoading(false);
  };

  const fetchComparison = async () => {
    if (!originalPlan || !roadBanPlan) return;

    setLoading(true);

    const [origRes, roadRes] = await Promise.all([
      fetch(`/api/compact-plan?batchId=${batchId}&planId=${originalPlan}`),
      fetch(`/api/compact-plan?batchId=${batchId}&planId=${roadBanPlan}`),
    ]);

    setOriginalData(await origRes.json());
    setRoadBanData(await roadRes.json());
    setLoading(false);
  };

  /* ---------------- FORMATTERS ---------------- */

  const formatPercent = (value: number) =>
    value ? (value * 100).toFixed(2) + "%" : "-";

  const formatHours = (seconds: number) =>
    seconds ? (seconds / 3600).toFixed(2) + " hrs" : "-";

  const formatKm = (meters: number) =>
    meters ? (meters / 1000).toFixed(2) + " km" : "-";

  const formatNumber = (value: number) =>
    value ? value.toLocaleString() : "-";

  const renderValue = (key: string, value: any) => {
    if (key.includes("Utilization")) return formatPercent(value);
    if (key.toLowerCase().includes("duration")) return formatHours(value);
    if (key.toLowerCase().includes("time")) return formatHours(value);
    if (key.toLowerCase().includes("distance")) return formatKm(value);
    return formatNumber(value);
  };

  const metrics = [
    { key: "tourCount", label: "Total Tours" },
    { key: "plannedCarbonEmission", label: "Planned Carbon Emission" },
    { key: "savedCarbonEmission", label: "Saved Carbon Emission" },
    { key: "volumeTotal", label: "Total Volume Used" },
    { key: "volumeAvailable", label: "Total Volume Capacity" },
    { key: "volumeUtilization", label: "Volume Utilization (%)" },
    { key: "timeUsed", label: "Time Used" },
    { key: "timeAvailable", label: "Time Available" },
    { key: "timeUtilization", label: "Time Utilization (%)" },
    { key: "totalTravelDistance", label: "Total Travel Distance" },
    { key: "totalTravelDuration", label: "Total Travel Duration" },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center p-10">
      <div className="w-full max-w-6xl bg-white shadow-xl rounded-2xl p-8">
        <h1 className="text-3xl font-bold mb-8 text-center">
          Plan Comparison Dashboard
        </h1>

        {/* Batch Input */}
        <div className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Enter Batch ID"
            value={batchId}
            onChange={(e) => setBatchId(e.target.value)}
            className="flex-1 border rounded-lg p-3"
          />
          <button
            onClick={fetchPlans}
            className="bg-blue-600 text-white px-6 rounded-lg hover:bg-blue-700 transition"
          >
            Load Plans
          </button>
        </div>

        {/* Plan Selectors */}
        {planIds.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block mb-2 font-semibold">
                  Original Plan
                </label>
                <select
                  value={originalPlan}
                  onChange={(e) => setOriginalPlan(e.target.value)}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="">Select Plan</option>
                  {planIds.map((id) => (
                    <option key={id} value={id}>
                      {id}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block mb-2 font-semibold">
                  Road Ban Plan
                </label>
                <select
                  value={roadBanPlan}
                  onChange={(e) => setRoadBanPlan(e.target.value)}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="">Select Plan</option>
                  {planIds.map((id) => (
                    <option key={id} value={id}>
                      {id}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Compare Button */}
            <div className="text-center mb-8">
              <button
                disabled={!originalPlan || !roadBanPlan || loading}
                onClick={fetchComparison}
                className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 transition"
              >
                {loading ? "Comparing..." : "Compare Plans"}
              </button>
            </div>
          </>
        )}

        {/* Comparison Table */}
        {originalData && roadBanData && (
          <div className="overflow-x-auto">
            <table className="w-full border rounded-lg overflow-hidden">
              <thead className="bg-gray-200">
                <tr>
                  <th className="p-3 text-left">Metric</th>
                  <th className="p-3 text-center">Original</th>
                  <th className="p-3 text-center">Road Ban</th>
                </tr>
              </thead>
              <tbody>
                {metrics.map((metric) => (
                  <tr key={metric.key} className="border-t">
                    <td className="p-3 font-medium">{metric.label}</td>
                    <td className="p-3 text-center">
                      {renderValue(metric.key, originalData[metric.key])}
                    </td>
                    <td className="p-3 text-center">
                      {renderValue(metric.key, roadBanData[metric.key])}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}