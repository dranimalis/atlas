# ATLAS

**Find your next direction.**

ATLAS is an experimental mapping and navigation project built with plain HTML, CSS, and JavaScript. No framework, bundler, or build step.

## Run locally

Because the app uses JavaScript modules, serve the folder over HTTP rather than opening `index.html` directly.

For example, with Python already installed:

```bash
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080).

## Current MVP

- Interactive, zoomable map
- Place and address search
- Map markers and place details
- Current location (browser permission required)
- Driving and walking route calculation
- Route distance and estimated duration
- Responsive sidebar and map controls
- Map style toggle

## Technology

- HTML5, CSS, JavaScript ES modules
- [MapLibre GL JS](https://maplibre.org/)
- [OpenStreetMap](https://www.openstreetmap.org/) raster tiles and map data
- [Nominatim](https://nominatim.org/) geocoding
- [OSRM](https://project-osrm.org/) routing

## Important service notes

This MVP uses public community/demo infrastructure. Public OpenStreetMap tile servers, the public Nominatim endpoint, and the OSRM demo server are not guaranteed production services. Respect each provider's usage policy, attribution requirements, rate limits, and capacity. In particular, this app intentionally searches only after form submission; do not turn the public Nominatim endpoint into a keystroke-by-keystroke autocomplete service.

Before a public launch, ATLAS should move to a suitable hosted map tile provider or self-hosted tiles, use a geocoding provider with an appropriate service plan, and operate or contract a routing service with a clear availability policy.

## Project structure

```
atlas/
├── index.html
├── css/
│   ├── main.css
│   └── map.css
├── js/
│   ├── app.js
│   ├── map.js
│   ├── search.js
│   ├── routing.js
│   └── geolocation.js
└── README.md
```

## Roadmap

1. Navigation polish: turn-by-turn instruction list and route alternatives
2. Places: categories, nearby discovery, richer place cards
3. Saved places and recent searches
4. Map layers and GeoJSON import
5. 3D buildings, terrain, and custom data sources
6. A scalable backend and self-managed geospatial infrastructure

## License

No license has been selected yet. Map data and third-party services remain subject to their own licenses and terms.
