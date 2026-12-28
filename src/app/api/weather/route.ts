const forecast = "https://api.open-meteo.com/v1/forecast?latitude=10.78&longitude=106.7&current=temperature_2m,weather_code";

export async function GET() {
  try {
    const response = await fetch(forecast, { cache: "no-store", signal: AbortSignal.timeout(4500) });
    if (response.ok) {
      const { current } = await response.json();
      if (Number.isFinite(current?.temperature_2m) && Number.isInteger(current?.weather_code)) {
        return Response.json(
          { temperature: current.temperature_2m, code: current.weather_code },
          { headers: { "Cache-Control": "public, max-age=900, s-maxage=900" } },
        );
      }
    }
  } catch {
    // Keep the original skyline if the forecast is unavailable.
  }
  return new Response(null, { status: 204, headers: { "Cache-Control": "public, max-age=60" } });
}
