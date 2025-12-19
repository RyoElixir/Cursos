import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const { user, loading: authLoading } = useContext(AuthContext);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get('payment_success') || params.get('payment_intent_client_secret')) {
            setShowSuccess(true);
            // Clean URL
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }, []);

    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
            return;
        }

        if (user) {
            const fetchCourses = async () => {
                try {
                    const res = await axios.get('http://localhost:8000/my-courses');
                    setCourses(res.data);
                } catch (error) {
                    console.error("Error fetching courses", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchCourses();
        }
    }, [user, authLoading, navigate]);

    if (authLoading || (loading && user)) return <p className="text-center mt-10">Cargando...</p>;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            {showSuccess && (
                <div className="mb-8 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative" role="alert">
                    <strong className="font-bold">¡Pago Exitoso! </strong>
                    <span className="block sm:inline">Tu inscripción se está procesando. Si no ves el curso aún, recarga la página en unos segundos (Webhook delay).</span>
                    <span className="absolute top-0 bottom-0 right-0 px-4 py-3" onClick={() => setShowSuccess(false)}>
                        <svg className="fill-current h-6 w-6 text-green-500" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><title>Close</title><path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z" /></svg>
                    </span>
                </div>
            )}
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Mis Cursos</h1>

            {courses.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-lg shadow">
                    <p className="text-xl text-gray-500">No tienes cursos inscritos aún.</p>
                    <button onClick={() => navigate('/')} className="mt-4 text-primary hover:text-blue-700 font-medium">
                        Explorar cursos
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.map(course => (
                        <div key={course.id} className="bg-white rounded-lg shadow overflow-hidden">
                            <div className="h-4 bg-primary"></div>
                            <div className="p-6">
                                <h3 className="text-xl font-bold text-text mb-2">{course.title}</h3>
                                <p className="text-gray-500 mb-4 text-sm">{course.description}</p>
                                <button
                                    onClick={() => navigate(`/course/${course.id}`)}
                                    className="w-full bg-primary text-white py-2 rounded hover:bg-blue-700 transition"
                                >
                                    Continuar Aprendiendo
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Dashboard;
