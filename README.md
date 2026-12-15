# Site Clima

**JavaScript · Open-Meteo · HTML · CSS**

Consulte as condições atuais e a hora local de uma cidade na mesma tela. O painel reúne temperatura em °C, descrição do tempo em português, umidade, vento e código do país.

[Abrir o Site Clima](https://arthurfred-dev.github.io/Site_Clima/)

## Experimente

Pesquise **São Paulo** e pressione **Enter**. Depois, digite **Tóquio** e clique na lupa. Observe como o relógio muda de fuso e continua marcando os segundos entre as consultas.

## Executar localmente

```bash
git clone https://github.com/ArthurFred-DEV/Site_Clima.git
cd Site_Clima
```

Abra [index.html](./index.html) no navegador com acesso à internet. O site funciona sem cadastro, chave de API ou instalação de dependências.

## Como funciona

1. [script.js](./script.js) pesquisa o nome da cidade na [API de geocodificação](https://open-meteo.com/en/docs/geocoding-api). Para limitar a busca por país, use o código de duas letras, como em `Paris, FR`.
2. Com as coordenadas do primeiro resultado, o site consulta as [condições atuais](https://open-meteo.com/en/docs) e traduz o código meteorológico para uma descrição em português. A temperatura é arredondada e o vento é exibido em km/h.
3. O relógio usa o fuso da cidade com `Intl.DateTimeFormat`. A hora avança a cada segundo, e os dados meteorológicos são atualizados a cada pesquisa.

## Fontes

Dados de [Open-Meteo](https://open-meteo.com/) e [GeoNames](https://www.geonames.org/) sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). A versão gratuita da API tem [limites de uso e destina-se a projetos não comerciais](https://open-meteo.com/en/terms).
