import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

const CourseViewer = () => {
    const { user, loading: authLoading } = useContext(AuthContext);
    const { id } = useParams();
    const navigate = useNavigate();

    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeLessonIndex, setActiveLessonIndex] = useState(0);
    const [completedLessons, setCompletedLessons] = useState([]);

    // Quiz State
    const [showQuiz, setShowQuiz] = useState(false);
    const [quizQuestions, setQuizQuestions] = useState([]);
    const [quizAnswers, setQuizAnswers] = useState({}); // { questionId: optionId }
    const [quizResult, setQuizResult] = useState(null); // { passed: bool, score: int, total: int }

    // Load progress
    useEffect(() => {
        const savedProgress = localStorage.getItem(`course_progress_${id}`);
        if (savedProgress) {
            setCompletedLessons(JSON.parse(savedProgress));
        }
    }, [id]);

    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
            return;
        }

        if (user) {
            const fetchCourseData = async () => {
                try {
                    const enrollRes = await axios.get('http://localhost:8000/my-courses');
                    const isEnrolled = enrollRes.data.some(c => c.id === parseInt(id));

                    if (!isEnrolled && !user.is_admin) {
                        alert("No tienes acceso a este curso.");
                        navigate('/dashboard');
                        return;
                    }

                    const courseRes = await axios.get(`http://localhost:8000/courses/${id}`);
                    setCourse(courseRes.data);
                } catch (error) {
                    console.error("Error fetching course", error);
                    navigate('/dashboard');
                } finally {
                    setLoading(false);
                }
            };
            fetchCourseData();
        }
    }, [user, authLoading, id, navigate]);

    const markAsCompleted = () => {
        if (!course || !course.lessons.length) return;

        const currentLessonId = course.lessons[activeLessonIndex].id;
        if (!completedLessons.includes(currentLessonId)) {
            const newCompleted = [...completedLessons, currentLessonId];
            setCompletedLessons(newCompleted);
            localStorage.setItem(`course_progress_${id}`, JSON.stringify(newCompleted));
        }

        if (activeLessonIndex < course.lessons.length - 1) {
            setActiveLessonIndex(prev => prev + 1);
        } else {
            // End of lessons, suggest quiz
            // Only if quiz exists
            // We can fetch quiz now or check if it exists (backend logic)
            // For now, let's just show a "Take Exam" button if we are at the end
        }
    };

    const handleStartQuiz = async () => {
        try {
            const res = await axios.get(`http://localhost:8000/courses/${id}/quiz`);
            if (res.data.length === 0) {
                alert("Este curso no tiene examen asignado.");
                return;
            }
            setQuizQuestions(res.data);
            setShowQuiz(true);
        } catch (error) {
            console.error(error);
            alert("Error cargando el examen.");
        }
    };

    const handleSubmitQuiz = async () => {
        try {
            const res = await axios.post(`http://localhost:8000/courses/${id}/submit-exam`, {
                answers: quizAnswers
            });
            setQuizResult(res.data);
        } catch (error) {
            console.error(error);
            alert("Error enviando examen.");
        }
    };

    if (authLoading || loading) return (
        <div className="flex justify-center items-center h-screen bg-gray-50">
            <div className="spinner-border animate-spin inline-block w-8 h-8 border-4 rounded-full border-t-primary border-gray-200"></div>
        </div>
    );

    if (!course) return <div>Curso no encontrado</div>;

    const lessons = course.lessons || [];
    const activeLesson = lessons[activeLessonIndex];
    const progressPercentage = lessons.length > 0 ? Math.round((completedLessons.length / lessons.length) * 100) : 0;
    const isCourseCompleted = lessons.length > 0 && completedLessons.length === lessons.length;

    return (
        <div className="flex flex-col md:flex-row h-screen bg-gray-100 font-sans">
            {/* Sidebar */}
            <div className="w-full md:w-80 bg-white border-r border-gray-200 flex flex-col h-full z-10 shadow-lg">
                <div className="p-6 border-b border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-gray-800">Contenido</h2>
                        <button onClick={() => navigate('/dashboard')} className="text-xs text-gray-500 hover:text-primary transition">
                            ✕ Salir
                        </button>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
                        <div className="bg-green-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progressPercentage}%` }}></div>
                    </div>
                    <p className="text-xs text-gray-500 text-right">{progressPercentage}% Completado</p>
                </div>

                <div className="overflow-y-auto flex-1">
                    <ul>
                        {lessons.length === 0 ? (
                            <li className="p-4 text-sm text-gray-500">No hay lecciones aún.</li>
                        ) : (
                            lessons.map((lesson, index) => {
                                const isActive = !showQuiz && activeLessonIndex === index;
                                const isCompleted = completedLessons.includes(lesson.id);

                                return (
                                    <li
                                        key={lesson.id}
                                        onClick={() => { setActiveLessonIndex(index); setShowQuiz(false); }}
                                        className={`p-4 border-b border-gray-50 cursor-pointer transition-all duration-200 flex items-center justify-between
                                            ${isActive ? 'bg-blue-50 border-l-4 border-l-primary' : 'hover:bg-gray-50 border-l-4 border-l-transparent'}
                                        `}
                                    >
                                        <div className="flex items-center space-x-3 overflow-hidden">
                                            <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs border
                                                ${isCompleted ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300 text-gray-400'}`}>
                                                {isCompleted ? '✓' : index + 1}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className={`text-sm font-medium truncate w-48 ${isActive ? 'text-primary' : 'text-gray-700'}`}>
                                                    {lesson.title}
                                                </span>
                                            </div>
                                        </div>
                                        {isActive && <span className="text-primary text-xs">▶</span>}
                                    </li>
                                );
                            })
                        )}
                        {isCourseCompleted && (
                            <li
                                onClick={handleStartQuiz}
                                className={`p-4 border-b border-gray-50 cursor-pointer transition-all duration-200 flex items-center justify-between
                                    ${showQuiz ? 'bg-purple-50 border-l-4 border-l-purple-600' : 'hover:bg-gray-50 border-l-4 border-l-transparent'}
                                `}
                            >
                                <div className="flex items-center space-x-3">
                                    <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs border border-purple-500 text-purple-600 bg-white">
                                        ★
                                    </div>
                                    <span className={`text-sm font-bold ${showQuiz ? 'text-purple-700' : 'text-gray-800'}`}>Examen Final</span>
                                </div>
                            </li>
                        )}
                    </ul>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 flex flex-col h-full overflow-hidden relative">
                <div className="bg-white shadow-sm p-4 border-b border-gray-200 flex justify-between items-center z-10">
                    <h1 className="text-xl font-bold text-gray-800 truncate">
                        {showQuiz ? 'Examen Final' : (activeLesson ? activeLesson.title : course.title)}
                    </h1>
                    {!showQuiz && (
                        <div className="flex space-x-2">
                            <button
                                onClick={() => activeLessonIndex > 0 && setActiveLessonIndex(prev => prev - 1)}
                                disabled={activeLessonIndex === 0}
                                className="px-3 py-1 text-sm border rounded hover:bg-gray-50 disabled:opacity-50"
                            >
                                Anterior
                            </button>
                            <button
                                onClick={markAsCompleted}
                                disabled={!lessons.length}
                                className="px-3 py-1 text-sm bg-primary text-white rounded hover:bg-blue-700 shadow-sm disabled:opacity-50"
                            >
                                {activeLesson && completedLessons.includes(activeLesson.id)
                                    ? (activeLessonIndex < lessons.length - 1 ? 'Siguiente Lección' : 'Ir al Examen')
                                    : 'Completar y Continuar'}
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-gray-50">
                    <div className="max-w-4xl mx-auto">
                        {showQuiz ? (
                            <div className="bg-white p-8 rounded-lg shadow-lg border border-gray-200">
                                {!quizResult ? (
                                    <>
                                        <h2 className="text-2xl font-bold mb-6 text-gray-900 border-b pb-4">Examen: {course.title}</h2>
                                        <div className="space-y-8">
                                            {quizQuestions.map((q, idx) => (
                                                <div key={q.id} className="p-4 bg-gray-50 rounded-lg">
                                                    <p className="font-semibold text-lg mb-4 text-gray-800">{idx + 1}. {q.text}</p>
                                                    <div className="space-y-2">
                                                        {q.options.map(opt => (
                                                            <label key={opt.id} className="flex items-center space-x-3 cursor-pointer p-2 hover:bg-white rounded border border-transparent hover:border-gray-200 transition">
                                                                <input
                                                                    type="radio"
                                                                    name={`q-${q.id}`}
                                                                    value={opt.id}
                                                                    checked={quizAnswers[q.id] === opt.id} // Note: options from backend are numbers? Assuming IDs.
                                                                    onChange={() => setQuizAnswers({ ...quizAnswers, [q.id]: opt.id })}
                                                                    className="w-4 h-4 text-primary focus:ring-primary"
                                                                />
                                                                <span className="text-gray-700">{opt.text}</span>
                                                            </label>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="mt-8 pt-6 border-t">
                                            <button
                                                onClick={handleSubmitQuiz}
                                                className="w-full md:w-auto px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition shadow-md"
                                            >
                                                Enviar Examen
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center py-10">
                                        <div className="text-6xl mb-4">{quizResult.passed ? '🎉' : '😕'}</div>
                                        <h2 className="text-3xl font-bold mb-2 text-gray-900">{quizResult.passed ? '¡Aprobado!' : 'No Aprobado'}</h2>
                                        <p className="text-lg text-gray-600 mb-6">Tu puntuación: <span className="font-bold">{quizResult.score}</span> / {quizResult.total}</p>

                                        {quizResult.passed ? (
                                            <div className="bg-green-50 border border-green-200 rounded-lg p-6 inline-block max-w-md">
                                                <h3 className="font-bold text-green-800 mb-2">¡Felicitaciones!</h3>
                                                <p className="text-green-700 mb-4">Has completado el curso exitosamente. Aquí está tu certificado.</p>
                                                <button className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-medium">
                                                    ⬇ Descargar Certificado
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => setQuizResult(null)}
                                                className="px-6 py-2 bg-gray-800 text-white rounded hover:bg-gray-900"
                                            >
                                                Intentar de nuevo
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        ) : (
                            activeLesson ? (
                                <>
                                    <div className="bg-black rounded-xl shadow-2xl overflow-hidden aspect-video relative group">
                                        <iframe
                                            src={activeLesson.video_url}
                                            className="w-full h-full"
                                            frameBorder="0"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                            title={activeLesson.title}
                                        ></iframe>
                                    </div>
                                    <div className="mt-8 bg-white p-8 rounded-lg shadow-sm border border-gray-100">
                                        <h3 className="text-xl font-bold text-gray-900 mb-4">Descripción</h3>
                                        <div className="prose prose-blue max-w-none text-gray-600">
                                            <p>{activeLesson.description}</p>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="text-center py-20 text-gray-500">
                                    <p>Este curso no tiene contenido disponible aún.</p>
                                </div>
                            )
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CourseViewer;
