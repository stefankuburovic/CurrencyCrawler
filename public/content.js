// Simple content script that scans page text for prices and converts them
// using the same exchange logic as the React demo.

const CC_CURRENCY_SYMBOLS = {
  USD: '$',
  EUR: '€',
  RSD: 'RSD ',
  GBP: '£',
  JPY: '¥',
  CAD: 'C$',
  AUD: 'A$',
};

// Full list of currencies supported in the inline dropdown
const CC_ALL_CURRENCIES = [
  { code: 'AFN', name: 'Afghan Afghani' },
  { code: 'ALL', name: 'Albanian Lek' },
  { code: 'DZD', name: 'Algerian Dinar' },
  { code: 'AOA', name: 'Angolan Kwanza' },
  { code: 'ARS', name: 'Argentine Peso' },
  { code: 'AMD', name: 'Armenian Dram' },
  { code: 'AWG', name: 'Aruban Florin' },
  { code: 'AUD', name: 'Australian Dollar' },
  { code: 'AZN', name: 'Azerbaijani Manat' },
  { code: 'BSD', name: 'Bahamian Dollar' },
  { code: 'BHD', name: 'Bahraini Dinar' },
  { code: 'BBD', name: 'Bajan Dollar' },
  { code: 'BDT', name: 'Bangladeshi Taka' },
  { code: 'BYN', name: 'Belarusian Ruble' },
  { code: 'BZD', name: 'Belize Dollar' },
  { code: 'BMD', name: 'Bermuda Dollar' },
  { code: 'BTN', name: 'Bhutanese Ngultrum' },
  { code: 'BOB', name: 'Bolivian Boliviano' },
  { code: 'BAM', name: 'Bosnia-Herzegovina Convertible Marka' },
  { code: 'BWP', name: 'Botswana Pula' },
  { code: 'BRL', name: 'Brazilian Real' },
  { code: 'BND', name: 'Brunei Dollar' },
  { code: 'BGN', name: 'Bulgarian Lev' },
  { code: 'BIF', name: 'Burundian Franc' },
  { code: 'XPF', name: 'CFP Franc' },
  { code: 'KHR', name: 'Cambodian Riel' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'CVE', name: 'Cape Verdean Escudo' },
  { code: 'ANG', name: 'Caribbean Guilder' },
  { code: 'KYD', name: 'Cayman Islands Dollar' },
  { code: 'XAF', name: 'Central African CFA Franc' },
  { code: 'CLP', name: 'Chilean Peso' },
  { code: 'CLF', name: 'Chilean Unit of Account (UF)' },
  { code: 'CNY', name: 'Chinese Yuan' },
  { code: 'CNH', name: 'Chinese Yuan (offshore)' },
  { code: 'COP', name: 'Colombian Peso' },
  { code: 'KMF', name: 'Comorian Franc' },
  { code: 'CDF', name: 'Congolese Franc' },
  { code: 'CRC', name: 'Costa Rican Colón' },
  { code: 'CUP', name: 'Cuban Peso' },
  { code: 'CZK', name: 'Czech Koruna' },
  { code: 'DKK', name: 'Danish Krone' },
  { code: 'DJF', name: 'Djiboutian Franc' },
  { code: 'DOP', name: 'Dominican Peso' },
  { code: 'XCD', name: 'East Caribbean Dollar' },
  { code: 'EGP', name: 'Egyptian Pound' },
  { code: 'ETB', name: 'Ethiopian Birr' },
  { code: 'EUR', name: 'Euro' },
  { code: 'FJD', name: 'Fijian Dollar' },
  { code: 'GMD', name: 'Gambian Dalasi' },
  { code: 'GEL', name: 'Georgian Lari' },
  { code: 'GHS', name: 'Ghanaian Cedi' },
  { code: 'GTQ', name: 'Guatemalan Quetzal' },
  { code: 'GNF', name: 'Guinean Franc' },
  { code: 'GYD', name: 'Guyanese Dollar' },
  { code: 'HTG', name: 'Haitian Gourde' },
  { code: 'HNL', name: 'Honduran Lempira' },
  { code: 'HKD', name: 'Hong Kong Dollar' },
  { code: 'HUF', name: 'Hungarian Forint' },
  { code: 'ISK', name: 'Icelandic Króna' },
  { code: 'INR', name: 'Indian Rupee' },
  { code: 'IDR', name: 'Indonesian Rupiah' },
  { code: 'IRR', name: 'Iranian Rial' },
  { code: 'IQD', name: 'Iraqi Dinar' },
  { code: 'ILS', name: 'Israeli New Shekel' },
  { code: 'JMD', name: 'Jamaican Dollar' },
  { code: 'JPY', name: 'Japanese Yen' },
  { code: 'JOD', name: 'Jordanian Dinar' },
  { code: 'KZT', name: 'Kazakhstani Tenge' },
  { code: 'KES', name: 'Kenyan Shilling' },
  { code: 'KWD', name: 'Kuwaiti Dinar' },
  { code: 'KGS', name: 'Kyrgyz Som' },
  { code: 'LAK', name: 'Laotian Kip' },
  { code: 'LBP', name: 'Lebanese Pound' },
  { code: 'LSL', name: 'Lesotho Loti' },
  { code: 'LRD', name: 'Liberian Dollar' },
  { code: 'LYD', name: 'Libyan Dinar' },
  { code: 'MOP', name: 'Macanese Pataca' },
  { code: 'MKD', name: 'Macedonian Denar' },
  { code: 'MGA', name: 'Malagasy Ariary' },
  { code: 'MWK', name: 'Malawian Kwacha' },
  { code: 'MYR', name: 'Malaysian Ringgit' },
  { code: 'MVR', name: 'Maldivian Rufiyaa' },
  { code: 'MRU', name: 'Mauritanian Ouguiya' },
  { code: 'MUR', name: 'Mauritian Rupee' },
  { code: 'MXN', name: 'Mexican Peso' },
  { code: 'MDL', name: 'Moldovan Leu' },
  { code: 'MAD', name: 'Moroccan Dirham' },
  { code: 'MZN', name: 'Mozambican Metical' },
  { code: 'MMK', name: 'Myanmar Kyat' },
  { code: 'NAD', name: 'Namibian Dollar' },
  { code: 'NPR', name: 'Nepalese Rupee' },
  { code: 'ANG', name: 'Netherlands Antillean Guilder' },
  { code: 'TWD', name: 'New Taiwan Dollar' },
  { code: 'NZD', name: 'New Zealand Dollar' },
  { code: 'NIO', name: 'Nicaraguan Córdoba' },
  { code: 'NGN', name: 'Nigerian Naira' },
  { code: 'NOK', name: 'Norwegian Krone' },
  { code: 'OMR', name: 'Omani Rial' },
  { code: 'PKR', name: 'Pakistani Rupee' },
  { code: 'PAB', name: 'Panamanian Balboa' },
  { code: 'PGK', name: 'Papua New Guinean Kina' },
  { code: 'PYG', name: 'Paraguayan Guarani' },
  { code: 'PHP', name: 'Philippine Peso' },
  { code: 'PLN', name: 'Polish Złoty' },
  { code: 'GBP', name: 'Pound Sterling' },
  { code: 'QAR', name: 'Qatari Riyal' },
  { code: 'RON', name: 'Romanian Leu' },
  { code: 'RUB', name: 'Russian Ruble' },
  { code: 'RWF', name: 'Rwandan Franc' },
  { code: 'SVC', name: 'Salvadoran Colón' },
  { code: 'SAR', name: 'Saudi Riyal' },
  { code: 'RSD', name: 'Serbian Dinar' },
  { code: 'SCR', name: 'Seychellois Rupee' },
  { code: 'SOS', name: 'Somali Shilling' },
  { code: 'SLL', name: 'Sierra Leonean Leone' },
  { code: 'SGD', name: 'Singapore Dollar' },
  { code: 'PEN', name: 'Sol' },
  { code: 'SBD', name: 'Solomon Islands Dollar' },
  { code: 'ZAR', name: 'South African Rand' },
  { code: 'KRW', name: 'South Korean Won' },
  { code: 'LKR', name: 'Sri Lankan Rupee' },
  { code: 'SHP', name: 'St. Helena Pound' },
  { code: 'SDG', name: 'Sudanese Pound' },
  { code: 'SRD', name: 'Surinamese Dollar' },
  { code: 'SZL', name: 'Swazi Lilangeni' },
  { code: 'SEK', name: 'Swedish Krona' },
  { code: 'CHF', name: 'Swiss Franc' },
  { code: 'TJS', name: 'Tajikistani Somoni' },
  { code: 'TZS', name: 'Tanzanian Shilling' },
  { code: 'THB', name: 'Thai Baht' },
  { code: 'TOP', name: 'Tongan Paʻanga' },
  { code: 'TTD', name: 'Trinidad & Tobago Dollar' },
  { code: 'TND', name: 'Tunisian Dinar' },
  { code: 'TRY', name: 'Turkish Lira' },
  { code: 'TMT', name: 'Turkmenistani Manat' },
  { code: 'UGX', name: 'Ugandan Shilling' },
  { code: 'UAH', name: 'Ukrainian Hryvnia' },
  { code: 'AED', name: 'United Arab Emirates Dirham' },
  { code: 'USD', name: 'United States Dollar' },
  { code: 'UYU', name: 'Uruguayan Peso' },
  { code: 'UZS', name: 'Uzbekistani Som' },
  { code: 'VND', name: 'Vietnamese Dong' },
  { code: 'XOF', name: 'West African CFA Franc' },
  { code: 'YER', name: 'Yemeni Rial' },
  { code: 'ZMW', name: 'Zambian Kwacha' },
];

