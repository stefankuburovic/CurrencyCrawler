# Currency Crawler

A Chrome extension that automatically detects prices on any website and converts them to your preferred currency in real-time. No more manual calculations or currency converter tabs—just browse and see prices in your currency instantly.

## Features

- 🔍 **Automatic Price Detection**: Scans web pages to find prices in various formats (e.g., `$100`, `50 EUR`, `£75.99`)
- 💱 **Real-time Conversion**: Converts prices using up-to-date exchange rates
- 🌍 **Multi-currency Support**: Supports 150+ currencies including USD, EUR, GBP, JPY, CAD, AUD, RSD, and many more
- 🎨 **Interactive Price Display**: Click on any converted price to change the target currency
- 📋 **Copy to Clipboard**: Easily copy converted prices with one click
- ⚙️ **Customizable Settings**: 
  - Set a global target currency
  - Choose between symbol (`$`) or code (`USD`) display format
  - Enable/disable the extension
- 🌐 **Multi-language Support**: Available in 20+ languages
- 🚀 **Lightweight & Fast**: Minimal performance impact, works seamlessly in the background

## Installation

### From Chrome Web Store
*(Coming soon)*

### Manual Installation (Development)

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/currency-crawler.git
   cd currency-crawler
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the extension**
   ```bash
   npm run build
   ```

4. **Load the extension in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in the top right)
   - Click "Load unpacked"
   - Select the `dist` folder from this project

## Development

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build the extension for production (outputs to `dist/`)
- `npm run preview` - Preview the production build locally

### Project Structure

```
currency-crawler/
├── public/              # Static assets and manifest
│   ├── assets/         # Extension icons
│   ├── _locales/       # i18n translation files
│   ├── content.js      # Content script (runs on web pages)
│   └── manifest.json   # Extension manifest
├── components/         # React components
│   ├── DemoPage.tsx    # Demo page component
│   └── InteractivePrice.tsx  # Price conversion UI component
├── services/           # Business logic
│   └── currencyService.ts  # Currency conversion service
├── App.tsx             # Main React app component
├── index.tsx           # React entry point
├── types.ts            # TypeScript type definitions
├── constants.ts        # Exchange rates and currency symbols
└── vite.config.ts      # Vite configuration
```

### How It Works

1. **Content Script**: The `content.js` file runs on every page and:
   - Scans the DOM for price patterns using regex
   - Identifies currency symbols and codes
   - Replaces detected prices with interactive conversion widgets
   - Listens for settings changes from the popup

2. **Popup UI**: The React-based popup (`App.tsx`) allows users to:
   - Set a global target currency
   - Choose display format (symbol or code)
   - Enable/disable the extension
   - Refresh exchange rates

3. **Exchange Rates**: The extension fetches real-time exchange rates from `api.exchangerate.host` and falls back to static rates if the API is unavailable.

## Usage

1. **Set Your Target Currency**
   - Click the extension icon in Chrome
   - Select your preferred currency from the dropdown
   - Choose display format (Symbol or Code)

2. **Browse the Web**
   - Visit any website with prices
   - Prices are automatically detected and converted
   - Click on any converted price to change it to a different currency

3. **Copy Prices**
   - Hover over a converted price
   - Click the copy icon to copy the converted amount to clipboard

## Permissions

The extension requires the following permissions:

- **`activeTab`**: To access the current tab when you interact with the extension
- **`storage`**: To save your preferences (target currency, display format)
- **`scripting`**: To inject the content script that detects and converts prices
- **`host_permissions`**: To access all websites (prices can appear anywhere)

**Privacy Note**: The extension does not collect, store, or transmit any personal data. All processing happens locally in your browser.

## Supported Currencies

The extension supports 150+ currencies including:

- Major currencies: USD, EUR, GBP, JPY, CAD, AUD, CHF, CNY
- European: RSD, NOK, SEK, DKK, PLN, CZK, HUF, RON
- Asian: INR, KRW, THB, SGD, MYR, PHP, IDR
- And many more...

See `public/content.js` for the complete list.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you encounter any issues or have suggestions, please:
- Open an issue on GitHub
- Contact: stefankuburovic1990@gmail.com

## Acknowledgments

- Exchange rate data provided by [exchangerate.host](https://exchangerate.host)
- Built with React, TypeScript, and Vite
- UI components styled with Tailwind CSS

---

Made with ❤️ for global shoppers and travelers
