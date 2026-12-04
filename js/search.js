const SEARCH_ENDPOINT = "https://nominatim.openstreetmap.org/search";

export async function searchPlaces(query) {
  const params = new URLSearchParams({
    q: query,
    format: "jsonv2",
    addressdetails: "1",
    limit: "6"
  });
  const response = await fetch(`${SEARCH_ENDPOINT}?${params}`, {
    headers: { "Accept": "application/json" }
  });
  if (!response.ok) throw new Error("Place search is temporarily unavailable.");
  return response.json();
}

export function formatPlace(result) {
  const address = result.address || {};
  const locality = address.city || address.town || address.village || address.county || "";
  const region = address.state || address.country || "";
  return {
    name: result.name || result.namedetails?.name || result.display_name.split(",")[0],
    address: result.display_name,
    shortAddress: [locality, region].filter(Boolean).join(", "),
    lat: Number(result.lat),
    lon: Number(result.lon),
    type: result.type
  };
}