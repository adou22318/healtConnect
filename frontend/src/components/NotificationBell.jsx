import { useState, useRef, useEffect } from 'react';
import { Bell, Calendar, CheckCircle, Clock, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

export default function NotificationBell() {
    const { user } = useAuth();
    const [open, setOpen] = useState(false);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(false);
    const ref = useRef(null);

    // Fetch appointments for both patient and doctor
    useEffect(() => {
        if (!user) return;
        setLoading(true);
        const endpoint = user.role === 'patient' ? '/appointments/my' : '/appointments/doctor';

        api.get(endpoint)
            .then(({ data }) => {
                const now = new Date();
                // Patients see ONLY confirmed (accepted) ones. 'pending' and 'scheduled' are hidden.
                const patientStatuses = ['accepted'];
                const doctorStatuses = ['scheduled', 'pending', 'accepted'];
                const activeStatuses = user.role === 'patient' ? patientStatuses : doctorStatuses;
                
                const upcoming = data
                    .filter(a => new Date(a.date_time) > now && activeStatuses.includes(a.status))
                    .sort((a, b) => new Date(a.date_time) - new Date(b.date_time));
                setAppointments(upcoming.slice(0, 5));
            })
            .catch(() => { })
            .finally(() => setLoading(false));
    }, [user]);

    // Close on outside click
    useEffect(() => {
        const handleClick = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, []);

    const count = appointments.length;
    const isDoctor = user?.role === 'doctor';

    return (
        <div className="relative" ref={ref}>
            <button
                aria-label={`Notifications (${count})`}
                onClick={() => setOpen(!open)}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
                <Bell size={18} />
                {count > 0 && (
                    <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 text-[9px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                        {count > 9 ? '9+' : count}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 top-full mt-2 w-80 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl shadow-slate-200/60 dark:shadow-black/40 z-50 overflow-hidden text-left">
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                            <Bell size={14} className="text-blue-500 dark:text-blue-400" />
                            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Notifications</span>
                            {count > 0 && (
                                <span className="rounded-full bg-blue-100 dark:bg-blue-900/30 px-1.5 py-0.5 text-[10px] font-bold text-blue-600 dark:text-blue-400">
                                    {count}
                                </span>
                            )}
                        </div>
                        <button onClick={() => setOpen(false)} className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors" aria-label="Fermer">
                            <X size={14} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="max-h-72 overflow-y-auto">
                        {loading ? (
                            <div className="flex items-center justify-center py-8">
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-200 dark:border-slate-700 border-t-blue-500 dark:border-t-blue-400" />
                            </div>
                        ) : appointments.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-8 text-center px-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 dark:bg-slate-800 mb-2">
                                    <Bell size={16} className="text-slate-400 dark:text-slate-500" />
                                </div>
                                <p className="text-sm text-slate-500 dark:text-slate-400">Aucun rendez-vous à venir</p>
                            </div>
                        ) : (
                            <ul className="divide-y divide-slate-100 dark:divide-slate-800/50">
                                {appointments.map((apt) => {
                                    const date = new Date(apt.date_time);
                                    const isToday = date.toDateString() === new Date().toDateString();
                                    const isTomorrow = date.toDateString() === new Date(Date.now() + 86400000).toDateString();
                                    const daysUntil = Math.ceil((date - new Date()) / 86400000);

                                    const severityLevels = {
                                        urgent: { text: 'text-amber-500 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-500/10' },
                                        normal: { text: 'text-blue-500 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-500/10' }
                                    };
                                    const urgency = daysUntil <= 1 ? severityLevels.urgent : severityLevels.normal;

                                    const person = isDoctor ? apt.Patient : apt.Doctor;
                                    const nameLabel = isDoctor ? `${person?.prenom} ${person?.nom}` : `Dr ${person?.prenom} ${person?.nom}`;
                                    const subLabel = isDoctor ? (apt.motif || 'Consultation') : person?.specialite;

                                    return (
                                        <li key={apt.id} className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                            <div className="flex items-start gap-3">
                                                <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${urgency.bg}`}>
                                                    <Calendar size={14} className={urgency.text} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                                                        {nameLabel}
                                                    </p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400 capitalize truncate">{subLabel}</p>
                                                    <div className="flex items-center gap-1 mt-1">
                                                        <Clock size={10} className="text-slate-400 dark:text-slate-500" />
                                                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                                            {isToday ? 'Aujourd\'hui'
                                                                : isTomorrow ? 'Demain'
                                                                    : date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })
                                                            } à {date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                </div>
                                                {daysUntil <= 1 && (
                                                    <span className="shrink-0 rounded-full bg-amber-100 dark:bg-amber-900/40 px-1.5 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                                                        Bientôt
                                                    </span>
                                                )}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>

                    {/* Footer */}
                    {appointments.length > 0 && (
                        <div className="border-t border-slate-100 dark:border-slate-800 px-4 py-2.5">
                            <Link
                                to={isDoctor ? "/doctor-appointments" : "/my-appointments"}
                                onClick={() => setOpen(false)}
                                className="flex items-center justify-center gap-1.5 text-xs font-semibold text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-colors no-underline"
                            >
                                <CheckCircle size={12} />
                                {isDoctor ? 'Voir mon agenda' : 'Voir tous mes rendez-vous'}
                            </Link>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
