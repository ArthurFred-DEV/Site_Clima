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

// Chave da API OpenWeatherMap (já com a sua chave)
const apiKey = "8fddd48f6ae6b2efc8df2c8f6a851add";

// Variável para controlar o intervalo do relógio
let clockInterval;

// ----- Funções -----

/**
 * Função assíncrona para buscar os dados do tempo na API.
 * Esta versão inclui mais logs no console para facilitar a depuração.
 * @param {string} city - O nome da cidade a ser pesquisada.
 */
const getWeatherData = async (city) => {
    // encodeURIComponent garante que caracteres especiais (como 'ã', 'ç', espaços)
    // sejam codificados corretamente para a URL.
    const encodedCity = encodeURIComponent(city);
    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodedCity}&units=metric&appid=${apiKey}&lang=pt_br`;

    // Log para vermos a URL exata que está sendo chamada no console do navegador
    console.log("Tentando buscar dados da URL:", apiUrl);

    try {
        const res = await fetch(apiUrl);
        
        // Log para vermos o status da resposta da API (ex: 200 para sucesso, 401/404 para erros)
        console.log("Status da resposta da API:", res.status);

        if (!res.ok) {
            // Se a resposta não for bem-sucedida, vamos ler a mensagem de erro da API
            const errorData = await res.json();
            console.error("Erro da API:", errorData.message);
            throw new Error(`Erro ${res.status}: ${errorData.message}`);
        }
        
        const data = await res.json();
        return data;
    } catch (error) {
        // Exibe a mensagem de erro genérica para o usuário
        weatherDataContainer.classList.add("hide");
        errorMessageContainer.classList.remove("hide");
        
        // Loga o erro detalhado no console para o desenvolvedor
        console.error("Falha na busca pelos dados do tempo:", error);
        return null;
    }
};

/**
 * Função para exibir os dados do tempo na tela.
 * @param {object} data - O objeto com os dados retornados pela API.
 */
const showWeatherData = (data) => {
    // Esconde a mensagem de erro e exibe o contêiner de dados
    errorMessageContainer.classList.add("hide");
    weatherDataContainer.classList.remove("hide");

    // Preenche os elementos HTML com os dados da API
    cityNameElement.innerText = data.name;
    countryFlagElement.innerText = data.sys.country;
    temperatureElement.innerText = parseInt(data.main.temp);
    weatherDescriptionElement.innerText = data.weather[0].description;
    weatherIconElement.setAttribute("src", `http://openweathermap.org/img/wn/${data.weather[0].icon}.png`);
    humidityElement.innerText = data.main.humidity;
    windSpeedElement.innerText = data.wind.speed;

    // Inicia e atualiza o relógio local
    const timezoneOffset = data.timezone; // Deslocamento em segundos a partir do UTC
    updateClock(timezoneOffset);
    
    // Limpa qualquer relógio anterior e inicia um novo para a cidade pesquisada
    if (clockInterval) clearInterval(clockInterval);
    clockInterval = setInterval(() => updateClock(timezoneOffset), 1000);
};


/**
 * Função para calcular e exibir a hora local da cidade.
 * @param {number} timezoneOffset - Deslocamento do fuso horário em segundos do UTC.
 */
const updateClock = (timezoneOffset) => {
    const now = new Date();
    // Calcula o timestamp UTC (em milissegundos)
    const utcTimestamp = now.getTime() + (now.getTimezoneOffset() * 60000);
    // Calcula o timestamp local da cidade pesquisada
    const localTimestamp = utcTimestamp + (timezoneOffset * 1000);
    
    const localDate = new Date(localTimestamp);

    // Formata a hora para HH:MM:SS
    const hours = String(localDate.getHours()).padStart(2, '0');
    const minutes = String(localDate.getMinutes()).padStart(2, '0');
    const seconds = String(localDate.getSeconds()).padStart(2, '0');

    localTimeElement.innerText = `${hours}:${minutes}:${seconds}`;
};


// ----- Eventos -----

// Evento de clique no botão de pesquisar
searchBtn.addEventListener("click", async (e) => {
    e.preventDefault(); // Evita que o formulário seja enviado
    const city = cityInput.value;
    if (city) {
        const data = await getWeatherData(city);
        if (data) {
            showWeatherData(data);
        }
    }
});

// Evento de pressionar a tecla "Enter" no campo de texto
cityInput.addEventListener("keyup", (e) => {
    if (e.code === "Enter") {
        const city = e.target.value;
        if (city) {
            searchBtn.click(); // Simula um clique no botão de pesquisa
        }
    }
});