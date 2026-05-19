import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft, Star, Clock, Calendar, CalendarPlus,
    MapPin, Award, MessageCircle, HeartPulse, Stethoscope,
    Baby, Brain, Eye, Ear, Bone, CheckCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const SPECIALTY_CONFIG = {
    cardiologie: { icon: HeartPulse, color: 'from-rose-400 to-rose-600', bg: 'bg-rose-50 dark:bg-rose-900/20', text: 'text-rose-600 dark:text-rose-400', label: 'Cardiologie' },
    dermatologie: { icon: Bone, color: 'from-amber-400 to-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-600 dark:text-amber-400', label: 'Dermatologie' },
    generaliste: { icon: Stethoscope, color: 'from-blue-400 to-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-400', label: 'Médecine générale' },
    pediatrie: { icon: Baby, color: 'from-sky-400 to-sky-600', bg: 'bg-sky-50 dark:bg-sky-900/20', text: 'text-sky-600 dark:text-sky-400', label: 'Pédiatrie' },
    gynecologie: { icon: HeartPulse, color: 'from-pink-400 to-pink-600', bg: 'bg-pink-50 dark:bg-pink-900/20', text: 'text-pink-600 dark:text-pink-400', label: 'Gynécologie' },
    ophtalmologie: { icon: Eye, color: 'from-indigo-400 to-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/20', text: 'text-indigo-600 dark:text-indigo-400', label: 'Ophtalmologie' },
    orl: { icon: Ear, color: 'from-violet-400 to-violet-600', bg: 'bg-violet-50 dark:bg-violet-900/20', text: 'text-violet-600 dark:text-violet-400', label: 'ORL — Nez, Gorge, Oreille' },
    neurologie: { icon: Brain, color: 'from-purple-400 to-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-600 dark:text-purple-400', label: 'Neurologie' },
    rhumatologie: { icon: Bone, color: 'from-orange-400 to-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20', text: 'text-orange-600 dark:text-orange-400', label: 'Rhumatologie' },
};

