const OSM_STYLE = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© OpenStreetMap contributors"
    }
  },
  layers: [{ id: "osm", type: "raster", source: "osm", minzoom: 0, maxzoom: 19 }]
};

const LIGHT_STYLE = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© OpenStreetMap contributors"
    }
  },
  layers: [{ id: "osm", type: "raster", source: "osm", paint: { "raster-saturation": -0.45, "raster-contrast": -0.08, "raster-brightness-max": 0.96 }, minzoom: 0, maxzoom: 19 }]
};

export function createMap() {
  const map = new maplibregl.Map({
    container: "map",
    style: OSM_STYLE,
    center: [106.8272, -6.1754],
    zoom: 11,
    pitch: 0,
    attributionControl: false,
    maxZoom: 19
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: true, showZoom: false }), "bottom-left");
  return map;
}

export function addPlaceMarker(map, place) {
  const element = document.createElement("div");
  element.className = "atlas-marker";
  const popup = new maplibregl.Popup({ offset: 18, closeButton: false }).setHTML(
    `<div class="popup-title">${escapeHTML(place.name)}</div><div class="popup-subtitle">${escapeHTML(place.address || "Selected location")}</div>`
  );
  return new maplibregl.Marker({ element, anchor: "bottom" })
    .setLngLat([Number(place.lon), Number(place.lat)])
    .setPopup(popup)
    .addTo(map);
}

export function addUserMarker(map, coordinates) {
  const element = document.createElement("div");
  element.className = "user-marker";
  return new maplibregl.Marker({ element, anchor: "center" })
    .setLngLat([coordinates.longitude, coordinates.latitude])
    .addTo(map);
}

export function setMapStyle(map, light) {
  map.setStyle(light ? LIGHT_STYLE : OSM_STYLE);
}

export function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}