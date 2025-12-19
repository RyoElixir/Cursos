import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const PricingCard = ({ title, description, price, features, isRecommended }) => {
  const [isGift, setIsGift] = useState(false);
  const navigate = useNavigate();

  return (
    <div className={`relative bg-white rounded-lg shadow-lg border-2 flex flex-col ${isRecommended ? 'border-primary ring-2 ring-primary ring-opacity-50' : 'border-gray-100'}`}>
      {isRecommended && (
        <div className="absolute top-0 inset-x-0 transform -translate-y-1/2 flex justify-center">
          <span className="bg-accent text-white px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wide shadow-sm">
            Oferta Navideña
          </span>
        </div>
      )}

      <div className="p-8 flex-1 flex flex-col items-center text-center">
        <h3 className="text-3xl font-bold text-text mb-4">{title}</h3>
        <p className="text-gray-500 mb-8 max-w-xs">{description}</p>

        <div className="mb-8">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <span className="text-gray-400 line-through text-md">$199 USD</span>
            <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-0.5 rounded">AHORRA 50%</span>
          </div>
          <div className="flex items-baseline justify-center">
            <span className="text-5xl font-extrabold text-primary">{price}</span>
            <span className="text-gray-500 ml-1 text-xl">USD</span>
          </div>
        </div>

        {/* Gift Toggle */}
        <div className="flex bg-gray-100 p-1 rounded-lg mb-8 w-full max-w-xs">
          <button
            onClick={() => setIsGift(false)}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${!isGift ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Para Mí
          </button>
          <button
            onClick={() => setIsGift(true)}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${isGift ? 'bg-accent text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Regalar 🎁
          </button>
        </div>

        <button
          onClick={() => navigate('/checkout')}
          className={`w-full py-4 px-6 rounded-md font-bold text-white text-lg shadow-lg transition-transform transform hover:scale-105 mb-8 
            ${isGift ? 'bg-accent hover:bg-red-600' : 'bg-primary hover:bg-blue-700'}`}
        >
          {isGift ? 'Comprar Regalo Ahora' : 'Inscribirme Ahora'}
        </button>

        <ul className="space-y-4 text-left w-full max-w-xs">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start">
              <svg className="h-6 w-6 text-green-500 mr-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-gray-700 font-medium">{feature}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default PricingCard;
