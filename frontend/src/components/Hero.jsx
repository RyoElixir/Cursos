import React from 'react';

const Hero = () => {
  return (
    <div className="relative bg-gray-900 overflow-hidden min-h-[600px] flex items-center">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src="/hero-referee.png"
          alt="Referee Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black opacity-60"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white z-10">
        <h1 className="text-4xl tracking-tight font-extrabold sm:text-5xl md:text-6xl mb-6 drop-shadow-lg">
          <span className="block">Conviértete en Arbitro Certificado</span>
          <span className="block text-primary text-blue-400">Liga Oficial de EE.UU.</span>
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-200 drop-shadow-md">
          Domina las reglas, controla el juego. El curso definitivo para obtener tu certificación oficial antes de la próxima temporada.
        </p>
        <div className="mt-8 flex justify-center space-x-4">
          <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-red-600/90 text-white backdrop-blur-sm border border-red-500 shadow-lg animate-pulse">
            ⌛ ¡Oferta Limitada de Navidad!
          </span>
        </div>
        <div className="mt-10 max-w-md mx-auto sm:flex sm:justify-center">
          <div className="rounded-md shadow">
            <a href="#precios" className="w-full flex items-center justify-center px-8 py-4 border border-transparent text-lg font-bold rounded-md text-white bg-primary hover:scale-105 transition-transform duration-200 shadow-xl">
              Comprar Curso Ahora
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
