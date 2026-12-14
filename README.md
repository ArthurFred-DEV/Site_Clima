# Site Clima

A small weather dashboard for looking up a city and seeing its current temperature,
feels-like temperature, humidity, wind speed, and local time. It runs in the
browser with HTML, CSS, and JavaScript. The interface is in Brazilian Portuguese.

## Try it locally

Clone the repository and start a static server with Python 3:

```sh
git clone https://github.com/ArthurFred-DEV/Site_Clima.git
cd Site_Clima
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000), search for **São Paulo**, and pick a
result if several cities match. An internet connection is needed for live data;
there is no build step, API key, or backend. Use a server rather than opening
`index.html` as a file, because browsers restrict local JavaScript module imports.

## How it works

1. The [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
   finds up to six places matching the search. Multiple matches show the region
   and country so the user can choose the right city.
2. The [Open-Meteo Forecast API](https://open-meteo.com/en/docs) returns current
   conditions in Celsius and kilometres per hour. The app converts the provider's
   WMO weather code into a Portuguese label.
3. The browser formats a live clock in the city's time zone. Weather readings
   update when you search or choose a city, not every time the clock ticks.

`index.html` and `style.css` define the interface; `script.js` coordinates
searches and renders their states; `weather.mjs` handles API requests and
formatting. The app cancels superseded requests so a slow response cannot
replace a newer search.

## Tests

With Node.js 22 or later:

```sh
node --test
```

The tests use mocked API responses and cover accented searches, missing data,
rate limits, units, and local time. They don't require an internet connection.

Weather and location data are supplied by [Open-Meteo](https://open-meteo.com/).
The keyless API used here is for non-commercial use and is subject to
[Open-Meteo's terms and usage limits](https://open-meteo.com/en/terms).
