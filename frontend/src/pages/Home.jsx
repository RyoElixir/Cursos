import React from 'react';
import Hero from '../components/Hero';
import PricingCard from '../components/PricingCard';
import { useNavigate } from 'react-router-dom';

const Home = () => {
    const navigate = useNavigate();

    const courseProduct = {
        title: 'Certificación Oficial de Árbitro',
        description: 'El programa completo para arbitrar en ligas juveniles y amateur de EE.UU.',
        price: '$99',
        features: [
            'Módulos teóricos 100% online',
            'Examen de certificación incluido',
            'Insignia digital oficial',
            'Acceso a bolsa de trabajo',
            'Soporte prioritario 24/7'
        ],
        isRecommended: true,
        onButtonClick: () => navigate('/checkout')
    };

    return (
        <>
            <Hero />

            {/* Features Section */}
            <div className="py-24 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <h2 className="text-base text-primary font-semibold tracking-wide uppercase">Beneficios</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                            ¿Por qué elegir este curso?
                        </p>
                    </div>

                    <div className="mt-16">
                        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
                            <div className="flex flex-col items-center text-center">
                                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-blue-100 text-primary text-3xl mb-4">
                                    📚
                                </div>
                                <h3 className="text-lg leading-6 font-medium text-gray-900">100% Online y Flexible</h3>
                                <p className="mt-2 text-base text-gray-500">
                                    Estudia desde casa, a tu propio ritmo. Acceso de por vida al material para que repases cuando quieras.
                                </p>
                            </div>

                            <div className="flex flex-col items-center text-center">
                                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-green-100 text-green-600 text-3xl mb-4">
                                    🏆
                                </div>
                                <h3 className="text-lg leading-6 font-medium text-gray-900">Certificación Oficial</h3>
                                <p className="mt-2 text-base text-gray-500">
                                    Al aprobar el examen, recibirás un certificado válido para postular a ligas locales y torneos.
                                </p>
                            </div>

                            <div className="flex flex-col items-center text-center">
                                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-purple-100 text-purple-600 text-3xl mb-4">
                                    💼
                                </div>
                                <h3 className="text-lg leading-6 font-medium text-gray-900">Salida Laboral</h3>
                                <p className="mt-2 text-base text-gray-500">
                                    Te conectamos con organizadores de torneos que buscan árbitros calificados constantemente.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Testimonials */}
            <div className="bg-gray-50 py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-extrabold text-center text-gray-900 mb-12">
                        Lo que dicen nuestros graduados
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                            <p className="text-gray-600 italic mb-4">
                                "Gracias a este curso pude dirigir mi primer partido oficial en solo 3 semanas. La plataforma es muy fácil de usar."
                            </p>
                            <div className="flex items-center">
                                <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center font-bold text-gray-600">CR</div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-gray-900">Carlos Rodríguez</p>
                                    <p className="text-sm text-gray-500">Árbitro Amateur, Miami</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                            <p className="text-gray-600 italic mb-4">
                                "La sección de análisis de jugadas es increíble. Me ayudó a entender el criterio arbitral moderno. Muy recomendado."
                            </p>
                            <div className="flex items-center">
                                <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center font-bold text-gray-600">MG</div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-gray-900">María González</p>
                                    <p className="text-sm text-gray-500">Árbitro Juvenil, Texas</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Pricing Section */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24" id="precios">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                        Comienza tu carrera hoy
                    </h2>
                    <p className="mt-4 text-xl text-gray-500">
                        Invierte en tu futuro con nuestro programa todo incluido.
                    </p>
                </div>

                <div className="flex justify-center">
                    <div className="w-full max-w-lg">
                        <PricingCard {...courseProduct} />
                    </div>
                </div>
            </main>
        </>
    );
};

export default Home;