const CC_CURRENCY_LABELS = CC_ALL_CURRENCIES.reduce((map, curr) => {
  map[curr.code] = curr.name;
  return map;
}, /** @type {Record<string,string>} */ ({}));

// Static fallback FX rates for all supported currencies.
// We seed everything with 1.0 so conversion still works numerically
// before live rates are fetched, and override a few major pairs
// with more realistic approximate values.
const CC_STATIC_RATES = CC_ALL_CURRENCIES.reduce((map, curr) => {
  if (!map[curr.code]) {
    map[curr.code] = 1.0;
  }
  return map;
}, /** @type {Record<string, number>} */ ({ USD: 1.0 }));

// Better approximations for some very common currencies (relative to USD)
Object.assign(CC_STATIC_RATES, {
  EUR: 0.92,
  RSD: 108.5,
  GBP: 0.79,
  JPY: 150.2,
  CAD: 1.35,
  AUD: 1.53,
});

// Start with static rates so conversions always return something,
// then merge in live rates once they are fetched.
let CC_EXCHANGE_RATES = { ...CC_STATIC_RATES };

async function ccUpdateRates() {
  try {
    const symbols = CC_ALL_CURRENCIES.map((c) => c.code).join(',');
    const res = await fetch(`https://api.exchangerate.host/latest?base=USD&symbols=${symbols}`);
    if (!res.ok) return;
    const data = await res.json();
    if (!data || !data.rates) return;

    // Merge live rates into existing table, keeping fallbacks where missing
    const nextRates = { ...CC_EXCHANGE_RATES };
    Object.keys(data.rates).forEach((code) => {
      const rate = data.rates[code];
      if (typeof rate === 'number' && isFinite(rate)) {
        nextRates[code] = rate;
      }
    });
    CC_EXCHANGE_RATES = nextRates;
  } catch {
    // Network or API failure: keep whatever rates we already had
  }
}

