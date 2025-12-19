import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const { user, loading: authLoading } = useContext(AuthContext);
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [refresh, setRefresh] = useState(false);
    const [activeTab, setActiveTab] = useState('courses'); // courses, content, quiz

    // Create Course State
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState(99);
    const [image, setImage] = useState('https://via.placeholder.com/300');
    const [courseMessage, setCourseMessage] = useState(null);

    // Selected Course for Management
    const [selectedCourse, setSelectedCourse] = useState(null);

    // Add Lesson State
    const [lessonTitle, setLessonTitle] = useState('');
    const [lessonDesc, setLessonDesc] = useState('');
    const [lessonUrl, setLessonUrl] = useState('');
    const [lessonMessage, setLessonMessage] = useState(null);

    // Add Question State
    const [questionText, setQuestionText] = useState('');
    const [options, setOptions] = useState([
        { text: '', is_correct: false },
        { text: '', is_correct: false }
    ]);
    const [quizMessage, setQuizMessage] = useState(null);

    useEffect(() => {
        if (!authLoading && (!user || !user.is_admin)) {
            navigate('/');
        }
    }, [user, authLoading, navigate]);

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const res = await axios.get('http://localhost:8000/courses');
                setCourses(res.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchCourses();
    }, [authLoading, refresh]);

    const handleCreateCourse = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8000/courses', {
                title,
                description,
                price,
                image_url: image
            });
            setCourseMessage('Curso creado exitosamente');
            setTitle('');
            setDescription('');
            setRefresh(prev => !prev);
        } catch (error) {
            setCourseMessage('Error al crear curso');
        }
    };

    const handleAddLesson = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8000/lessons', {
                course_id: selectedCourse.id,
                title: lessonTitle,
                description: lessonDesc,
                video_url: lessonUrl
            });
            setLessonMessage(`Lección agregada a "${selectedCourse.title}"`);
            setLessonTitle('');
            setLessonDesc('');
            setLessonUrl('');
        } catch (error) {
            setLessonMessage('Error al agregar lección');
        }
    };

    const handleOptionChange = (index, field, value) => {
        const newOptions = [...options];
        newOptions[index][field] = value;
        setOptions(newOptions);
    };

    const addOption = () => {
        setOptions([...options, { text: '', is_correct: false }]);
    };

    const handleAddQuestion = async (e) => {
        e.preventDefault();
        // Validate correct option exists
        if (!options.some(o => o.is_correct)) {
            setQuizMessage("Debe marcar al menos una opción correcta");
            return;
        }

        try {
            await axios.post('http://localhost:8000/questions', {
                course_id: selectedCourse.id,
                text: questionText,
                options: options
            });
            setQuizMessage('Pregunta agregada al examen');
            setQuestionText('');
            setOptions([
                { text: '', is_correct: false },
                { text: '', is_correct: false }
            ]);
        } catch (error) {
            setQuizMessage('Error al agregar pregunta');
        }
    };

    if (authLoading) return <div>Cargando...</div>;

    return (
        <div className="max-w-7xl mx-auto py-10 px-4">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Panel de Administración</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Sidebar / Course List */}
                <div className="bg-white shadow rounded-lg p-6 lg:col-span-1 h-fit">
                    <h2 className="text-xl font-bold mb-4">Cursos</h2>
                    <ul className="space-y-2 max-h-[600px] overflow-y-auto">
                        <li
                            className={`p-3 rounded cursor-pointer border ${!selectedCourse ? 'bg-green-50 border-green-500' : 'hover:bg-gray-50'}`}
                            onClick={() => setSelectedCourse(null)}
                        >
                            + Crear Nuevo Curso
                        </li>
                        {courses.map(course => (
                            <li
                                key={course.id}
                                onClick={() => { setSelectedCourse(course); setLessonMessage(null); setQuizMessage(null); }}
                                className={`p-3 rounded cursor-pointer border ${selectedCourse?.id === course.id ? 'bg-blue-50 border-blue-500' : 'hover:bg-gray-50'}`}
                            >
                                <div className="font-medium">{course.title}</div>
                                <div className="text-xs text-gray-500">${course.price}</div>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Main Content Area */}
                <div className="bg-white shadow rounded-lg p-6 lg:col-span-2">
                    {!selectedCourse ? (
                        <div>
                            <h2 className="text-xl font-bold mb-4">Crear Nuevo Curso</h2>
                            {courseMessage && <div className="mb-4 p-3 bg-blue-100 text-blue-700 rounded">{courseMessage}</div>}
                            <form onSubmit={handleCreateCourse} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Título</label>
                                    <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Descripción</label>
                                    <textarea value={description} onChange={e => setDescription(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Precio (USD)</label>
                                        <input type="number" value={price} onChange={e => setPrice(parseInt(e.target.value))} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">URL Imagen</label>
                                        <input type="text" value={image} onChange={e => setImage(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
                                    </div>
                                </div>
                                <button type="submit" className="w-full bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700">
                                    Publicar Curso
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div>
                            <div className="flex border-b mb-6">
                                <button
                                    onClick={() => setActiveTab('content')}
                                    className={`px-4 py-2 font-medium ${activeTab === 'content' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
                                >
                                    Contenido (Videos)
                                </button>
                                <button
                                    onClick={() => setActiveTab('quiz')}
                                    className={`px-4 py-2 font-medium ${activeTab === 'quiz' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
                                >
                                    Examen (Quiz)
                                </button>
                            </div>

                            <h2 className="text-xl font-bold mb-2">Gestionando: {selectedCourse.title}</h2>

                            {activeTab === 'content' && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-4 text-gray-700">Agregar Lección</h3>
                                    {lessonMessage && <div className="mb-4 p-2 bg-green-100 text-green-700 rounded text-sm">{lessonMessage}</div>}
                                    <form onSubmit={handleAddLesson} className="space-y-4">
                                        <input
                                            type="text"
                                            placeholder="Título de la Lección"
                                            value={lessonTitle}
                                            onChange={e => setLessonTitle(e.target.value)}
                                            className="w-full border border-gray-300 rounded p-2"
                                            required
                                        />
                                        <input
                                            type="text"
                                            placeholder="URL del Video (YouTube/Vimeo)"
                                            value={lessonUrl}
                                            onChange={e => setLessonUrl(e.target.value)}
                                            className="w-full border border-gray-300 rounded p-2"
                                            required
                                        />
                                        <textarea
                                            placeholder="Descripción"
                                            value={lessonDesc}
                                            onChange={e => setLessonDesc(e.target.value)}
                                            className="w-full border border-gray-300 rounded p-2 h-24"
                                        />
                                        <button type="submit" className="bg-primary text-white px-4 py-2 rounded hover:bg-blue-700">
                                            Agregar Video
                                        </button>
                                    </form>
                                </div>
                            )}

                            {activeTab === 'quiz' && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-4 text-gray-700">Agregar Pregunta al Examen</h3>
                                    {quizMessage && <div className="mb-4 p-2 bg-blue-100 text-blue-700 rounded text-sm">{quizMessage}</div>}
                                    <form onSubmit={handleAddQuestion} className="space-y-4 bg-gray-50 p-4 rounded border">
                                        <div>
                                            <label className="block text-sm font-medium mb-1">Pregunta</label>
                                            <input
                                                type="text"
                                                value={questionText}
                                                onChange={e => setQuestionText(e.target.value)}
                                                className="w-full border border-gray-300 rounded p-2"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium mb-2">Opciones</label>
                                            {options.map((opt, idx) => (
                                                <div key={idx} className="flex items-center space-x-2 mb-2">
                                                    <input
                                                        type="radio"
                                                        name="correctOption"
                                                        checked={opt.is_correct}
                                                        onChange={() => {
                                                            const newOpts = options.map((o, i) => ({ ...o, is_correct: i === idx }));
                                                            setOptions(newOpts);
                                                        }}
                                                    />
                                                    <input
                                                        type="text"
                                                        placeholder={`Opción ${idx + 1}`}
                                                        value={opt.text}
                                                        onChange={(e) => handleOptionChange(idx, 'text', e.target.value)}
                                                        className="flex-1 border border-gray-300 rounded p-1 text-sm"
                                                        required
                                                    />
                                                </div>
                                            ))}
                                            <button type="button" onClick={addOption} className="text-xs text-blue-600 hover:underline">+ Agregar Opción</button>
                                        </div>

                                        <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 w-full">
                                            Guardar Pregunta
                                        </button>
                                    </form>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
