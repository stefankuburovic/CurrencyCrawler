import React, { useState, useCallback, useEffect } from 'react';
import { CurrencyCode, PriceDisplayFormat } from './types';
import DemoPage from './components/DemoPage';
import InteractivePrice from './components/InteractivePrice';
import { Settings, Globe, Power, AlertTriangle, Type, Coins, RefreshCw, CheckCircle2, Bug } from 'lucide-react';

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

const App: React.FC = () => {
  const [isExtensionActive, setIsExtensionActive] = useState<boolean>(true);
  const [globalTargetCurrency, setGlobalTargetCurrency] = useState<CurrencyCode | null>(null);
  const [displayFormat, setDisplayFormat] = useState<PriceDisplayFormat>('SYMBOL');
  const [validationError, setValidationError] = useState<string | null>(null);
  
  // Rate refresh states
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [rateUpdateMsg, setRateUpdateMsg] = useState<string | null>(null);

  // Popup detection
  const [isPopupMode, setIsPopupMode] = useState(false);

  useEffect(() => {
    const checkPopup = () => {
      // Standard Chrome extension popup width is usually restricted
      if (window.innerWidth <= 450) {
        setIsPopupMode(true);
      } else {
        setIsPopupMode(false);
      }
    };
    
    checkPopup();
    window.addEventListener('resize', checkPopup);
    return () => window.removeEventListener('resize', checkPopup);
  }, []);

  // Persistence: Load settings on mount
  useEffect(() => {
    try {
      const storedActive = localStorage.getItem('currency_crawler_active');
      if (storedActive !== null) {
        setIsExtensionActive(JSON.parse(storedActive));
      }

      const storedCurrency = localStorage.getItem('currency_crawler_target');
      if (storedCurrency) {
        if (Object.values(CurrencyCode).includes(storedCurrency as CurrencyCode)) {
          setGlobalTargetCurrency(storedCurrency as CurrencyCode);
        } else {
          console.warn("Invalid stored currency found:", storedCurrency);
          localStorage.removeItem('currency_crawler_target');
        }
      }

      const storedFormat = localStorage.getItem('currency_crawler_format');
      if (storedFormat === 'SYMBOL' || storedFormat === 'CODE') {
        setDisplayFormat(storedFormat as PriceDisplayFormat);
      }
    } catch (e) {
      console.error("Failed to load settings from local storage", e);
    }
  }, []);

  // Sync settings to chrome.storage so the content script can read them
  const syncSettingsToChrome = useCallback(
    (active: boolean, target: CurrencyCode | null, format: PriceDisplayFormat) => {
      try {
        const anyWindow = window as any;
        const chromeApi = anyWindow.chrome;
        if (chromeApi && chromeApi.storage && chromeApi.storage.sync) {
          chromeApi.storage.sync.set({
            currency_crawler_active: active,
            currency_crawler_target: target,
            currency_crawler_format: format,
          });
        }
      } catch {
        // Ignore if chrome API not available (e.g., running as plain web app)
      }
    },
    []
  );

  // Persistence: Save active state
  useEffect(() => {
    localStorage.setItem('currency_crawler_active', JSON.stringify(isExtensionActive));
    syncSettingsToChrome(isExtensionActive, globalTargetCurrency, displayFormat);
  }, [isExtensionActive, globalTargetCurrency, displayFormat, syncSettingsToChrome]);

  // Persistence: Save currency selection
  useEffect(() => {
    if (globalTargetCurrency) {
      localStorage.setItem('currency_crawler_target', globalTargetCurrency);
    } else {
      localStorage.removeItem('currency_crawler_target');
    }
    syncSettingsToChrome(isExtensionActive, globalTargetCurrency, displayFormat);
  }, [globalTargetCurrency, isExtensionActive, displayFormat, syncSettingsToChrome]);

  // Persistence: Save format preference
  useEffect(() => {
    localStorage.setItem('currency_crawler_format', displayFormat);
    syncSettingsToChrome(isExtensionActive, globalTargetCurrency, displayFormat);
  }, [displayFormat, isExtensionActive, globalTargetCurrency, syncSettingsToChrome]);

  const handleCurrencySelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setValidationError(null);

    // Input Validation
    if (!value) {
        setGlobalTargetCurrency(null);
        return;
    }

    if (Object.values(CurrencyCode).includes(value as CurrencyCode)) {
      setGlobalTargetCurrency(value as CurrencyCode);
    } else {
      setValidationError(getMessage('validation_invalid_currency', 'Invalid currency selected.'));
    }
  };

  const handleRefreshRates = () => {
    setIsRefreshing(true);
    setRateUpdateMsg(null);
    
    // Simulate API call to fetch fresh rates
    setTimeout(() => {
      setIsRefreshing(false);
      setRateUpdateMsg(getMessage('msg_rates_updated', 'Rates Updated'));
      // Hide success message after 2 seconds
      setTimeout(() => setRateUpdateMsg(null), 2000);
    }, 1500);
  };

  const renderInteractivePrice = useCallback((priceString: string) => {
    if (!isExtensionActive) {
      return <span>{priceString}</span>;
    }

    return (
      <InteractivePrice
        originalText={priceString}
        globalTargetCurrency={globalTargetCurrency}
        displayFormat={displayFormat}
        onCurrencyChange={(newCurrency) => setGlobalTargetCurrency(newCurrency)}
      />
    );
  }, [isExtensionActive, globalTargetCurrency, displayFormat]);

  const ControlPanel = () => (
    <div className={`
      bg-white/95 backdrop-blur-md overflow-hidden transition-all duration-300
      ${isPopupMode ? 'w-full min-h-screen shadow-none rounded-none' : 'w-80 shadow-2xl border border-gray-200'}
    `}>
      <div className="bg-indigo-600 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2 text-white font-semibold">
          <span>{getMessage('app_title', 'Currency Crawler')}</span>
        </div>
        <button 
          onClick={() => {
            try {
              const subject = encodeURIComponent('Currency Crawler bug report');
              const body = encodeURIComponent('');
              window.open(`mailto:stefankuburovic1990@gmail.com?subject=${subject}&body=${body}`, '_blank');
            } catch {
              // ignore
            }
          }}
          className="p-1.5 rounded-full transition-colors bg-indigo-400 text-white hover:bg-indigo-500"
          title={getMessage('tooltip_report_bug', 'Report a bug')}
        >
          <Bug size={16} />
        </button>
      </div>

      <div className={`p-4 transition-opacity duration-300 ${isExtensionActive ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
        <div className="mb-4">
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">
            {getMessage('label_global_currency', 'Global Target Currency')}
          </label>
          <select
            value={globalTargetCurrency || ''}
            onChange={handleCurrencySelect}
            className={`
              w-full bg-gray-50 border text-gray-900 text-sm rounded-lg block p-2.5
              focus:ring-indigo-500 focus:border-indigo-500
              ${validationError ? 'border-red-500 bg-red-50' : 'border-gray-200'}
            `}
          >
            <option value="">{getMessage('option_original_currency', 'Original Currency')}</option>
            {Object.values(CurrencyCode).map(code => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>
          {validationError && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertTriangle size={10} />
              {validationError}
            </p>
          )}
        </div>

        <div className="mb-4">
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">
            {getMessage('label_display_format', 'Display Format')}
          </label>
          <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setDisplayFormat('SYMBOL')}
                className={`flex-1 flex items-center justify-center gap-1 py-1.5 text-xs font-medium rounded-md transition-all ${displayFormat === 'SYMBOL' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <Coins size={12} /> {getMessage('btn_symbol', 'Symbol ($)')}
              </button>
              <button
                onClick={() => setDisplayFormat('CODE')}
                className={`flex-1 flex items-center justify-center gap-1 py-1.5 text-xs font-medium rounded-md transition-all ${displayFormat === 'CODE' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <Type size={12} /> {getMessage('btn_code', 'Code (USD)')}
              </button>
          </div>
        </div>

        <div className="text-xs text-gray-500 flex gap-2 items-start bg-indigo-50 p-2 rounded mb-3">
          <Settings size={14} className="mt-0.5 text-indigo-600 shrink-0" />
          <p>
            {isPopupMode 
              ? getMessage('hint_popup_mode', 'Settings applied. Visit any page with prices to see changes.')
              : getMessage('hint_demo_mode', 'Click any price or use the dropdown to convert. Hover over a price to copy it.')
            }
          </p>
        </div>

        {/* Rates Refresh Section */}
        <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
          <button
              onClick={handleRefreshRates}
              disabled={isRefreshing}
              className="text-xs flex items-center gap-1.5 text-gray-600 hover:text-indigo-600 transition-colors disabled:opacity-50"
          >
              <RefreshCw size={12} className={isRefreshing ? "animate-spin" : ""} />
              {isRefreshing
                ? getMessage('btn_updating_rates', 'Updating Rates...')
                : getMessage('btn_refresh_rates', 'Refresh Exchange Rates')}
          </button>
          {rateUpdateMsg && (
              <span className="text-xs text-green-600 font-medium flex items-center gap-1 animate-in fade-in slide-in-from-left-2 duration-300">
                  <CheckCircle2 size={12} /> {rateUpdateMsg}
              </span>
          )}
        </div>
      </div>
      
      {/* {!isExtensionActive && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100/50 backdrop-blur-[1px]">
          <span className="bg-white px-3 py-1 rounded-full shadow text-xs font-medium text-gray-500">
            Extension Disabled
          </span>
        </div>
      )} */}
    </div>
  );

  if (isPopupMode) {
    return <ControlPanel />;
  }

  return (
    <div className="relative min-h-screen">
      {/* Floating Control Panel for Demo Mode */}
      <div className="fixed top-4 right-4 z-50 transform transition-transform">
         <ControlPanel />
      </div>

      {/* The "Website" Content */}
      <div className={isExtensionActive ? "" : "grayscale-[0.5]"}>
        <DemoPage renderPrice={renderInteractivePrice} />
      </div>

    </div>
  );
};

export default App;