// Match prices in multiple formats:
// 1. Symbol before: $100, €50, £75
// 2. Code after: 100 USD, 50 EUR
// 3. Code before: RSD 175,839, USD 100 (common on booking.com, etc.)
const CC_PRICE_REGEX = /([$€£¥])\s*(\d[\d.,]*)|(\d[\d.,]*)\s*(USD|EUR|RSD|GBP|JPY|CAD|AUD)|(USD|EUR|RSD|GBP|JPY|CAD|AUD)\s+(\d[\d.,]*)/gi;

// Last settings used, so we can re-apply them when only rates or overrides change
let ccLastSettings = {
  active: true,
  targetCurrency: null,
  displayFormat: 'SYMBOL',
};

function ccIdentifyCurrencyFromText(text) {
  const normalized = text.trim().toUpperCase();

  // Codes
  if (['USD', 'EUR', 'RSD', 'GBP', 'JPY', 'CAD', 'AUD'].includes(normalized)) {
    return normalized;
  }

  const symbolMap = {
    '$': 'USD',
    'US$': 'USD',
    'U$': 'USD',
    '€': 'EUR',
    '£': 'GBP',
    '¥': 'JPY',
    'RSD': 'RSD',
    'DIN': 'RSD',
    'DINAR': 'RSD',
    'DINARS': 'RSD',
    'C$': 'CAD',
    'CAD$': 'CAD',
    'A$': 'AUD',
    'AUD$': 'AUD',
  };

  if (symbolMap[normalized]) return symbolMap[normalized];

  // Look for codes inside the string
  for (const code of ['USD', 'EUR', 'RSD', 'GBP', 'JPY', 'CAD', 'AUD']) {
    if (new RegExp(`\\b${code}\\b`).test(normalized)) {
      return code;
    }
  }

  // Look for symbols inside the string
  for (const [sym, code] of Object.entries(symbolMap)) {
    if (normalized.includes(sym)) return code;
  }

  return 'USD';
}

