import React, { useState, useRef, useEffect, useMemo } from 'react';
import { CurrencyCode, PriceDisplayFormat } from '../types';
import { convertPrice, formatPrice, parsePrice } from '../services/currencyService';
import { ChevronDown, RefreshCw, AlertCircle, Loader2, Copy, Check } from 'lucide-react';

interface InteractivePriceProps {
  originalText: string;
  globalTargetCurrency: CurrencyCode | null;
  displayFormat?: PriceDisplayFormat;
  onCurrencyChange: (currency: CurrencyCode) => void;
}

const getMessage = (key: string, fallback: string): string => {
  try {
    const anyWindow = window as any;
    const chromeApi = anyWindow?.chrome;
    if (chromeApi?.i18n?.getMessage) {
      const msg = chromeApi.i18n.getMessage(key);
      if (msg) return msg;
    }
  } catch {
    // ignore
  }
  return fallback;
};

const InteractivePrice: React.FC<InteractivePriceProps> = ({ 
  originalText, 
  globalTargetCurrency,
  displayFormat = 'SYMBOL',
  onCurrencyChange 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [targetCurrency, setTargetCurrency] = useState<CurrencyCode | null>(null);
  const [animate, setAnimate] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const prevAmountRef = useRef<number | null>(null);

  // Parse the initial static text to get base value
  const baseData = useMemo(() => parsePrice(originalText), [originalText]);

  // Sync with global control if provided
  useEffect(() => {
    if (globalTargetCurrency) {
      setTargetCurrency(globalTargetCurrency);
    }
  }, [globalTargetCurrency]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute display values and handle potential errors
  const { displayString, currentCurrency, currentAmount, isError } = useMemo(() => {
    if (!baseData) {
      return { displayString: originalText, currentCurrency: CurrencyCode.USD, currentAmount: 0, isError: false };
    }

    const curr = targetCurrency || baseData.currency;
    let amt = baseData.amount;
    let disp = '';
    let err = false;

    try {
      if (targetCurrency) {
        amt = convertPrice(baseData.amount, baseData.currency, targetCurrency);
      }
      disp = formatPrice(amt, curr, displayFormat);
    } catch (e) {
      console.error("Conversion error:", e);
      disp = originalText; // Fallback to original
      err = true;
    }

    return { displayString: disp, currentCurrency: curr, currentAmount: amt, isError: err };
  }, [baseData, targetCurrency, originalText, displayFormat]);

  // Trigger animation when amount changes
  useEffect(() => {
    if (prevAmountRef.current !== null && Math.abs(prevAmountRef.current - currentAmount) > 0.001) {
      setAnimate(true);
      const timer = setTimeout(() => setAnimate(false), 500); 
      return () => clearTimeout(timer);
    }
    prevAmountRef.current = currentAmount;
  }, [currentAmount]);

  // If parsing failed completely, just show text
  if (!baseData) {
    return <span>{originalText}</span>;
  }

  const handleSelect = (currency: CurrencyCode) => {
    setIsOpen(false);
    
    // Simulate network/calc latency
    setIsLoading(true);
    setTimeout(() => {
      setTargetCurrency(currency);
      onCurrencyChange(currency);
      setIsLoading(false);
    }, 500);
  };

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(displayString).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(err => {
      console.error("Failed to copy text: ", err);
    });
  };

  return (
    <div className="relative inline-block ml-1 mr-1 group/container" ref={dropdownRef}>
      <button
        onClick={() => !isLoading && setIsOpen(!isOpen)}
        disabled={isLoading}
        className={`
          inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-sm font-medium transition-all duration-300
          ${isOpen ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-500' : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200 hover:shadow-sm'}
          ${animate ? 'bg-green-200 text-green-800 scale-105' : ''}
          ${isError ? 'bg-red-100 text-red-800 border-red-200 border' : 'border border-transparent'}
          ${isLoading ? 'opacity-75 cursor-wait' : 'cursor-pointer'}
          group
        `}
        title={
          isError
            ? getMessage('tooltip_unable_to_convert', 'Unable to convert this price')
            : `Original: ${originalText}`
        }
      >
        {isError && <AlertCircle size={12} className="text-red-600 shrink-0" />}
        
        {isLoading ? (
          <Loader2 size={12} className="animate-spin text-yellow-800" />
        ) : (
          <>
            {isError ? (
               <span className="flex items-center gap-1.5">
                <span className="line-through opacity-70 decoration-red-500/50">{originalText}</span>
                 <span className="text-[10px] uppercase font-bold tracking-wider text-red-700">
                   {getMessage('label_conversion_failed', 'Conversion Failed')}
                 </span>
               </span>
            ) : (
              <span className="relative">
                {displayString}
              </span>
            )}
          </>
        )}

        <div className="flex items-center">
            {/* Copy Action */}
            {!isLoading && !isError && (
              <div 
                onClick={handleCopy}
                className={`
                  p-0.5 rounded hover:bg-black/10 transition-colors mr-0.5
                  ${copied ? 'text-green-700' : 'text-yellow-800/60 group-hover:text-yellow-800'}
                `}
                title={getMessage('tooltip_copy_price', 'Copy price')}
              >
                {copied ? <Check size={10} /> : <Copy size={10} />}
              </div>
            )}
            
            <ChevronDown size={12} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {isOpen && (
        <div className="absolute z-[99999] mt-1 w-48 bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          <div className="px-3 py-2 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            {getMessage('panel_convert_to', 'Convert to')}
          </div>
          <div className="max-h-60 overflow-y-auto py-1">
            {Object.values(CurrencyCode).map((code) => (
              <button
                key={code}
                onClick={() => handleSelect(code)}
                className={`
                  w-full text-left px-4 py-2 text-sm flex items-center justify-between rounded-md
                  hover:bg-indigo-50 hover:text-indigo-700 transition-colors
                  ${currentCurrency === code ? 'text-indigo-600 font-medium bg-indigo-50' : 'text-gray-700'}
                `}
              >
                <span>{code}</span>
                {currentCurrency === code && <div className="w-1.5 h-1.5 rounded-full bg-indigo-600"></div>}
              </button>
            ))}
          </div>
          <div className="bg-gray-50 px-3 py-2 border-t border-gray-100 text-[10px] text-gray-400 flex items-center gap-1">
            <RefreshCw size={10} />
            <span>{getMessage('panel_realtime_rates', 'Real-time rates')}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractivePrice;