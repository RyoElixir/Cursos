import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';

// Test Publishable Key
const stripePromise = loadStripe("pk_test_TYooMQauvdEDq54NiTphI7jx");

const CheckoutForm = ({ course, user }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [message, setMessage] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!stripe || !elements) {
            return;
        }

        setIsLoading(true);

        const { error } = await stripe.confirmPayment({
            elements,
            confirmParams: {
                // In this demo, we handle redirect manually or inline if successful without redirect
                // However, confirmPayment usually redirects.
                return_url: window.location.origin + "/dashboard",
            },
            redirect: "if_required"
        });

        if (error) {
            setMessage(error.message);
            setIsLoading(false);
        } else {
            // Payment succeeded!
            // The webhook will handle enrollment.
            navigate('/dashboard?payment_success=true');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-3">Información de Pago</h3>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <div className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-gray-500">
                    {user?.email}
                </div>
            </div>

            <PaymentElement />

            {message && (
                <div className="mt-4 p-3 bg-red-50 text-red-700 rounded text-sm">
                    {message}
                </div>
            )}

            <button
                disabled={isLoading || !stripe || !elements}
                id="submit"
                className={`w-full flex justify-center py-4 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors mt-6 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
                {isLoading ? "Procesando..." : `Pagar $${course.price.toFixed(2)}`}
            </button>

            <p className="text-center text-xs text-gray-400 mt-4">
                Transacción segura procesada por Stripe.
            </p>
        </form>
    );
};

const Checkout = () => {
    const { user, loading: authLoading } = useContext(AuthContext);
    const navigate = useNavigate();
    const [clientSecret, setClientSecret] = useState("");
    const [course, setCourse] = useState(null);
    const [error, setError] = useState(null);

    // Hardcoded course ID 1
    const courseId = 1;

    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
            return;
        }

        const initializeCheckout = async () => {
            try {
                // 1. Get Course Details
                const courseRes = await axios.get('http://localhost:8000/courses');
                const foundCourse = courseRes.data.find(c => c.id === courseId);

                if (!foundCourse) {
                    setError("Curso no encontrado.");
                    return;
                }
                setCourse(foundCourse);

                // 2. Create Payment Intent
                // Note: We need a backend endpoint that accepts user info or context. 
                // The current backend endpoint relies on auth token which axios sends automatically if configured, 
                // but just in case, ensure we are logged in.
                const intentRes = await axios.post("http://localhost:8000/create-payment-intent", {
                    course_id: courseId
                });
                setClientSecret(intentRes.data.clientSecret);

            } catch (err) {
                console.error(err);
                setError("No se pudo iniciar el proceso de pago. Verifica que el servidor esté corriendo.");
            }
        };

        if (user) {
            initializeCheckout();
        }
    }, [user, authLoading, navigate]);

    if (authLoading) return <div className="flex justify-center items-center h-screen">Cargando...</div>;

    if (error) {
        return (
            <div className="flex justify-center items-center h-screen flex-col">
                <p className="text-red-500 mb-4">{error}</p>
                <button onClick={() => navigate('/')} className="text-blue-500 underline">Volver al inicio</button>
            </div>
        );
    }

    if (!clientSecret || !course) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <div className="spinner-border animate-spin inline-block w-8 h-8 border-4 rounded-full border-t-primary border-gray-200"></div>
                <span className="ml-2 text-gray-500">Iniciando pago seguro...</span>
            </div>
        );
    }

    const options = {
        clientSecret,
        appearance: {
            theme: 'stripe',
        },
    };

    return (
        <div className="min-h-screen bg-white flex flex-col md:flex-row">
            {/* Left Column: Summary */}
            <div className="w-full md:w-5/12 bg-gray-50 p-6 md:p-12 border-r border-gray-200 order-1 md:order-2">
                <div className="max-w-md mx-auto">
                    <h2 className="text-xl font-medium text-gray-500 mb-6">Resumen del Pedido</h2>

                    <div className="flex items-start mb-6">
                        <div className="w-20 h-20 bg-gray-200 rounded-md overflow-hidden flex-shrink-0">
                            <div className="w-full h-full flex items-center justify-center text-2xl">🎓</div>
                        </div>
                        <div className="ml-4">
                            <h3 className="font-bold text-gray-900 text-lg">{course.title}</h3>
                            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{course.description}</p>
                        </div>
                    </div>

                    <div className="border-t border-gray-200 py-4 space-y-2">
                        <div className="flex justify-between text-gray-600">
                            <span>Subtotal</span>
                            <span>${course.price.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="border-t border-gray-200 pt-4 flex justify-between items-center">
                        <span className="font-bold text-xl text-gray-900">Total a pagar</span>
                        <span className="font-bold text-2xl text-gray-900">${course.price.toFixed(2)}</span>
                    </div>
                </div>
            </div>

            {/* Right Column: Stripe Elements */}
            <div className="w-full md:w-7/12 bg-white p-6 md:p-12 order-2 md:order-1">
                <div className="max-w-lg mx-auto">
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">Checkout</h1>
                        <p className="text-gray-500">Completa tu compra de forma segura.</p>
                    </div>

                    <Elements options={options} stripe={stripePromise}>
                        <CheckoutForm course={course} user={user} />
                    </Elements>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
