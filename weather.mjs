const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

function queryUrl(base, fields) {
  const url = new URL(base);
  url.search = new URLSearchParams(fields);
  return url;
}

async function getJson(url, signal, request) {
  const response = await request(url, { signal });
  if (!response.ok) {
    const message = response.status === 429
      ? "Muitas consultas. Aguarde um pouco e tente novamente."
      : "O serviço de clima está indisponível. Tente novamente em instantes.";
    throw new Error(message);
  }
  try {
    return await response.json();
  } catch {
    throw new Error("O serviço de clima retornou dados inválidos. Tente novamente.");
  }
}

export async function searchCities(name, signal, request = fetch) {
  const url = queryUrl(GEOCODING_URL, { name: name.trim(), count: 6, language: "pt" });
  const data = await getJson(url, signal, request);
  return (Array.isArray(data?.results) ? data.results : []).filter(
    (city) => typeof city?.name === "string" &&
      Number.isFinite(city.latitude) && Number.isFinite(city.longitude),
  );
}

export async function getCurrentWeather(city, signal, request = fetch) {
  const fields = [
    "temperature_2m", "apparent_temperature", "relative_humidity_2m",
    "wind_speed_10m", "weather_code", "is_day",
  ];
  const url = queryUrl(FORECAST_URL, {
    latitude: city.latitude,
    longitude: city.longitude,
    current: fields.join(","),
    temperature_unit: "celsius",
    wind_speed_unit: "kmh",
    timezone: "auto",
    forecast_days: 1,
  });
  const data = await getJson(url, signal, request);
  const current = data?.current;
  if (!current || !Number.isFinite(current.temperature_2m)) {
    throw new Error("Não há dados de temperatura disponíveis para essa cidade.");
  }
  return { ...current, timezone: data.timezone ?? city.timezone };
}

export function cityLabel(city) {
  return [...new Set([city.name, city.admin1, city.country || city.country_code].filter(Boolean))]
    .join(", ");
}

export function weatherCondition(code, isDay = 1) {
  const conditions = {
    0: ["Céu limpo", isDay === 0 ? "🌙" : "☀️"],
    1: ["Predominantemente limpo", isDay === 0 ? "🌙" : "🌤️"],
    2: ["Parcialmente nublado", "⛅"],
    3: ["Nublado", "☁️"],
  };
  if (Number.isInteger(code) && conditions[code]) return conditions[code];
  if ([45, 48].includes(code)) return ["Nevoeiro", "🌫️"];
  if ([51, 53, 55, 56, 57].includes(code)) return ["Garoa", "🌦️"];
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return ["Chuva", "🌧️"];
  if ([71, 73, 75, 77, 85, 86].includes(code)) return ["Neve", "🌨️"];
  if ([95, 96, 99].includes(code)) return ["Tempestade", "⛈️"];
  return ["Condição não informada", "·"];
}

export function formatReading(value, unit) {
  return Number.isFinite(value) ? `${number.format(value)} ${unit}` : "—";
}

export function localClock(timezone) {
  if (!timezone) return null;
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: timezone, hour: "2-digit", minute: "2-digit", second: "2-digit",
      hourCycle: "h23",
    });
  } catch (error) {
    if (error instanceof RangeError) return null;
    throw error;
  }
}