function ccParsePrice(priceString) {
  if (!priceString) return null;

  const textPart = priceString.replace(/[0-9.,]/g, ' ');
  const currency = ccIdentifyCurrencyFromText(textPart);

  const numberMatch = priceString.match(/[0-9][0-9.,]*/);
  if (!numberMatch) return null;

  let numberStr = numberMatch[0];

  const hasComma = numberStr.includes(',');
  const hasDot = numberStr.includes('.');

  if (hasComma && hasDot) {
    const lastDotIndex = numberStr.lastIndexOf('.');
    const lastCommaIndex = numberStr.lastIndexOf(',');

    if (lastCommaIndex > lastDotIndex) {
      // European format: 1.234,56
      numberStr = numberStr.replace(/\./g, '').replace(',', '.');
    } else {
      // US format: 1,234.56
      numberStr = numberStr.replace(/,/g, '');
    }
  } else if (hasComma) {
    const parts = numberStr.split(',');
    if (parts.length > 2) {
      // thousands separators
      numberStr = numberStr.replace(/,/g, '');
    } else if (parts.length === 2) {
      const [intPart, fracPart] = parts;
      if (['EUR', 'RSD'].includes(currency)) {
        // Heuristic for European-style formats:
        // - 3-digit suffix => thousands separator (e.g. 10,790 -> 10790)
        // - 1-2-digit suffix => decimal separator (e.g. 10,70 -> 10.70)
        if (fracPart.length === 3) {
          numberStr = numberStr.replace(/,/g, '');
        } else {
          numberStr = numberStr.replace(',', '.');
        }
      } else {
        // Default: treat comma as thousands separator
        numberStr = numberStr.replace(/,/g, '');
      }
    }
  } else if (hasDot) {
    const parts = numberStr.split('.');
    if (parts.length > 2) {
      // European thousands with dots only
      if (['EUR', 'RSD'].includes(currency)) {
        numberStr = numberStr.replace(/\./g, '');
      }
    } else if (parts.length === 2) {
      // Heuristic: for EUR/RSD, a single dot with a 3‑digit suffix is a thousands separator (e.g. 179.000)
      if (['EUR', 'RSD'].includes(currency) && parts[1].length === 3) {
        numberStr = numberStr.replace(/\./g, '');
      }
    }
  }

  const amount = parseFloat(numberStr);
  if (isNaN(amount)) return null;

  return {
    originalString: priceString,
    amount,
    currency,
  };
}

function ccConvert(amount, from, to) {
  if (from === to) return amount;
  const rateFrom = CC_EXCHANGE_RATES[from];
  const rateTo = CC_EXCHANGE_RATES[to];
  if (!rateFrom || !rateTo) return amount;
  const valueInUSD = amount / rateFrom;
  return valueInUSD * rateTo;
}