function StarRating({ rating, size = 14 }) {
    return (
        <div className="flex items-center gap-0.5" aria-label={`Note de ${rating} sur 5`}>
            {[1, 2, 3, 4, 5].map(i => (
                <Star key={i} size={size} aria-hidden="true" className={i <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-200 dark:text-slate-700 fill-slate-200 dark:fill-slate-700'} />
            ))}
        </div>
    );
}

export default function DoctorProfile() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('infos'); // 'infos', 'avis'
    const [reviews, setReviews] = useState([]);
    const [canReview, setCanReview] = useState(false);
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
    const [submittingReview, setSubmittingReview] = useState(false);

    useEffect(() => {
        const queryParams = new URLSearchParams(window.location.search);
        const tab = queryParams.get('tab');
        if (tab === 'avis') setActiveTab('avis');

        api.get(`/doctors/${id}`)
            .then(({ data }) => setDoctor(data))
            .catch(() => navigate('/doctors'))
            .finally(() => setLoading(false));

        api.get(`/reviews/doctor/${id}`)
            .then(({ data }) => setReviews(data))
            .catch(err => console.error("Erreur avis:", err));

        if (user?.role === 'patient') {
            api.get('/appointments/my')
                .then(({ data }) => {
                    const hasFinished = data.some(a => a.doctorId === Number(id) && a.status === 'Terminé');
                    setCanReview(hasFinished);
                });
        }
    }, [id, user]);

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        setSubmittingReview(true);
        try {
            await api.post('/reviews', { ...reviewForm, doctorId: id });
            toast.success('Merci pour votre avis !');
            setReviewForm({ rating: 5, comment: '' });
            setCanReview(false);
            const { data } = await api.get(`/reviews/doctor/${id}`);
            setReviews(data);
        } catch (err) {
            toast.error(err.response?.data?.error || "Erreur lors de l'envoi de l'avis");
        } finally {
            setSubmittingReview(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="h-8 w-8 animate-spin rounded-full border-3 border-blue-200 dark:border-slate-800 border-t-blue-500" />
            </div>
        );
    }

    if (!doctor) return null;

    const conf = SPECIALTY_CONFIG[doctor.specialite] || { icon: Stethoscope, color: 'from-blue-400 to-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-rose-600 dark:text-rose-400', label: doctor.specialite };
    const SpecIcon = conf.icon;

    const avgRating = reviews.length > 0
        ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
        : '0.0';
    const totalReviews = reviews.length;
    const showCta = user?.role === 'patient' || !user;

    return (
        <div className="max-w-4xl mx-auto">
            <button
                aria-label="Retour à la liste des médecins"
                className="flex items-center gap-1.5 rounded-xl text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors mb-5"
                onClick={() => navigate('/doctors')}
            >
                <ArrowLeft size={16} aria-hidden="true" /> Retour aux médecins
            </button>

            {/* Hero card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl bg-white dark:bg-slate-900 shadow-sm overflow-hidden mb-8 border border-transparent dark:border-slate-800"
            >
                <div className="relative h-48 sm:h-64 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    {doctor.photoUrl ? (
                        <>
                            <img
                                src={doctor.photoUrl.startsWith('http') ? doctor.photoUrl : `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${doctor.photoUrl}`}
                                className="h-full w-full object-cover blur-sm opacity-50 scale-110"
                                alt=""
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-slate-900 via-transparent to-transparent" />
                        </>
                    ) : (
                        <div className={`h-full w-full bg-gradient-to-br ${conf.color}`} />
                    )}
                </div>
                <div className="px-6 pb-6 relative">
                    <div className="absolute -top-12 left-6">
                        <div className={`h-24 w-24 rounded-2xl bg-gradient-to-br ${conf.color} text-3xl font-bold text-white ring-4 ring-white dark:ring-slate-900 shadow-xl flex items-center justify-center overflow-hidden`}>
                            {doctor.photoUrl ? (
                                <img
                                    src={doctor.photoUrl.startsWith('http') ? doctor.photoUrl : `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${doctor.photoUrl}`}
                                    className="h-full w-full object-cover"
                                    alt={`Dr ${doctor.nom}`}
                                />
                            ) : (
                                `${doctor.prenom?.[0]}${doctor.nom?.[0]}`
                            )}
                        </div>
                    </div>

                    <div className="pt-16 sm:pt-4 sm:ml-28 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Dr {doctor.prenom} {doctor.nom}</h1>
                            <div className="flex items-center gap-2 mt-1">
                                <div className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${conf.bg} ${conf.text}`}>
                                    <SpecIcon size={10} aria-hidden="true" />
                                    {conf.label}
                                </div>
                                {doctor.hopital && (
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">• {doctor.hopital}</span>
                                )}
                            </div>
                            <div className="flex items-center gap-3 mt-4">
                                <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/50 px-2 py-1 rounded-lg">
                                    <StarRating rating={Number(avgRating)} />
                                    <span className="text-sm font-black text-slate-700 dark:text-slate-200">{avgRating}</span>
                                    <span className="text-xs font-bold text-slate-400 tracking-tight">({totalReviews} avis)</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            {showCta && (
                                <button
                                    onClick={() => navigate(`/doctors/${id}/slots`)}
                                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 dark:shadow-none"
                                >
                                    <CalendarPlus size={16} aria-hidden="true" />
                                    Prendre RDV
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex px-6 border-t border-slate-50 dark:border-slate-800">
                    <button
                        onClick={() => setActiveTab('infos')}
                        className={`px-4 py-4 text-sm font-bold border-b-2 transition-all ${activeTab === 'infos' ? 'border-blue-500 text-blue-500' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                    >
                        Informations
                    </button>
                    <button
                        onClick={() => setActiveTab('avis')}
                        className={`px-4 py-4 text-sm font-bold border-b-2 transition-all ${activeTab === 'avis' ? 'border-blue-500 text-blue-500' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                    >
                        Avis vérifiés ({totalReviews})
                    </button>
                </div>
            </motion.div>

            {activeTab === 'infos' ? (
                <div className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-6">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm border border-transparent dark:border-slate-800"
                        >
                            <h2 className="text-sm font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-4 flex items-center gap-2">
                                <MessageCircle size={14} className="text-blue-500" />
                                À propos
                            </h2>
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                                {doctor.biographie || `Le Dr ${doctor.prenom} ${doctor.nom} est spécialisé(e) en ${conf.label.toLowerCase()}.`}
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm border border-transparent dark:border-slate-800"
                        >
                            <h2 className="text-sm font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-4 flex items-center gap-2">
                                <Calendar size={14} className="text-blue-500" />
                                Pratique
                            </h2>
                            <ul className="space-y-4">
                                <li className="flex items-center gap-3">
                                    <div className="h-8 w-8 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-500">
                                        <MapPin size={14} />
                                    </div>
                                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Consultation en cabinet</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <div className="h-8 w-8 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-500">
                                        <CheckCircle size={14} />
                                    </div>
                                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Conventionné secteur 1</span>
                                </li>
                            </ul>
                        </motion.div>
                    </div>
                </div>
            ) : (
                <div className="space-y-6">
                    {canReview && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-md border border-blue-100 dark:border-blue-900/30"
                        >
                            <h3 className="font-bold text-slate-800 dark:text-white mb-4">Laissez votre avis</h3>
                            <form onSubmit={handleReviewSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-black uppercase text-slate-400 mb-2">Note</label>
                                    <div className="flex gap-2">
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => setReviewForm(prev => ({ ...prev, rating: star }))}
                                                className={`p-1 transition-transform hover:scale-110 ${reviewForm.rating >= star ? 'text-amber-400' : 'text-slate-200'}`}
                                            >
                                                <Star size={24} fill={reviewForm.rating >= star ? 'currentColor' : 'none'} />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-black uppercase text-slate-400 mb-2">Votre commentaire</label>
                                    <textarea
                                        required
                                        className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none min-h-[100px]"
                                        placeholder="Comment s'est passé votre consultation ?"
                                        value={reviewForm.comment}
                                        onChange={e => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                                    />
                                </div>
                                <button
                                    disabled={submittingReview}
                                    className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg shadow-blue-200 dark:shadow-none"
                                >
                                    {submittingReview ? 'Envoi...' : 'Publier mon avis'}
                                </button>
                            </form>
                        </motion.div>
                    )}

                    <div className="space-y-4">
                        {reviews.length === 0 ? (
                            <div className="py-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                                <p className="text-slate-400 font-medium">Aucun avis pour le moment.</p>
                            </div>
                        ) : (
                            reviews.map((review) => (
                                <motion.div
                                    key={review.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm border border-transparent dark:border-slate-800"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-blue-500 font-bold overflow-hidden border-2 border-white dark:border-slate-900 shadow-sm">
                                                {review.Patient?.photoUrl ? (
                                                    <img src={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${review.Patient.photoUrl}`} className="h-full w-full object-cover" alt="" />
                                                ) : (
                                                    review.Patient?.prenom?.[0]
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-800 dark:text-white">{review.Patient?.prenom} {review.Patient?.nom[0]}.</p>
                                                <StarRating rating={review.rating} size={10} />
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-400 bg-slate-50 dark:bg-slate-800/50 px-2 py-1 rounded-md">{new Date(review.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</span>
                                    </div>
                                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{review.comment}</p>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
