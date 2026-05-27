'use server';

export async function fetchOverpassData(overpassQuery: string) {
  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json',
        'User-Agent': 'SafeRouteApp/1.0 (https://saferoute.vercel.app/)',
        'Referer': 'https://saferoute.vercel.app/'
      },
      body: `data=${encodeURIComponent(overpassQuery)}`,
      cache: 'no-store'
    });
    
    if (!res.ok) {
      console.error(`Overpass API error: ${res.status} ${res.statusText}`);
      return null;
    }

    const text = await res.text();
    if (!text.trim().startsWith('{')) {
      console.warn("Overpass API returned non-JSON response:", text.substring(0, 200));
      return null;
    }

    return JSON.parse(text);
  } catch (e) {
    console.error("Overpass API exception:", e);
    return null;
  }
}
