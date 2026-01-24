import { APITemplate } from '@/types';

export const API_TEMPLATES: APITemplate[] = [
  {
    id: 'alpha-vantage-quote',
    name: 'Stock Quote',
    provider: 'Alpha Vantage',
    url: 'https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=IBM&apikey=demo',
    description: 'Real-time stock quotes',
    requiresAuth: true,
    fields: ['Global Quote.01. symbol', 'Global Quote.05. price', 'Global Quote.09. change', 'Global Quote.10. change percent'],
  },
  {
    id: 'alpha-vantage-timeseries',
    name: 'Time Series Daily',
    provider: 'Alpha Vantage',
    url: 'https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=IBM&apikey=demo',
    description: 'Daily time series data',
    requiresAuth: true,
    fields: ['Time Series (Daily)'],
  },
  {
    id: 'finnhub-quote',
    name: 'Stock Quote',
    provider: 'Finnhub',
    url: 'https://finnhub.io/api/v1/quote?symbol=AAPL&token=demo',
    description: 'Real-time quote data',
    requiresAuth: true,
    fields: ['c', 'h', 'l', 'o', 'pc', 't'],
  },
  {
    id: 'coinbase-rates',
    name: 'Exchange Rates',
    provider: 'Coinbase',
    url: 'https://api.coinbase.com/v2/exchange-rates?currency=BTC',
    description: 'Cryptocurrency exchange rates',
    requiresAuth: false,
    fields: ['data.currency', 'data.rates'],
  },
  {
    id: 'coingecko-price',
    name: 'Crypto Price',
    provider: 'CoinGecko',
    url: 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd',
    description: 'Cryptocurrency prices',
    requiresAuth: false,
    fields: ['bitcoin.usd', 'ethereum.usd'],
  },
  {
    id: 'indian-nse',
    name: 'NSE Stock Data',
    provider: 'IndianAPI',
    url: 'https://api.indianapi.in/finance/nse/stock?symbol=RELIANCE&apikey=YOUR_KEY',
    description: 'Indian NSE stock data',
    requiresAuth: true,
    fields: ['data.symbol', 'data.lastPrice', 'data.change', 'data.pChange'],
  },
];

export const getTemplatesByProvider = (provider: string): APITemplate[] => {
  return API_TEMPLATES.filter(t => t.provider === provider);
};

export const getTemplateById = (id: string): APITemplate | undefined => {
  return API_TEMPLATES.find(t => t.id === id);
};