function ccFormat(amount, currency, displayFormat) {
  const decimals = currency === 'JPY' ? 0 : 2;
  let formatted = Number(amount).toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  if (displayFormat === 'CODE') {
    return `${currency} ${formatted}`;
  }
  const symbol = CC_CURRENCY_SYMBOLS[currency] || currency;
  return `${symbol}${formatted}`;
}

function ccUpdateSpan(span, settings) {
  const baseAmountAttr = span.getAttribute('data-cc-base-amount');
  const baseCurrency = span.getAttribute('data-cc-base-currency') || 'USD';
  if (!baseAmountAttr) return;

  const baseAmount = parseFloat(baseAmountAttr);
  if (isNaN(baseAmount)) return;

  const overrideCurrency = span.getAttribute('data-cc-override-currency');
  const fromCurrency = baseCurrency;
  const targetCurrency = overrideCurrency || settings.targetCurrency || fromCurrency;

  const converted = ccConvert(baseAmount, fromCurrency, targetCurrency);
  const display = ccFormat(converted, targetCurrency, settings.displayFormat);

  const labelNode = span.querySelector('span[data-cc-label="1"]');
  if (labelNode) {
    labelNode.textContent = display;
  } else {
    span.textContent = display;
  }
}

function ccUpdateAllSpans(settings) {
  document.querySelectorAll('span[data-cc-price="1"]').forEach((el) => {
    ccUpdateSpan(el, settings);
  });
}

// Helper function to check if an element or its ancestors have strikethrough
function ccHasStrikethrough(element) {
  if (!element) return false;
  
  let current = element;
  while (current && current !== document.body) {
    // Check for strikethrough HTML tags
    const tagName = current.tagName?.toLowerCase();
    if (tagName === 's' || tagName === 'del' || tagName === 'strike') {
      return true;
    }
    
    // Check computed style for text-decoration
    if (current.nodeType === 1) { // Element node
      const style = window.getComputedStyle(current);
      const textDecoration = style.textDecoration || style.textDecorationLine;
      if (textDecoration && (
        textDecoration.includes('line-through') || 
        textDecoration.includes('line through')
      )) {
        return true;
      }
    }
    
    current = current.parentNode;
  }
  
  return false;
}

