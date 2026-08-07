# Horizon

A lightweight weather information app. Search any city or use your location to see current conditions, the next 24 hours, and a 7-day outlook.

## Features

- City search with live suggestions
- Geolocation with reverse place naming
- Current temperature, humidity, wind, visibility, UV, pressure, and precipitation
- Hourly and 7-day forecasts
- °C / °F toggle (persisted)
- Sky themes that adapt to weather and day/night

## Data

Weather and geocoding from [Open-Meteo](https://open-meteo.com/). Reverse geocoding from BigDataCloud.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.
