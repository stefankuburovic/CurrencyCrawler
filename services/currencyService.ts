import { EXCHANGE_RATES, CURRENCY_SYMBOLS } from '../constants';
import { CurrencyCode, DetectedPrice, PriceDisplayFormat } from '../types';

// Helper to identify currency code from symbol or string
const identifyCurrency = (text: string): CurrencyCode => {
  const normalized = text.trim().toUpperCase();
  
  // 1. Exact Match Check (Codes)
  if (Object.values(CurrencyCode).includes(normalized as CurrencyCode)) {
    return normalized as CurrencyCode;
  }

  // 2. Map of symbols/aliases
  const symbolMap: Record<string, CurrencyCode> = {
    '$': CurrencyCode.USD,
    'US$': CurrencyCode.USD,
    'U$': CurrencyCode.USD,
    'BUCKS': CurrencyCode.USD,
    'DOLLAR': CurrencyCode.USD,
    'DOLLARS': CurrencyCode.USD,
    '€': CurrencyCode.EUR,
    'EURO': CurrencyCode.EUR,
    'EUROS': CurrencyCode.EUR,
    '£': CurrencyCode.GBP,
    'POUND': CurrencyCode.GBP,
    'POUNDS': CurrencyCode.GBP,
    'STERLING': CurrencyCode.GBP,
    '¥': CurrencyCode.JPY,
    'YEN': CurrencyCode.JPY,
    'RSD': CurrencyCode.RSD,
    'DIN': CurrencyCode.RSD,
    'DINAR': CurrencyCode.RSD,
    'DINARS': CurrencyCode.RSD,
    'C$': CurrencyCode.CAD,
    'CAD$': CurrencyCode.CAD,
    'A$': CurrencyCode.AUD,
    'AUD$': CurrencyCode.AUD,
  };

  if (symbolMap[normalized]) {
    return symbolMap[normalized];
  }

  // 3. Substring/Regex Search (Resilience for "Total: 100 EUR")
  // Check for presence of known codes
  for (const code of Object.values(CurrencyCode)) {
    // Word boundary check for codes to avoid partial matches if possible, 
    // but codes are unique enough usually.
    if (new RegExp(`\\b${code}\\b`).test(normalized)) {
      return code;
    }
  }

  // Check for presence of known symbols
  for (const [sym, code] of Object.entries(symbolMap)) {
    if (normalized.includes(sym)) return code;
  }

  // Default fallback if strictly nothing found
  return CurrencyCode.USD;
};

export const parsePrice = (priceString: string): DetectedPrice | null => {
  if (!priceString) return null;

  // 1. Identify Currency
  // Remove numbers and common punctuation used in numbers to isolate the text part
  // We keep letters and currency symbols
  const textPart = priceString.replace(/[0-9.,]/g, ' '); 
  const currency = identifyCurrency(textPart);

  // 2. Parse Number
  // Extract the numeric part (allowing for multiple separators)
  const numberMatch = priceString.match(/[0-9][0-9.,]*/);
  if (!numberMatch) return null;

  let numberStr = numberMatch[0];
  
  // Heuristic for separators to handle 1,200.50 vs 1.200,50
  const hasComma = numberStr.includes(',');
  const hasDot = numberStr.includes('.');

  if (hasComma && hasDot) {
    const lastDotIndex = numberStr.lastIndexOf('.');
    const lastCommaIndex = numberStr.lastIndexOf(',');
    
    if (lastCommaIndex > lastDotIndex) {
      // European format (e.g. 1.234,56): remove dots, replace comma with dot
      numberStr = numberStr.replace(/\./g, '').replace(',', '.');
    } else {
      // US format (e.g. 1,234.56): remove commas
      numberStr = numberStr.replace(/,/g, '');
    }
  } else if (hasComma) {
     // Only commas. 
     const parts = numberStr.split(',');
     if (parts.length > 2) {
        // Definitely thousands separators
        numberStr = numberStr.replace(/,/g, '');
     } else if (parts.length === 2) {
        // If EUR or RSD, treat single comma as decimal
        if ([CurrencyCode.EUR, CurrencyCode.RSD].includes(currency)) {
           numberStr = numberStr.replace(',', '.');
        } else {
           // Default to US style (remove comma)
           numberStr = numberStr.replace(/,/g, '');
        }
     }
  } else if (hasDot) {
     // Only dots. 
     const parts = numberStr.split('.');
     if (parts.length > 2) {
       // European thousands: 1.000.000 -> 1000000
       if ([CurrencyCode.EUR, CurrencyCode.RSD].includes(currency)) {
         numberStr = numberStr.replace(/\./g, '');
       }
     } else {
       // Single dot. Usually decimal.
     }
  }

  const amount = parseFloat(numberStr);
  if (isNaN(amount)) return null;

  return {
    originalString: priceString,
    amount,
    currency
  };
};

export const convertPrice = (amount: number, from: CurrencyCode, to: CurrencyCode): number => {
  if (from === to) return amount;
  
  const rateFrom = EXCHANGE_RATES[from];
  const rateTo = EXCHANGE_RATES[to];

  if (rateFrom === undefined || rateTo === undefined) {
    throw new Error(`Exchange rate missing for conversion: ${from} -> ${to}`);
  }
  
  const valueInUSD = amount / rateFrom;
  return valueInUSD * rateTo;
};

export const formatPrice = (amount: number, currency: CurrencyCode, displayFormat: PriceDisplayFormat = 'SYMBOL'): string => {
  // Robust formatting
  // JPY usually no decimals
  const decimals = currency === CurrencyCode.JPY ? 0 : 2;
  let formattedNumber = '';
  
  try {
    formattedNumber = amount.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  } catch (e) {
    formattedNumber = amount.toFixed(decimals);
  }

  if (displayFormat === 'CODE') {
    return `${currency} ${formattedNumber}`;
  }

  const symbol = CURRENCY_SYMBOLS[currency] || currency;
  return `${symbol}${formattedNumber}`;
};