function ccCreatePriceSpan(parsed, originalText, settings, hasStrikethrough = false) {
  const span = document.createElement('span');
  span.title = `Original: ${originalText}`;
  span.setAttribute('data-cc-price', '1');
  span.setAttribute('data-cc-base-amount', String(parsed.amount));
  span.setAttribute('data-cc-base-currency', parsed.currency);
  span.style.display = 'inline-flex';
  span.style.alignItems = 'center';
  span.style.backgroundColor = '#FEF3C7'; // tailwind bg-amber-100
  span.style.color = '#92400E'; // tailwind text-amber-800
  span.style.borderRadius = '6px';
  span.style.padding = '0 4px';
  span.style.margin = '0 1px';
  span.style.cursor = 'pointer';
  span.style.gap = '4px';

  // Label node for the price text
  const labelSpan = document.createElement('span');
  labelSpan.setAttribute('data-cc-label', '1');
  // Apply strikethrough if the original had it
  if (hasStrikethrough) {
    labelSpan.style.textDecoration = 'line-through';
  }
  span.appendChild(labelSpan);

  // Copy button on the right
  const copyBtn = document.createElement('button');
  copyBtn.setAttribute('type', 'button');
  copyBtn.setAttribute('data-cc-copy', '1');
  copyBtn.textContent = '⧉';
  copyBtn.style.border = 'none';
  copyBtn.style.background = 'transparent';
  copyBtn.style.cursor = 'pointer';
  copyBtn.style.padding = '0';
  copyBtn.style.margin = '0';
  copyBtn.style.fontSize = '10px';
  copyBtn.style.color = '#92400E';

  copyBtn.addEventListener('click', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    const text = labelSpan.textContent || '';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  });

  span.appendChild(copyBtn);

  // Initial render based on current settings
  ccUpdateSpan(span, settings);

  // Inline mini currency chooser
  span.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();

    const existing = document.querySelector('div[data-cc-panel="1"]');
    if (existing) {
      existing.remove();
    }

    const rect = span.getBoundingClientRect();
    const panel = document.createElement('div');
    panel.setAttribute('data-cc-panel', '1');
    panel.style.position = 'absolute';
    panel.style.zIndex = '2147483647';
    panel.style.left = `${rect.left + window.scrollX}px`;
    panel.style.top = `${rect.bottom + 4 + window.scrollY}px`;
    panel.style.padding = '4px 6px';
    panel.style.backgroundColor = '#FFFFFF';
    panel.style.border = '1px solid #E5E7EB';
    panel.style.borderRadius = '6px';
    panel.style.fontSize = '11px';
    panel.style.color = '#374151';
    panel.style.boxShadow = '0 4px 6px rgba(0,0,0,0.08)';

    const header = document.createElement('div');
    header.textContent = 'Currency';
    header.style.fontSize = '10px';
    header.style.fontWeight = '600';
    header.style.textTransform = 'uppercase';
    header.style.color = '#6B7280';
    header.style.marginBottom = '4px';
    panel.appendChild(header);

    const listContainer = document.createElement('div');
    panel.appendChild(listContainer);

    const fiatCurrencies = ['USD', 'CAD', 'EUR', 'RSD', 'GBP', 'CHF', 'NOK', 'SEK', 'DKK', 'CZK'];

    fiatCurrencies.forEach((code) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.style.display = 'flex';
      row.style.justifyContent = 'space-between';
      row.style.alignItems = 'center';
      row.style.width = '100%';
      row.style.border = 'none';
      row.style.background = 'transparent';
      row.style.cursor = 'pointer';
      row.style.padding = '2px 0';
      row.style.fontSize = '11px';

      const left = document.createElement('span');
      left.textContent = code;

      const right = document.createElement('span');
      right.textContent = CC_CURRENCY_LABELS[code] || '';
      right.style.marginLeft = '6px';
      right.style.color = '#6B7280';

      row.appendChild(left);
      row.appendChild(right);

      row.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        span.setAttribute('data-cc-override-currency', code);
        ccUpdateSpan(span, ccLastSettings);
        panel.remove();
      });

      // Hover state
      row.addEventListener('mouseenter', () => {
        row.style.background = '#EEF2FF'; // indigo-50
      });
      row.addEventListener('mouseleave', () => {
        row.style.background = 'transparent';
      });

      listContainer.appendChild(row);
    });

    document.body.appendChild(panel);
  });

  return span;
}

function ccProcessTextNode(node, settings) {
  let text = node.nodeValue;
  if (!text) return;
  
  // Normalize non-breaking spaces and other whitespace variations to regular spaces
  // This handles cases like "RSD&nbsp;175,839" which becomes "RSD\u00A0175,839" in text nodes
  text = text.replace(/\u00A0/g, ' ').replace(/\s+/g, ' ');
  
  if (!CC_PRICE_REGEX.test(text)) {
    CC_PRICE_REGEX.lastIndex = 0;
    return;
  }
  CC_PRICE_REGEX.lastIndex = 0;

  const frag = document.createDocumentFragment();
  let lastIndex = 0;
  let match;

  while ((match = CC_PRICE_REGEX.exec(text)) !== null) {
    const [full] = match;
    const index = match.index;

    if (index > lastIndex) {
      frag.appendChild(document.createTextNode(text.slice(lastIndex, index)));
    }

    // Normalize the matched text for parsing
    const normalizedMatch = full.replace(/\u00A0/g, ' ').replace(/\s+/g, ' ');
    const parsed = ccParsePrice(normalizedMatch);

    if (!parsed) {
      frag.appendChild(document.createTextNode(full));
    } else {
      // Check if the original text node's parent has strikethrough
      const hasStrikethrough = ccHasStrikethrough(node.parentNode);
      const span = ccCreatePriceSpan(parsed, full, settings, hasStrikethrough);
      frag.appendChild(span);
    }

    lastIndex = index + full.length;
  }

  if (lastIndex < text.length) {
    frag.appendChild(document.createTextNode(text.slice(lastIndex)));
  }

  if (frag.childNodes.length) {
    node.parentNode.replaceChild(frag, node);
  }
}

