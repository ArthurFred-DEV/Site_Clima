import assert from "node:assert/strict";
import test from "node:test";
import { cityLabel, formatReading, getCurrentWeather, localClock, searchCities, weatherCondition }
  from "../weather.mjs";

const saoPaulo = {
  name: "São Paulo", admin1: "São Paulo", country: "Brasil",
  latitude: -23.55, longitude: -46.63, timezone: "America/Sao_Paulo",
};
const json = (data) => new Response(JSON.stringify(data));

test("encodes accented searches and drops invalid coordinates", async () => {
  const signal = new AbortController().signal;
  const cities = await searchCities("  São Paulo  ", signal, (url, options) => {
    assert.equal(url.hostname, "geocoding-api.open-meteo.com");
    assert.equal(url.searchParams.get("name"), "São Paulo");
    assert.equal(url.searchParams.get("language"), "pt");
    assert.equal(options.signal, signal);
    return json({ results: [saoPaulo, { name: "Incomplete" }] });
  });
  assert.deepEqual(cities, [saoPaulo]);
  assert.equal(cityLabel(cities[0]), "São Paulo, Brasil");
  assert.deepEqual(await searchCities("no matches", signal, () => json({})), []);
});

test("requests and validates Celsius and km/h data without credentials", async () => {
  const weather = await getCurrentWeather(saoPaulo, undefined, (url) => {
    assert.equal(url.searchParams.get("temperature_unit"), "celsius");
    assert.equal(url.searchParams.get("wind_speed_unit"), "kmh");
    assert.equal(url.searchParams.get("timezone"), "auto");
    assert.equal(url.searchParams.get("latitude"), "-23.55");
    assert.ok(url.searchParams.get("current").includes("relative_humidity_2m"));
    assert.ok(!url.searchParams.has("apikey"));
    return json({ current: { temperature_2m: 0, wind_speed_10m: 12.5 } });
  });
  assert.equal(weather.timezone, "America/Sao_Paulo");
  assert.equal(formatReading(weather.temperature_2m, "°C"), "0 °C");
  assert.equal(formatReading(weather.wind_speed_10m, "km/h"), "12,5 km/h");
  assert.equal(formatReading(null, "%"), "—");
});

test("handles throttling and missing current temperature", async () => {
  await assert.rejects(
    searchCities("London", undefined, () => new Response(null, { status: 429 })),
    /Muitas consultas/,
  );
  await assert.rejects(getCurrentWeather(saoPaulo, undefined, () => json({})), /temperatura/);
});

test("shows a fallback for unknown weather codes and uses the city's time zone", () => {
  assert.deepEqual(weatherCondition(0, 0), ["Céu limpo", "🌙"]);
  assert.equal(weatherCondition(82)[0], "Chuva");
  assert.equal(weatherCondition(255)[0], "Condição não informada");
  const date = new Date("2026-06-01T01:00:00Z");
  assert.equal(localClock("America/Sao_Paulo").format(date), "22:00:00");
  assert.equal(localClock("Europe/London").format(date), "02:00:00");
  assert.equal(localClock("Missing/Timezone"), null);
});
