import React from 'react';
import { Product } from '../types';

const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Vintage Film Camera",
    description: "Mint condition 35mm film camera. Perfect for street photography enthusiasts.",
    originalPriceString: "$249.99",
    image: "https://picsum.photos/400/300?random=1"
  },
  {
    id: 2,
    name: "Leather Weekend Bag",
    description: "Handcrafted Italian leather bag. Durable, stylish, and ready for any adventure.",
    originalPriceString: "180 EUR",
    image: "https://picsum.photos/400/300?random=2"
  },
  {
    id: 3,
    name: "Wireless Noise-Canceling Headphones",
    description: "Immersive sound quality with 30-hour battery life.",
    originalPriceString: "299 USD",
    image: "https://picsum.photos/400/300?random=3"
  },
  {
    id: 4,
    name: "Ceramic Coffee Set",
    description: "Minimalist ceramic set including 4 cups and a pouring jug.",
    originalPriceString: "8500 RSD",
    image: "https://picsum.photos/400/300?random=4"
  },
  {
    id: 5,
    name: "Smart Watch Series 5",
    description: "Track your fitness and stay connected on the go.",
    originalPriceString: "£320.50",
    image: "https://picsum.photos/400/300?random=5"
  },
  {
    id: 6,
    name: "Mechanical Keyboard",
    description: "Tactile switches with RGB backlighting for the ultimate typing experience.",
    originalPriceString: "15000 JPY",
    image: "https://picsum.photos/400/300?random=6"
  }
];

interface DemoPageProps {
  renderPrice: (priceString: string) => React.ReactNode;
}

const DemoPage: React.FC<DemoPageProps> = ({ renderPrice }) => {
  return (
    <div className="bg-white min-h-screen">
      {/* Fake Navbar */}
      <nav className="border-b border-gray-200 bg-white sticky top-0 z-10 opacity-95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex-shrink-0 flex items-center">
              <span className="font-bold text-xl text-gray-900">ShopWorld</span>
            </div>
            <div className="hidden sm:flex space-x-8 text-sm font-medium text-gray-500">
              <span className="text-gray-900 border-b-2 border-indigo-600 px-1 pt-1">New Arrivals</span>
              <span className="hover:text-gray-900 cursor-pointer px-1 pt-1">Electronics</span>
              <span className="hover:text-gray-900 cursor-pointer px-1 pt-1">Accessories</span>
              <span className="hover:text-gray-900 cursor-pointer px-1 pt-1">Sale</span>
            </div>
            <div className="flex items-center space-x-4">
               <div className="w-8 h-8 rounded-full bg-gray-200"></div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="bg-indigo-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Global Finds, Local Prices
          </h1>
          <p className="mt-6 text-xl text-indigo-200 max-w-3xl mx-auto">
            Browse our curated collection of items from around the world. Prices are listed in their local currency.
            <br/><span className="text-sm opacity-75">(Try enabling the extension to convert them!)</span>
          </p>
        </div>
      </div>

      {/* Product Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 mb-6">Trending Products</h2>
        
        <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-8">
          {PRODUCTS.map((product) => (
            <div key={product.id} className="group relative bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-lg transition-shadow duration-300">
              <div className="aspect-w-4 aspect-h-3 bg-gray-200 group-hover:opacity-75 overflow-hidden h-64">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">
                      <a href="#">
                        <span aria-hidden="true" className="absolute inset-0" />
                        {product.name}
                      </a>
                    </h3>
                    <p className="mt-1 text-sm text-gray-500 line-clamp-2">{product.description}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-xl font-bold text-gray-900 z-20 relative">
                     {/* This is where we inject our crawler logic */}
                     {renderPrice(product.originalPriceString)}
                  </div>
                  <button className="z-20 relative bg-gray-900 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Text Heavy Section to demonstrate parsing in paragraphs */}
        <div className="mt-20 prose prose-indigo mx-auto text-gray-500">
          <h3 className="text-xl font-bold text-gray-900">Shipping Costs & Information</h3>
          <p>
            Standard shipping is available globally. For orders to the US, a flat fee of {renderPrice("15 USD")} applies. 
            European customers enjoy a reduced rate of {renderPrice("10 EUR")}. 
            If you are ordering from Serbia, local delivery is only {renderPrice("350 RSD")}.
          </p>
          <p>
             Express shipping is available for {renderPrice("45.00 USD")} worldwide, guaranteeing delivery within 3 business days.
          </p>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-20 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-400">
          &copy; 2024 ShopWorld Demo. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default DemoPage;
