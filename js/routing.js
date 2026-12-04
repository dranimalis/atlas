export async function getRoute(start, end, profile = "driving") {
  const coordinates = `${start.longitude},${start.latitude};${end.longitude},${end.latitude}`;
  const endpoint = profile === "walking"
    ? "https://routing.openstreetmap.de/routed-foot/route/v1/driving"
    : "https://router.project-osrm.org/route/v1/driving";
  const url = `${endpoint}/${coordinates}?overview=full&geometries=geojson&steps=true`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not calculate a route right now.");
  const data = await response.json();
  if (data.code !== "Ok" || !data.routes?.length) throw new Error("No route found between those locations.");
  return data.routes[0];
}

export function formatDistance(meters) {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
}

export function formatDuration(seconds) {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder ? `${hours} hr ${remainder} min` : `${hours} hr`;
}

export function routeGeoJSON(route) {
  return { type: "Feature", properties: {}, geometry: route.geometry };
}