export enum CurrencyCode {
  USD = 'USD',
  EUR = 'EUR',
  RSD = 'RSD',
  GBP = 'GBP',
  JPY = 'JPY',
  CAD = 'CAD',
  AUD = 'AUD',
}

export type PriceDisplayFormat = 'SYMBOL' | 'CODE';

export interface ExchangeRates {
  [key: string]: number; // Base is USD
}

export interface DetectedPrice {
  originalString: string;
  amount: number;
  currency: CurrencyCode;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  originalPriceString: string; // e.g., "$100.00", "50 EUR"
  image: string;
}