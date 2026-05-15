const query = `[out:json][timeout:10];
       (
         node["amenity"="hospital"](around:15000, 16.8524, 74.5815);
         node["amenity"="clinic"](around:15000, 16.8524, 74.5815);
         way["amenity"="hospital"](around:15000, 16.8524, 74.5815);
         way["amenity"="clinic"](around:15000, 16.8524, 74.5815);
         relation["amenity"="hospital"](around:15000, 16.8524, 74.5815);
         relation["amenity"="clinic"](around:15000, 16.8524, 74.5815);
       );
       out center;`;

fetch('https://overpass-api.de/api/interpreter', {
  method: 'POST',
  body: 'data=' + encodeURIComponent(query),
  headers: { 
    'Content-Type': 'application/x-www-form-urlencoded',
    'Accept': '*/*',
    'User-Agent': 'SafeRouteApp/1.0'
  }
})
.then(r => r.text())
.then(txt => {
  console.log("RESPONSE:", txt.substring(0, 500));
})
.catch(console.error);
