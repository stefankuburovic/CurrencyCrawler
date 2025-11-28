import { CurrencyCode, ExchangeRates } from './types';

// Mock Exchange Rates (Base: USD)
export const EXCHANGE_RATES: ExchangeRates = {
  [CurrencyCode.USD]: 1.0,
  [CurrencyCode.EUR]: 0.92,
  [CurrencyCode.RSD]: 108.5,
  [CurrencyCode.GBP]: 0.79,
  [CurrencyCode.JPY]: 150.2,
  [CurrencyCode.CAD]: 1.35,
  [CurrencyCode.AUD]: 1.53,
};

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  [CurrencyCode.USD]: '$',
  [CurrencyCode.EUR]: '€',
  [CurrencyCode.RSD]: 'RSD ',
  [CurrencyCode.GBP]: '£',
  [CurrencyCode.JPY]: '¥',
  [CurrencyCode.CAD]: 'C$',
  [CurrencyCode.AUD]: 'A$',
};

// Regex to capture various formats: $100, 100USD, 100 USD, 100.50 EUR, etc.
// Group 1: Symbol-first ($100)
// Group 2: Code-last (100 USD)
export const PRICE_REGEX = /([$€£¥])\s*(\d+(?:[.,]\d{1,2})?)|(\d+(?:[.,]\d{1,2})?)\s*(USD|EUR|RSD|GBP|JPY|CAD|AUD)/gi;