// Handle nested currency codes where number and currency are in separate elements
// Example: <span>161.999 <span>RSD</span></span>
function ccProcessNestedCurrencyCodes(settings) {
  // Find all span/div elements that have direct child spans
  const candidates = document.querySelectorAll('span, div');
  
  candidates.forEach((parentEl) => {
    // Skip if already processed
    if (parentEl.getAttribute('data-cc-structured') === '1') return;
    if (parentEl.querySelector('[data-cc-price="1"]')) return;
    
    // Skip if parent is inside our own converted price
    let ancestor = parentEl.parentNode;
    while (ancestor) {
      if (ancestor.nodeType === 1 && ancestor.getAttribute('data-cc-price') === '1') {
        return;
      }
      ancestor = ancestor.parentNode;
    }
    
    // Get all direct child elements (spans, divs, etc.)
    const children = Array.from(parentEl.children);
    if (children.length === 0) return;
    
    // Limit to reasonable number of children (avoid processing complex structures)
    if (children.length > 5) return;
    
    // Check if any child contains a currency code
    let currencyCode = null;
    let currencyChild = null;
    const supportedCurrencies = ['USD', 'EUR', 'RSD', 'GBP', 'JPY', 'CAD', 'AUD'];
    
    for (const child of children) {
      const childText = (child.textContent || '').trim().toUpperCase();
      // Check if child text is exactly a currency code (no extra text)
      if (supportedCurrencies.includes(childText)) {
        currencyCode = childText;
        currencyChild = child;
        break;
      }
    }
    
    if (!currencyCode || !currencyChild) return;
    
    // Get the parent's text content, but exclude the currency child
    // Build number text from direct child nodes, excluding the currency child
    let numberText = '';
    for (const node of parentEl.childNodes) {
      if (node === currencyChild) continue;
      
      if (node.nodeType === Node.TEXT_NODE) {
        // Direct text node - use it as-is
        numberText += node.textContent;
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        // Element node - get its text content (including nested text)
        // This handles cases where the number might be in a nested structure
        numberText += node.textContent;
      }
    }
    numberText = numberText.trim();
    
    // Check if numberText contains a number pattern
    const numberMatch = numberText.match(/[\d.,]+/);
    if (!numberMatch) return;
    
    // Combine number and currency: "161.999 RSD"
    const combinedPrice = numberMatch[0] + ' ' + currencyCode;
    
    // Verify this matches our price regex
    if (!CC_PRICE_REGEX.test(combinedPrice)) {
      CC_PRICE_REGEX.lastIndex = 0;
      return;
    }
    CC_PRICE_REGEX.lastIndex = 0;
    
    const parsed = ccParsePrice(combinedPrice);
    if (!parsed) return;
    
    // Check if the element itself or its ancestors have strikethrough
    const hasStrikethrough = ccHasStrikethrough(parentEl);
    const span = ccCreatePriceSpan(parsed, combinedPrice, settings, hasStrikethrough);
    
    // Replace the entire content with our converted price
    parentEl.innerHTML = '';
    parentEl.appendChild(span);
    parentEl.setAttribute('data-cc-structured', '1');
  });
}

