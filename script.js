import { cityLabel, formatReading, getCurrentWeather, localClock, searchCities, weatherCondition }
  from "./weather.mjs";

const element = (id) => document.getElementById(id);
const form = element("city-form");
const input = element("city-input");
const status = element("status");
const errorMessage = element("error-message");
const matches = element("matches");
const matchList = element("match-list");
const card = element("weather-data");
let currentRequest;
let clockTimer;

function hideWeather() {
  card.hidden = true;
  clearInterval(clockTimer);
}

function renderWeather(city, weather) {
  const label = cityLabel(city);
  const [description, icon] = weatherCondition(weather.weather_code, weather.is_day);
  element("city-name").textContent = label;
  element("weather-icon").textContent = icon;
  element("weather-description").textContent = description;
  element("temperature").textContent = formatReading(weather.temperature_2m, "°C");
  element("apparent").textContent = formatReading(weather.apparent_temperature, "°C");
  element("humidity").textContent = formatReading(weather.relative_humidity_2m, "%");
  element("wind-speed").textContent = formatReading(weather.wind_speed_10m, "km/h");

  const clock = localClock(weather.timezone);
  const time = element("local-time");
  time.removeAttribute("datetime");
  time.textContent = "não disponível";
  if (clock) {
    const tick = () => {
      const value = clock.format(new Date());
      time.textContent = value;
      time.dateTime = value;
    };
    tick();
    clockTimer = setInterval(tick, 1000);
  }

  card.hidden = false;
  status.textContent = `Clima em ${label} carregado.`;
}

async function runRequest(loadingText, run) {
  currentRequest?.abort();
  const controller = new AbortController();
  currentRequest = controller;
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, 12000);

  hideWeather();
  errorMessage.textContent = "";
  status.textContent = loadingText;

  try {
    await run(controller.signal);
  } catch (error) {
    if (currentRequest !== controller) return;
    status.textContent = "";
    errorMessage.textContent = timedOut
      ? "A consulta demorou demais. Tente novamente."
      : error instanceof TypeError
        ? "Não foi possível conectar. Verifique a internet e tente novamente."
        : error.message;
  } finally {
    clearTimeout(timeout);
    if (currentRequest === controller) currentRequest = undefined;
  }
}

async function loadWeather(city, signal) {
  const weather = await getCurrentWeather(city, signal);
  if (!signal.aborted) renderWeather(city, weather);
}

function showMatches(cities) {
  for (const city of cities) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = cityLabel(city);
    button.addEventListener("click", () => {
      for (const other of matchList.querySelectorAll("button")) {
        other.setAttribute("aria-pressed", String(other === button));
      }
      void runRequest("Consultando o tempo…", (signal) => loadWeather(city, signal));
    });
    button.setAttribute("aria-pressed", "false");
    item.append(button);
    matchList.append(item);
  }
  matches.hidden = false;
  status.textContent = "Há mais de uma cidade com esse nome. Escolha uma opção.";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = input.value.trim();
  if (query.length < 2) {
    currentRequest?.abort();
    currentRequest = undefined;
    hideWeather();
    matches.hidden = true;
    matchList.replaceChildren();
    status.textContent = "";
    errorMessage.textContent = "Digite pelo menos dois caracteres do nome da cidade.";
    input.focus();
    return;
  }

  matches.hidden = true;
  matchList.replaceChildren();
  void runRequest("Buscando cidades…", async (signal) => {
    const cities = await searchCities(query, signal);
    if (signal.aborted) return;
    if (!cities.length) {
      status.textContent = "";
      errorMessage.textContent = "Nenhuma cidade encontrada. Confira o nome e tente de novo.";
    } else if (cities.length === 1) {
      status.textContent = "Consultando o tempo…";
      await loadWeather(cities[0], signal);
    } else {
      showMatches(cities);
    }
  });
});
