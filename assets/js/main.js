(() => {
  "use strict";

  const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
  const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
  const STORAGE_UNIT = "horizon-unit";
  const STORAGE_LAST = "horizon-last-place";

  const els = {
    form: document.getElementById("searchForm"),
    input: document.getElementById("cityInput"),
    suggestions: document.getElementById("suggestions"),
    locateBtn: document.getElementById("locateBtn"),
    placeName: document.getElementById("placeName"),
    placeMeta: document.getElementById("placeMeta"),
    tempValue: document.getElementById("tempValue"),
    conditionIcon: document.getElementById("conditionIcon"),
    conditionText: document.getElementById("conditionText"),
    feelsLike: document.getElementById("feelsLike"),
    humidity: document.getElementById("humidity"),
    wind: document.getElementById("wind"),
    visibility: document.getElementById("visibility"),
    uvIndex: document.getElementById("uvIndex"),
    pressure: document.getElementById("pressure"),
    precip: document.getElementById("precip"),
    hourly: document.getElementById("hourly"),
    daily: document.getElementById("daily"),
    status: document.getElementById("status"),
    unitBtns: document.querySelectorAll(".unit-toggle__btn"),
  };

  const state = {
    unit: localStorage.getItem(STORAGE_UNIT) === "fahrenheit" ? "fahrenheit" : "celsius",
    place: null,
    weather: null,
    suggestTimer: null,
    activeSuggest: -1,
  };

  const WMO = {
    0: { label: "Clear sky", icon: "☀️", group: "clear" },
    1: { label: "Mainly clear", icon: "🌤️", group: "clear" },
    2: { label: "Partly cloudy", icon: "⛅", group: "cloudy" },
    3: { label: "Overcast", icon: "☁️", group: "cloudy" },
    45: { label: "Fog", icon: "🌫️", group: "fog" },
    48: { label: "Rime fog", icon: "🌫️", group: "fog" },
    51: { label: "Light drizzle", icon: "🌦️", group: "rain" },
    53: { label: "Drizzle", icon: "🌦️", group: "rain" },
    55: { label: "Heavy drizzle", icon: "🌧️", group: "rain" },
    56: { label: "Freezing drizzle", icon: "🌧️", group: "rain" },
    57: { label: "Heavy freezing drizzle", icon: "🌧️", group: "rain" },
    61: { label: "Light rain", icon: "🌧️", group: "rain" },
    63: { label: "Rain", icon: "🌧️", group: "rain" },
    65: { label: "Heavy rain", icon: "🌧️", group: "rain" },
    66: { label: "Freezing rain", icon: "🌧️", group: "rain" },
    67: { label: "Heavy freezing rain", icon: "🌧️", group: "rain" },
    71: { label: "Light snow", icon: "🌨️", group: "snow" },
    73: { label: "Snow", icon: "❄️", group: "snow" },
    75: { label: "Heavy snow", icon: "❄️", group: "snow" },
    77: { label: "Snow grains", icon: "🌨️", group: "snow" },
    80: { label: "Rain showers", icon: "🌦️", group: "rain" },
    81: { label: "Rain showers", icon: "🌧️", group: "rain" },
    82: { label: "Violent rain showers", icon: "🌧️", group: "rain" },
    85: { label: "Snow showers", icon: "🌨️", group: "snow" },
    86: { label: "Heavy snow showers", icon: "❄️", group: "snow" },
    95: { label: "Thunderstorm", icon: "⛈️", group: "storm" },
    96: { label: "Thunderstorm with hail", icon: "⛈️", group: "storm" },
    99: { label: "Thunderstorm with heavy hail", icon: "⛈️", group: "storm" },
  };

  function weatherInfo(code) {
    return WMO[code] || { label: "Unknown", icon: "🌡️", group: "cloudy" };
  }

  function nightIcon(info, isDay) {
    if (isDay) return info.icon;
    if (info.group === "clear") return "🌙";
    if (info.group === "cloudy" && info.icon === "⛅") return "☁️";
    return info.icon;
  }

  function toF(c) {
    return (c * 9) / 5 + 32;
  }

  function formatTemp(celsius, withUnit = true) {
    if (celsius == null || Number.isNaN(celsius)) return "—";
    const value = state.unit === "fahrenheit" ? toF(celsius) : celsius;
    const rounded = Math.round(value);
    return withUnit ? `${rounded}°` : `${rounded}`;
  }

  function formatWind(kmh) {
    if (kmh == null) return "—";
    if (state.unit === "fahrenheit") {
      return `${Math.round(kmh * 0.621371)} mph`;
    }
    return `${Math.round(kmh)} km/h`;
  }

  function formatVisibility(meters) {
    if (meters == null) return "—";
    if (state.unit === "fahrenheit") {
      const miles = meters / 1609.34;
      return miles >= 10 ? `${Math.round(miles)} mi` : `${miles.toFixed(1)} mi`;
    }
    const km = meters / 1000;
    return km >= 10 ? `${Math.round(km)} km` : `${km.toFixed(1)} km`;
  }

  function formatPrecip(mm) {
    if (mm == null) return "—";
    if (state.unit === "fahrenheit") {
      return `${(mm / 25.4).toFixed(mm >= 2.5 ? 1 : 2)} in`;
    }
    return `${mm.toFixed(mm >= 1 ? 1 : 2)} mm`;
  }

  function setStatus(message, isError = false) {
    els.status.textContent = message || "";
    els.status.style.color = isError ? "#8b1e1e" : "";
  }

  function setUnitUI() {
    els.unitBtns.forEach((btn) => {
      const active = btn.dataset.unit === state.unit;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function applyTheme(code, isDay) {
    const info = weatherInfo(code);
    const period = isDay ? "day" : "night";
    const theme = `${info.group}-${period}`;
    document.body.dataset.theme = theme;
    document.body.classList.toggle("is-precip", ["rain", "storm", "snow"].includes(info.group));
  }

  function formatClock(iso, timeZone, opts) {
    return new Intl.DateTimeFormat(undefined, { timeZone, ...opts }).format(new Date(iso));
  }

  function weekdayLabel(iso, timeZone, index) {
    if (index === 0) return "Today";
    return formatClock(iso, timeZone, { weekday: "short" });
  }

  async function geocode(query) {
    const url = new URL(GEOCODE_URL);
    url.searchParams.set("name", query);
    url.searchParams.set("count", "6");
    url.searchParams.set("language", "en");
    url.searchParams.set("format", "json");
    const res = await fetch(url);
    if (!res.ok) throw new Error("City search failed");
    const data = await res.json();
    return data.results || [];
  }

  async function reverseGeocode(lat, lon) {
    try {
      const url = new URL("https://api.bigdatacloud.net/data/reverse-geocode-client");
      url.searchParams.set("latitude", lat);
      url.searchParams.set("longitude", lon);
      url.searchParams.set("localityLanguage", "en");
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const name =
          data.city ||
          data.locality ||
          data.principalSubdivision ||
          "Current location";
        return {
          name,
          latitude: lat,
          longitude: lon,
          admin1: data.principalSubdivision || "",
          country: data.countryName || "",
          country_code: data.countryCode || "",
        };
      }
    } catch {
      /* fall through */
    }

    return {
      name: "Current location",
      latitude: lat,
      longitude: lon,
      country: "",
      admin1: "",
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
  }

  async function fetchWeather(place) {
    const url = new URL(FORECAST_URL);
    url.searchParams.set("latitude", place.latitude);
    url.searchParams.set("longitude", place.longitude);
    url.searchParams.set("timezone", "auto");
    url.searchParams.set(
      "current",
      [
        "temperature_2m",
        "relative_humidity_2m",
        "apparent_temperature",
        "is_day",
        "precipitation",
        "weather_code",
        "cloud_cover",
        "pressure_msl",
        "wind_speed_10m",
        "wind_direction_10m",
        "visibility",
      ].join(",")
    );
    url.searchParams.set(
      "hourly",
      ["temperature_2m", "precipitation_probability", "weather_code", "is_day"].join(",")
    );
    url.searchParams.set(
      "daily",
      [
        "weather_code",
        "temperature_2m_max",
        "temperature_2m_min",
        "precipitation_probability_max",
        "sunrise",
        "sunset",
        "uv_index_max",
      ].join(",")
    );
    url.searchParams.set("forecast_days", "7");

    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather request failed");
    return res.json();
  }

  function placeLabel(place) {
    const parts = [place.name, place.admin1, place.country_code || place.country]
      .filter(Boolean)
      .filter((v, i, arr) => arr.indexOf(v) === i);
    return {
      title: place.name || "Unknown place",
      subtitle: parts.slice(1).join(" · "),
    };
  }

  function renderSuggestions(results) {
    if (!results.length) {
      els.suggestions.innerHTML = `<li><button type="button" disabled>No cities found</button></li>`;
      els.suggestions.hidden = false;
      els.input.setAttribute("aria-expanded", "true");
      return;
    }

    els.suggestions.innerHTML = results
      .map((place, index) => {
        const label = placeLabel(place);
        return `<li role="option" id="suggest-${index}">
          <button type="button" data-index="${index}">
            <strong>${escapeHtml(label.title)}</strong>
            <div class="muted">${escapeHtml(label.subtitle || "—")}</div>
          </button>
        </li>`;
      })
      .join("");

    els.suggestions.hidden = false;
    els.input.setAttribute("aria-expanded", "true");
    state.activeSuggest = -1;
    state.suggestResults = results;

    els.suggestions.querySelectorAll("button[data-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const place = results[Number(btn.dataset.index)];
        hideSuggestions();
        els.input.value = placeLabel(place).title;
        loadPlace(place);
      });
    });
  }

  function hideSuggestions() {
    els.suggestions.hidden = true;
    els.suggestions.innerHTML = "";
    els.input.setAttribute("aria-expanded", "false");
    state.activeSuggest = -1;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function renderCurrent(place, weather, uv) {
    const current = weather.current;
    const info = weatherInfo(current.weather_code);
    const labels = placeLabel(place);
    const tz = weather.timezone;

    els.placeName.textContent = labels.title;
    els.placeMeta.textContent = [
      labels.subtitle,
      formatClock(current.time, tz, {
        weekday: "long",
        hour: "numeric",
        minute: "2-digit",
      }),
    ]
      .filter(Boolean)
      .join(" · ");

    els.tempValue.textContent = formatTemp(current.temperature_2m);
    els.conditionIcon.textContent = nightIcon(info, current.is_day === 1);
    els.conditionText.textContent = info.label;
    els.feelsLike.textContent = `Feels like ${formatTemp(current.apparent_temperature)}`;
    els.humidity.textContent = `${Math.round(current.relative_humidity_2m)}%`;
    els.wind.textContent = formatWind(current.wind_speed_10m);
    els.visibility.textContent = formatVisibility(current.visibility);
    els.uvIndex.textContent = uv == null ? "—" : String(Math.round(uv));
    els.pressure.textContent = `${Math.round(current.pressure_msl)} hPa`;
    els.precip.textContent = formatPrecip(current.precipitation);

    applyTheme(current.weather_code, current.is_day === 1);
  }

  function renderHourly(weather) {
    const { time, temperature_2m, precipitation_probability, weather_code, is_day } = weather.hourly;
    const tz = weather.timezone;
    const now = new Date(weather.current.time).getTime();

    let start = time.findIndex((t) => new Date(t).getTime() >= now);
    if (start < 0) start = 0;

    const slice = [];
    for (let i = start; i < time.length && slice.length < 24; i += 1) {
      slice.push(i);
    }

    els.hourly.innerHTML = slice
      .map((i, offset) => {
        const info = weatherInfo(weather_code[i]);
        const label =
          offset === 0
            ? "Now"
            : formatClock(time[i], tz, { hour: "numeric" });
        const precip = precipitation_probability[i];
        return `<article class="hour${offset === 0 ? " is-now" : ""}">
          <span class="hour__time">${label}</span>
          <span class="hour__icon" aria-hidden="true">${nightIcon(info, is_day[i] === 1)}</span>
          <span class="hour__temp">${formatTemp(temperature_2m[i])}</span>
          <span class="hour__precip">${precip == null ? "—" : `${precip}%`}</span>
        </article>`;
      })
      .join("");
  }

  function renderDaily(weather) {
    const daily = weather.daily;
    const temps = daily.temperature_2m_max.concat(daily.temperature_2m_min);
    const minAll = Math.min(...temps);
    const maxAll = Math.max(...temps);
    const span = Math.max(maxAll - minAll, 1);

    els.daily.innerHTML = daily.time
      .map((date, i) => {
        const info = weatherInfo(daily.weather_code[i]);
        const hi = daily.temperature_2m_max[i];
        const lo = daily.temperature_2m_min[i];
        const left = ((lo - minAll) / span) * 100;
        const width = ((hi - lo) / span) * 100;
        return `<article class="day">
          <span class="day__name">${weekdayLabel(date, weather.timezone, i)}</span>
          <span class="day__icon" aria-hidden="true">${info.icon}</span>
          <div class="day__temps">
            <span class="hi">${formatTemp(hi)}</span>
            <span class="lo">${formatTemp(lo)}</span>
          </div>
          <div class="day__bar" aria-hidden="true">
            <span style="left:${left}%;width:${Math.max(width, 8)}%"></span>
          </div>
        </article>`;
      })
      .join("");
  }

  function renderAll() {
    if (!state.place || !state.weather) return;
    renderCurrent(state.place, state.weather, state.uv);
    renderHourly(state.weather);
    renderDaily(state.weather);
  }

  async function loadPlace(place) {
    document.body.classList.add("is-loading");
    setStatus("Updating forecast…");
    try {
      const weather = await fetchWeather(place);
      state.place = {
        ...place,
        timezone: weather.timezone || place.timezone,
      };
      state.weather = weather;
      state.uv = weather.daily?.uv_index_max?.[0] ?? null;
      localStorage.setItem(
        STORAGE_LAST,
        JSON.stringify({
          name: place.name,
          latitude: place.latitude,
          longitude: place.longitude,
          admin1: place.admin1 || "",
          country: place.country || "",
          country_code: place.country_code || "",
          timezone: weather.timezone,
        })
      );
      renderAll();
      setStatus("");
    } catch (err) {
      console.error(err);
      setStatus("Could not load weather. Try another city.", true);
    } finally {
      document.body.classList.remove("is-loading");
    }
  }

  async function loadByQuery(query) {
    const q = query.trim();
    if (!q) return;
    setStatus("Searching…");
    try {
      const results = await geocode(q);
      if (!results.length) {
        setStatus("No matching cities found.", true);
        return;
      }
      hideSuggestions();
      els.input.value = placeLabel(results[0]).title;
      await loadPlace(results[0]);
    } catch (err) {
      console.error(err);
      setStatus("City search failed. Check your connection.", true);
    }
  }

  async function loadByGeolocation() {
    if (!navigator.geolocation) {
      setStatus("Geolocation is not supported in this browser.", true);
      return;
    }

    setStatus("Locating you…");
    els.locateBtn.disabled = true;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          // Prefer OpenStreetMap Nominatim-compatible naming via Open-Meteo nearest city search
          // using a lightweight reverse endpoint through open-meteo forecast + label fallback.
          let place = await findNearestPlace(latitude, longitude);
          await loadPlace(place);
        } catch (err) {
          console.error(err);
          setStatus("Could not resolve your location.", true);
        } finally {
          els.locateBtn.disabled = false;
        }
      },
      (err) => {
        console.error(err);
        setStatus("Location permission denied. Search for a city instead.", true);
        els.locateBtn.disabled = false;
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 }
    );
  }

  async function findNearestPlace(lat, lon) {
    return reverseGeocode(lat, lon);
  }

  // Events
  els.form.addEventListener("submit", (e) => {
    e.preventDefault();
    hideSuggestions();
    loadByQuery(els.input.value);
  });

  els.input.addEventListener("input", () => {
    const q = els.input.value.trim();
    clearTimeout(state.suggestTimer);
    if (q.length < 2) {
      hideSuggestions();
      return;
    }
    state.suggestTimer = setTimeout(async () => {
      try {
        const results = await geocode(q);
        renderSuggestions(results);
      } catch {
        hideSuggestions();
      }
    }, 280);
  });

  els.input.addEventListener("keydown", (e) => {
    if (els.suggestions.hidden || !state.suggestResults?.length) return;
    const max = state.suggestResults.length - 1;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      state.activeSuggest = Math.min(max, state.activeSuggest + 1);
      highlightSuggestion();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      state.activeSuggest = Math.max(0, state.activeSuggest - 1);
      highlightSuggestion();
    } else if (e.key === "Enter" && state.activeSuggest >= 0) {
      e.preventDefault();
      const place = state.suggestResults[state.activeSuggest];
      hideSuggestions();
      els.input.value = placeLabel(place).title;
      loadPlace(place);
    } else if (e.key === "Escape") {
      hideSuggestions();
    }
  });

  function highlightSuggestion() {
    const items = els.suggestions.querySelectorAll("button[data-index]");
    items.forEach((btn, i) => {
      btn.style.background = i === state.activeSuggest ? "rgba(78, 160, 239, 0.14)" : "";
    });
  }

  document.addEventListener("click", (e) => {
    if (!els.form.contains(e.target)) hideSuggestions();
  });

  els.locateBtn.addEventListener("click", () => loadByGeolocation());

  els.unitBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.unit = btn.dataset.unit;
      localStorage.setItem(STORAGE_UNIT, state.unit);
      setUnitUI();
      renderAll();
    });
  });

  async function boot() {
    setUnitUI();
    document.body.classList.add("is-loading");

    const saved = localStorage.getItem(STORAGE_LAST);
    if (saved) {
      try {
        const place = JSON.parse(saved);
        if (place?.latitude && place?.longitude) {
          await loadPlace(place);
          return;
        }
      } catch {
        /* continue */
      }
    }

    // Default: try geolocation, else London
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const place = await findNearestPlace(pos.coords.latitude, pos.coords.longitude);
            await loadPlace(place);
          } catch {
            await loadByQuery("London");
          }
        },
        async () => {
          await loadByQuery("London");
        },
        { timeout: 6000, maximumAge: 600000 }
      );
    } else {
      await loadByQuery("London");
    }
  }

  boot();
})();
