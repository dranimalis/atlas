import { createMap, addPlaceMarker, addUserMarker, setMapStyle, escapeHTML } from "./map.js";
import { searchPlaces, formatPlace } from "./search.js";
import { getRoute, formatDistance, formatDuration, routeGeoJSON } from "./routing.js";
import { getCurrentPosition } from "./geolocation.js";

const $ = selector => document.querySelector(selector);
const map = createMap();
const state = { profile: "driving", lightStyle: false, markers: [], userMarker: null, route: null, start: null, end: null, toastTimer: null };
const loading = $("#mapLoading");

function toast(message) {
  const element = $("#mapToast");
  element.textContent = message;
  element.classList.add("visible");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => element.classList.remove("visible"), 3200);
}

function clearMarkers() {
  state.markers.forEach(marker => marker.remove());
  state.markers = [];
}

function selectPlace(place, { fly = true, marker = true } = {}) {
  if (marker) {
    clearMarkers();
    state.markers.push(addPlaceMarker(map, place));
  }
  if (fly) map.flyTo({ center: [place.lon, place.lat], zoom: 15, speed: 1.25 });
  $("#mapContext").textContent = place.name;
}

function renderResults(results) {
  const container = $("#searchResults");
  container.replaceChildren();
  results.forEach(result => {
    const place = formatPlace(result);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "result-item";
    button.innerHTML = `<span class="result-pin">⌖</span><span class="result-copy"><strong>${escapeHTML(place.name)}</strong><small>${escapeHTML(place.shortAddress || place.address)}</small></span>`;
    button.addEventListener("click", () => {
      selectPlace(place);
      $("#searchInput").value = place.name;
      $("#searchStatus").textContent = "Location selected";
      $("#searchResults").replaceChildren();
      $("#routeTo").value = place.name;
      state.end = { latitude: place.lat, longitude: place.lon };
    });
    container.append(button);
  });
}

$("#searchForm").addEventListener("submit", async event => {
  event.preventDefault();
  const query = $("#searchInput").value.trim();
  if (!query) return;
  $("#searchStatus").textContent = "Searching the map…";
  $("#searchResults").replaceChildren();
  try {
    const results = await searchPlaces(query);
    if (!results.length) {
      $("#searchStatus").textContent = "No places found. Try another search.";
      return;
    }
    $("#searchStatus").textContent = `${results.length} places found`;
    renderResults(results);
    if (results.length === 1) selectPlace(formatPlace(results[0]));
  } catch (error) {
    $("#searchStatus").textContent = error.message;
  }
});

function addRouteLayer() {
  const source = map.getSource("atlas-route");
  if (source) source.setData(routeGeoJSON(state.route));
  else {
    map.addSource("atlas-route", { type: "geojson", data: routeGeoJSON(state.route) });
    map.addLayer({
      id: "atlas-route-casing", type: "line", source: "atlas-route",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#f4f7ee", "line-width": 9, "line-opacity": 0.9 }
    });
    map.addLayer({
      id: "atlas-route-line", type: "line", source: "atlas-route",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#355c3c", "line-width": 5.5 }
    });
  }
}

async function geocodeInput(value) {
  const results = await searchPlaces(value);
  if (!results.length) throw new Error(`Couldn't find “${value}”.`);
  const place = formatPlace(results[0]);
  return { latitude: place.lat, longitude: place.lon, name: place.name };
}

