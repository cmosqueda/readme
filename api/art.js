// Public, cached proxy for the Art Gallery index served by the Google Apps
// Script web app (apps-script/Code.gs). Keeps the Apps Script URL/token out of
// the browser bundle and lets Vercel's edge cache absorb visitor traffic.
const DEFAULT_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbxNjVZCuA9rlBOTsJQJVgsmksvxszgwTAE0Qx3QbDVlmlom-3tcu_K09fxGS1ZPXI8/exec";

export default async function handler(request, response) {
  if (request.method !== "GET") return response.status(405).json({ error: "Method not allowed." });

  const endpoint = process.env.ART_GALLERY_URL || DEFAULT_ENDPOINT;
  const token = process.env.ART_GALLERY_TOKEN;
  const url = token ? `${endpoint}?token=${encodeURIComponent(token)}` : endpoint;

  try {
    const upstream = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15000) });
    if (!upstream.ok) throw new Error(`Upstream responded ${upstream.status}`);
    const data = await upstream.json();
    if (!data || data.error || !Array.isArray(data.items)) throw new Error("Unexpected gallery payload.");

    // Fresh for 5 min at the edge; serve stale for a day while revalidating.
    response.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");
    return response.status(200).json(data);
  } catch {
    response.setHeader("Cache-Control", "no-store");
    return response.status(502).json({ error: "Gallery is temporarily unavailable." });
  }
}