function ccProcessStructuredContainers(settings) {
  // Look for div/span elements whose class or id contains "price" in any casing,
  // e.g. "price", "Price", "AdViewInfo_price__pCxrT", etc.
  const nodes = document.querySelectorAll('div[class], span[class], div[id], span[id]');

  nodes.forEach((el) => {
    const id = (el.id || '').toLowerCase();
    const className = (el.className || '').toString().toLowerCase();
    if (!id.includes('price') && !className.includes('price')) return;

    if (el.getAttribute('data-cc-structured') === '1') return;
    if (el.querySelector('[data-cc-price="1"]')) return;

    let text = el.textContent;
    if (!text) return;
    
    // Normalize non-breaking spaces and other whitespace variations
    text = text.replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim();

    // If this container appears to hold multiple prices (e.g. old + new),
    // let the generic text-node crawler handle it so each price is converted separately.
    let matchCount = 0;
    let m;
    while ((m = CC_PRICE_REGEX.exec(text)) !== null) {
      matchCount++;
      if (matchCount > 1) break;
    }
    CC_PRICE_REGEX.lastIndex = 0;
    if (matchCount !== 1) return;

    const parsed = ccParsePrice(text);
    if (!parsed) return;

    // Check if the element itself or its ancestors have strikethrough
    const hasStrikethrough = ccHasStrikethrough(el);
    const span = ccCreatePriceSpan(parsed, text.trim(), settings, hasStrikethrough);
    el.innerHTML = '';
    el.appendChild(span);
    el.setAttribute('data-cc-structured', '1');
  });
}

function ccApplySettings(settings) {
  ccLastSettings = settings;
  if (!settings.active) return;
  ccCrawlDocument(settings);
  ccUpdateAllSpans(settings);
}

function ccCrawlDocument(settings) {
  if (!document.body) return;

  // First handle nested currency codes (number and currency in separate elements)
  ccProcessNestedCurrencyCodes(settings);
  
  // Then handle structured price containers with obvious price/currency classes/ids
  ccProcessStructuredContainers(settings);

  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        const parent = node.parentNode;
        if (!parent) return NodeFilter.FILTER_REJECT;

        // Skip anything inside our own converted spans
        let ancestor = parent;
        while (ancestor) {
          if (ancestor.nodeType === 1 && ancestor.getAttribute('data-cc-price') === '1') {
            return NodeFilter.FILTER_REJECT;
          }
          ancestor = ancestor.parentNode;
        }

        const tag = parent.nodeName.toLowerCase();
        if (['script', 'style', 'noscript', 'textarea'].includes(tag)) {
          return NodeFilter.FILTER_REJECT;
        }
        if (!node.nodeValue || !node.nodeValue.trim()) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    }
  );

  const textNodes = [];
  let current;
  while ((current = walker.nextNode())) {
    textNodes.push(current);
  }

  textNodes.forEach((n) => ccProcessTextNode(n, settings));
}

function ccLoadSettingsAndRun() {
  const defaultSettings = {
    active: true,
    targetCurrency: null,
    displayFormat: 'SYMBOL',
  };

  try {
    // Refresh rates in the background
    ccUpdateRates();
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.get(
        {
          currency_crawler_active: true,
          currency_crawler_target: null,
          currency_crawler_format: 'SYMBOL',
        },
        (items) => {
          if (chrome.runtime && chrome.runtime.lastError) {
            ccApplySettings(defaultSettings);
            return;
          }
          const settings = {
            active: items.currency_crawler_active,
            targetCurrency: items.currency_crawler_target,
            displayFormat: items.currency_crawler_format || 'SYMBOL',
          };
          ccApplySettings(settings);
        }
      );
    } else {
      ccApplySettings(defaultSettings);
    }
  } catch (e) {
    ccApplySettings(defaultSettings);
  }
}

// Initial run
ccLoadSettingsAndRun();

// Re-run on DOM changes (throttled)
let ccScheduled = false;
const ccObserver = new MutationObserver(() => {
  if (ccScheduled) return;
  ccScheduled = true;
  setTimeout(() => {
    ccScheduled = false;
    ccLoadSettingsAndRun();
  }, 800);
});

if (document.body) {
  ccObserver.observe(document.body, { childList: true, subtree: true });
} else {
  window.addEventListener('DOMContentLoaded', () => {
    if (document.body) {
      ccObserver.observe(document.body, { childList: true, subtree: true });
      ccLoadSettingsAndRun();
    }
  });
}

// Re-run when settings in chrome.storage change (e.g., user changes target currency in popup)
try {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'sync') return;
      if (
        changes.currency_crawler_active ||
        changes.currency_crawler_target ||
        changes.currency_crawler_format
      ) {
        ccLoadSettingsAndRun();
      }
    });
  }
} catch {
  // ignore
}