$("#routeForm").addEventListener("submit", async event => {
  event.preventDefault();
  const fromValue = $("#routeFrom").value.trim();
  const toValue = $("#routeTo").value.trim();
  if (!fromValue || !toValue) {
    toast("Enter both a starting point and a destination.");
    return;
  }
  const button = $("#routeForm .primary-button");
  button.disabled = true;
  button.innerHTML = "Calculating route…";
  try {
    const start = fromValue.toLowerCase() === "my location" && state.start
      ? state.start
      : await geocodeInput(fromValue);
    const end = await geocodeInput(toValue);
    const route = await getRoute(start, end, state.profile);
    state.start = start;
    state.end = end;
    state.route = route;
    addRouteLayer();
    const bounds = new maplibregl.LngLatBounds();
    route.geometry.coordinates.forEach(coordinate => bounds.extend(coordinate));
    map.fitBounds(bounds, { padding: { top: 90, right: 80, bottom: 70, left: window.innerWidth > 760 ? 430 : 45 }, maxZoom: 15, duration: 900 });
    $("#mapContext").textContent = `${start.name} → ${end.name}`;
    $("#routeSummary").innerHTML = `<div class="summary-card"><div class="summary-main">${formatDuration(route.duration)}</div><div class="summary-meta">${formatDistance(route.distance)} · ${state.profile === "driving" ? "Driving" : "Walking"}</div><div class="summary-note">Estimated route from the selected locations. Actual travel time may vary.</div></div>`;
  } catch (error) {
    toast(error.message);
  } finally {
    button.disabled = false;
    button.innerHTML = 'Find route <span>→</span>';
  }
});

document.querySelectorAll(".mode-button").forEach(button => {
  button.addEventListener("click", () => {
    state.profile = button.dataset.profile;
    document.querySelectorAll(".mode-button").forEach(item => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
  });
});

$("#swapRoute").addEventListener("click", () => {
  const from = $("#routeFrom").value;
  $("#routeFrom").value = $("#routeTo").value;
  $("#routeTo").value = from;
});

async function locateUser() {
  try {
    toast("Finding your location…");
    const position = await getCurrentPosition();
    if (state.userMarker) state.userMarker.remove();
    state.userMarker = addUserMarker(map, position);
    map.flyTo({ center: [position.longitude, position.latitude], zoom: 15, speed: 1.25 });
    $("#routeFrom").value = "My location";
    state.start = { latitude: position.latitude, longitude: position.longitude, name: "My location" };
    toast("Your location is on the map.");
  } catch (error) {
    toast(error.message);
  }
}

$("#locateMe").addEventListener("click", locateUser);
$("#mapLocate").addEventListener("click", locateUser);
$("#zoomIn").addEventListener("click", () => map.zoomIn());
$("#zoomOut").addEventListener("click", () => map.zoomOut());
$("#styleToggle").addEventListener("click", () => {
  state.lightStyle = !state.lightStyle;
  setMapStyle(map, state.lightStyle);
  toast(state.lightStyle ? "Soft map style" : "Standard map style");
});
$("#fullscreen").addEventListener("click", async () => {
  const stage = $(".map-stage");
  try {
    if (!document.fullscreenElement) await stage.requestFullscreen();
    else await document.exitFullscreen();
  } catch { toast("Fullscreen is not available here."); }
});
$("#clearMap").addEventListener("click", () => {
  clearMarkers();
  if (state.userMarker) state.userMarker.remove();
  state.userMarker = null;
  state.route = null;
  if (map.getLayer("atlas-route-line")) map.removeLayer("atlas-route-line");
  if (map.getLayer("atlas-route-casing")) map.removeLayer("atlas-route-casing");
  if (map.getSource("atlas-route")) map.removeSource("atlas-route");
  $("#routeSummary").replaceChildren();
  $("#searchResults").replaceChildren();
  $("#searchInput").value = "";
  $("#searchStatus").textContent = "Try a city, landmark, or address";
  $("#routeFrom").value = "";
  $("#routeTo").value = "";
  $("#mapContext").textContent = "Explore the world";
  map.flyTo({ center: [106.8272, -6.1754], zoom: 11 });
  toast("Map reset.");
});

$("#openSidebar").addEventListener("click", () => $("#sidebar").classList.add("open"));
$("#closeSidebar").addEventListener("click", () => $("#sidebar").classList.remove("open"));
map.on("mousemove", event => {
  $("#coordinates").textContent = `${event.lngLat.lat.toFixed(4)}°, ${event.lngLat.lng.toFixed(4)}°`;
});
map.on("load", () => loading.classList.add("hidden"));
map.on("style.load", () => {
  if (state.route) addRouteLayer();
});
map.on("error", event => {
  if (event.error?.message) console.warn("Map error:", event.error.message);
});
