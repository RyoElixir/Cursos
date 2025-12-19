import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    return (
        <nav className="bg-primary shadow-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <Link to="/" className="flex items-center space-x-2">
                        <span className="text-2xl">⚽</span>
                        <span className="text-white font-bold text-xl tracking-wider">
                            ARBITRAJE USA
                        </span>
                    </Link>
                    <div className="hidden md:block">
                        <div className="ml-10 flex items-center space-x-4">
                            {user ? (
                                <>
                                    <span className="text-gray-300 text-sm">Hola, {user.email}</span>
                                    {user.is_admin && (
                                        <Link to="/admin" className="text-yellow-300 hover:text-yellow-100 px-3 py-2 rounded-md text-sm font-bold border border-yellow-300 mr-2">
                                            Panel Admin
                                        </Link>
                                    )}
                                    <Link to="/dashboard" className="text-gray-200 hover:text-white px-3 py-2 rounded-md text-sm font-medium">
                                        Mis Cursos
                                    </Link>
                                    <button
                                        onClick={() => { logout(); navigate('/'); }}
                                        className="bg-red-600 text-white hover:bg-red-700 px-4 py-2 rounded-md text-sm font-bold transition-colors"
                                    >
                                        Salir
                                    </button>
                                </>
                            ) : (
                                <>
                                    <span className="text-gray-300 text-sm italic mr-4">¿Preguntas? Soporte 24/7</span>
                                    <Link to="/login" className="bg-white text-primary hover:bg-gray-100 px-4 py-2 rounded-md text-sm font-bold transition-colors">
                                        Acceso Alumnos
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
