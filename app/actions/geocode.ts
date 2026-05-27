'use server';

export async function geocode(query: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
      {
        headers: {
          'Accept-Language': 'en',
          'User-Agent': 'SafeRouteApp/1.0 (https://saferoute.vercel.app/)',
          'Referer': 'https://saferoute.vercel.app/'
        },
        cache: 'no-store'
      }
    );
    
    if (!res.ok) {
      console.error(`Nominatim API error: ${res.status} ${res.statusText}`);
      return null;
    }

    const data = await res.json();
    if (data?.length > 0) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    }
    return null;
  } catch (e) {
    console.error("Nominatim API exception:", e);
    return null;
  }
}
