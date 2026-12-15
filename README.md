# Site Clima

**JavaScript · OpenWeather · HTML · CSS**

Consulte as condições atuais e a hora local de uma cidade na mesma tela. O painel reúne temperatura em °C, descrição do tempo em português, umidade, vento e código do país.

## Experimente

Pesquise **São Paulo** e pressione **Enter**. Depois, digite **Tóquio** e clique na lupa. Observe como o relógio muda de fuso e continua marcando os segundos entre as consultas.

## Executar localmente

```bash
git clone https://github.com/ArthurFred-DEV/Site_Clima.git
cd Site_Clima
```

1. Obtenha uma chave para o serviço de [condições atuais da OpenWeather](https://openweathermap.org/current).
2. Na sua cópia local de [script.js](./script.js), substitua o valor de `apiKey` pela sua chave.
3. Abra [index.html](./index.html) no navegador com acesso à internet e faça uma busca.

> A chave usada pelo JavaScript fica visível no navegador. Mantenha sua chave fora dos commits. Para uma implantação pública, faça a consulta por meio de um servidor que guarde a credencial.

## Da busca ao relógio

| Etapa | Implementação |
| --- | --- |
| Busca | `getWeatherData()` codifica o nome da cidade e consulta a API com `fetch`, unidades métricas e idioma `pt_br`. |
| Exibição | `showWeatherData()` preenche o painel com os dados recebidos. Se a consulta falhar, a interface oculta o painel e exibe um aviso. |
| Hora local | `updateClock()` aplica a diferença em relação ao UTC. A cada busca bem-sucedida, o script cancela o temporizador anterior. |

O relógio avança a cada segundo sem novas requisições. Os dados meteorológicos são atualizados quando você pesquisa novamente.

O [CSS](./style.css) adapta o fundo para telas de até 600 px. Os ícones de busca, localização, umidade e vento vêm do Font Awesome.
