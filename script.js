// Selecionando os elementos do HTML que vamos manipular
const cityInput = document.querySelector("#city-input");
const searchBtn = document.querySelector("#search-btn");

const weatherDataContainer = document.querySelector("#weather-data");
const errorMessageContainer = document.querySelector("#error-message");

const cityNameElement = document.querySelector("#city-name");
const countryFlagElement = document.querySelector("#country-flag");
const localTimeElement = document.querySelector("#local-time");
const weatherIconElement = document.querySelector("#weather-icon");
const temperatureElement = document.querySelector("#temperature span");
const weatherDescriptionElement = document.querySelector("#weather-description");
const humidityElement = document.querySelector("#humidity");
const windSpeedElement = document.querySelector("#wind-speed");

const conditions = [
    [[0], "Céu limpo", "☀️"],
    [[1], "Predominantemente limpo", "🌤️"],
    [[2], "Parcialmente nublado", "⛅"],
    [[3], "Nublado", "☁️"],
    [[45, 48], "Nevoeiro", "🌫️"],
    [[51, 53, 55], "Garoa", "🌦️"],
    [[56, 57], "Garoa congelante", "🌧️"],
    [[61, 63, 65], "Chuva", "🌧️"],
    [[66, 67], "Chuva congelante", "🌧️"],
    [[71, 73, 75, 77], "Neve", "❄️"],
    [[80, 81, 82], "Pancadas de chuva", "🌦️"],
    [[85, 86], "Pancadas de neve", "🌨️"],
    [[95], "Trovoadas", "⛈️"],
    [[96, 99], "Trovoadas com granizo", "⛈️"]
];

let clockInterval;
let pending;

async function requestJSON(url, params, signal) {
    const response = await fetch(url + "?" + new URLSearchParams(params), { signal });
    if (!response.ok) throw new Error("Serviço indisponível");
    return response.json();
}

async function getWeatherData(city, signal) {
    const [name, country] = city.split(",").map(part => part.trim());
    const params = { name, count: 1, language: "pt" };
    if (/^[a-z]{2}$/i.test(country || "")) params.countryCode = country.toUpperCase();
    const { results } = await requestJSON("https://geocoding-api.open-meteo.com/v1/search", params, signal);
    const place = results?.[0];
    if (!place) return null;

    const { current } = await requestJSON("https://api.open-meteo.com/v1/forecast", {
        latitude: place.latitude,
        longitude: place.longitude,
        current: "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,is_day",
        wind_speed_unit: "kmh",
        temperature_unit: "celsius"
    }, signal);
    if (![current.temperature_2m, current.relative_humidity_2m, current.wind_speed_10m].every(Number.isFinite)) {
        throw new Error("Dados incompletos");
    }
    return { place, current };
}

function showWeatherData({ place, current }) {
    const clock = new Intl.DateTimeFormat("pt-BR", {
        timeZone: place.timezone, timeStyle: "medium", hourCycle: "h23"
    });
    const updateClock = () => { localTimeElement.textContent = clock.format(new Date()); };
    updateClock();
    clockInterval = setInterval(updateClock, 1000);

    const code = current.weather_code;
    const [, description, icon] = conditions.find(([codes]) => codes.includes(code))
        || [[], "Condição indisponível", "🌡️"];
    cityNameElement.textContent = place.name;
    countryFlagElement.textContent = place.country_code || place.country;
    temperatureElement.textContent = Math.round(current.temperature_2m);
    weatherIconElement.textContent = !current.is_day && code <= 1 ? "🌙" : icon;
    weatherDescriptionElement.textContent = description;
    humidityElement.textContent = current.relative_humidity_2m;
    windSpeedElement.textContent = current.wind_speed_10m.toLocaleString("pt-BR");
    weatherDataContainer.classList.remove("hide");
}

async function searchCity() {
    const city = cityInput.value.trim();
    if (!city) return;
    pending?.abort();
    const controller = new AbortController();
    pending = controller;
    const timeout = setTimeout(() => controller.abort(), 15000);
    clearInterval(clockInterval);
    weatherDataContainer.classList.add("hide");
    errorMessageContainer.classList.add("hide");
    searchBtn.setAttribute("aria-busy", "true");
    try {
        const data = await getWeatherData(city, controller.signal);
        if (pending !== controller) return;
        if (data) return showWeatherData(data);
        errorMessageContainer.textContent = "Cidade não encontrada. Verifique o nome e tente novamente.";
        errorMessageContainer.classList.remove("hide");
    } catch {
        if (pending !== controller) return;
        errorMessageContainer.textContent = "Não foi possível consultar o clima. Tente novamente em instantes.";
        errorMessageContainer.classList.remove("hide");
    } finally {
        clearTimeout(timeout);
        if (pending === controller) {
            pending = null;
            searchBtn.removeAttribute("aria-busy");
        }
    }
}

searchBtn.addEventListener("click", searchCity);
cityInput.addEventListener("keyup", event => {
    if (event.key === "Enter") searchCity();
});
