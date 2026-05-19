import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Calendar, Clock, X, AlertTriangle, CheckCircle, Filter, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api/client';

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [confirmCancel, setConfirmCancel] = useState(null);
  const [activeFilter, setActiveFilter] = useState('upcoming'); // 'all', 'upcoming', 'past'

  const fetchAppointments = () => {
    api.get('/appointments/my')
      .then(({ data }) => setAppointments(data))
      .catch(() => toast.error('Impossible de charger vos rendez-vous. Réessayez.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => fetchAppointments(), []);

  const handleUndoCancel = async (id) => {
    try {
      await api.post(`/appointments/${id}/undo-cancel`);
      toast.success('Annulation annulée ! Votre rendez-vous est maintenu.');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.error || "Impossible de rétablir ce rendez-vous.");
    }
  };

  const handleCancelRequest = (apt) => {
    setConfirmCancel(apt);
  };

  const handleCancelConfirm = async () => {
    if (!confirmCancel) return;
    const id = confirmCancel.id;
    setCancellingId(id);
    setConfirmCancel(null);
    try {
      await api.patch(`/appointments/${id}/cancel`);
      toast.success('Rendez-vous annulé.');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.error || "Impossible d'annuler ce rendez-vous.");
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-blue-200 dark:border-slate-800 border-t-blue-500" />
      </div>
    );
  }

  const now = new Date();
  const upcoming = appointments.filter((a) => new Date(a.date_time) >= now);
  const past = appointments.filter((a) => new Date(a.date_time) < now);

  const displayedAppointments =
    activeFilter === 'upcoming' ? upcoming :
      activeFilter === 'past' ? past :
        appointments;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500 text-white shadow-lg">
            <Calendar size={24} aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">
              Mes rendez-vous
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Gérez votre agenda médical en quelques clics.
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
          {[
            { id: 'upcoming', label: 'À venir', count: upcoming.length },
            { id: 'past', label: 'Passés', count: past.length },
            { id: 'all', label: 'Tout', count: appointments.length },
          ].map((filter) => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`
                px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2
                ${activeFilter === filter.id
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }
              `}
            >
              {filter.label}
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${activeFilter === filter.id ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                {filter.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {displayedAppointments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl bg-white dark:bg-slate-900 p-16 shadow-sm text-center border border-slate-50 dark:border-slate-800 transition-colors">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-50 dark:bg-slate-950 text-slate-200 dark:text-slate-800">
            <Calendar size={40} aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-slate-700 dark:text-slate-300">Aucun rendez-vous trouvé</h2>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xs mx-auto mt-2">
            Il semblerait que vous n'ayez aucun rendez-vous {activeFilter === 'upcoming' ? 'à venir' : (activeFilter === 'past' ? 'passé' : '')}.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedAppointments.map((apt) => {
            const date = new Date(apt.date_time);
            const isPast = date < now || apt.status === 'Terminé';
            const isCancelled = apt.status === 'CANCELLED' || apt.status === 'cancelled';
            const isTermine = apt.status === 'Terminé';
            const doctor = apt.Doctor;
            const isPending = apt.status === 'pending' || apt.status === 'scheduled';
            const isAccepted = apt.status === 'accepted';

            // Undo logic: 10 mins window
            const canUndo = isCancelled && apt.cancelledAt && (new Date() - new Date(apt.cancelledAt)) < 10 * 60 * 1000;

            return (
              <div
                key={apt.id}
                className={`
                  relative flex flex-col md:flex-row md:items-center justify-between gap-6 rounded-3xl p-6 shadow-sm border transition-all hover:shadow-md
                  ${isCancelled
                    ? 'bg-red-50/30 dark:bg-red-900/10 border-red-100 dark:border-red-900/30'
                    : isPast
                      ? 'bg-white/60 dark:bg-slate-900/40 border-slate-100 dark:border-slate-800'
                      : 'bg-white dark:bg-slate-900 border-transparent dark:border-slate-800'
                  }
                `}
              >
                <div className="flex items-center gap-5">
                  <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${isCancelled ? 'from-red-400 to-red-600' : 'from-blue-400 to-blue-600'} text-lg font-bold text-white shadow-md ring-4 ring-white dark:ring-slate-900 overflow-hidden`}>
                    {doctor.photoUrl ? (
                      <img src={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${doctor.photoUrl}`} className="h-full w-full object-cover" alt="" />
                    ) : (
                      `${doctor?.prenom?.[0]}${doctor?.nom?.[0]}`
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className={`font-bold ${isCancelled ? 'text-red-700 dark:text-red-400' : isPast ? 'text-slate-500 dark:text-slate-500' : 'text-slate-800 dark:text-white'}`}>
                        Dr {doctor?.prenom} {doctor?.nom}
                      </h3>
                      {isCancelled ? (
                        <span className="px-1.5 py-0.5 rounded-full bg-red-100 dark:bg-red-900/40 text-[9px] font-black text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 uppercase tracking-tighter">Annulé</span>
                      ) : !isPast && isPending ? (
                        <span className="px-1.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-900/20 text-[9px] font-black text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30 uppercase tracking-tighter">En attente</span>
                      ) : !isPast && isAccepted ? (
                        <span className="px-1.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-[9px] font-black text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 uppercase tracking-tighter">Validé</span>
                      ) : isPast && !isTermine ? (
                        <span className="px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[9px] font-black text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 uppercase tracking-tighter">Passé</span>
                      ) : isTermine ? (
                        <span className="px-1.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-900/20 text-[9px] font-black text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30 uppercase tracking-tighter">Terminé</span>
                      ) : null}
                    </div>
                    <p className="text-xs text-blue-500 dark:text-blue-400 font-semibold capitalize mb-2">{doctor?.specialite}</p>
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <Calendar size={14} className="text-slate-400 dark:text-slate-600" aria-hidden="true" />
                        <span className="font-medium">
                          {date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-lg">
                        <Clock size={14} className="text-blue-500" aria-hidden="true" />
                        <span>{date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 self-end md:self-center">
                  {canUndo ? (
                    <button
                      onClick={() => handleUndoCancel(apt.id)}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-black text-white hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 dark:shadow-none uppercase tracking-tight"
                    >
                      Restaurer (Undo)
                    </button>
                  ) : isCancelled ? (
                    <span className="text-[10px] font-bold text-red-300 dark:text-red-900/50 italic">Délai rétractation passé</span>
                  ) : isPast && !isTermine ? (
                    <span className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs font-bold text-slate-400 dark:text-slate-600">
                      Terminé
                    </span>
                  ) : isTermine ? (
                    <Link
                      to={`/doctors/${doctor?.id}/profile?tab=avis`}
                      className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-black text-white hover:bg-amber-600 transition-all shadow-lg shadow-amber-200 dark:shadow-none no-underline"
                    >
                      <Star size={14} />
                      Laisser un avis
                    </Link>
                  ) : (
                    <button
                      aria-label={`Annuler RDV avec Dr ${doctor?.nom}`}
                      onClick={() => handleCancelRequest(apt)}
                      disabled={cancellingId === apt.id}
                      className="inline-flex items-center gap-2 rounded-xl border border-red-100 dark:border-red-900/30 bg-red-50/50 dark:bg-red-950/20 px-5 py-2.5 text-xs font-bold text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/40 hover:border-red-200 transition-all"
                    >
                      <X size={15} aria-hidden="true" />
                      {cancellingId === apt.id ? 'Annulation...' : 'Annuler'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirmation modal */}
      {confirmCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-black/70 backdrop-blur-sm p-4" onClick={() => setConfirmCancel(null)}>
          <div className="relative w-full max-w-sm rounded-[2rem] bg-white dark:bg-slate-900 p-8 shadow-2xl border border-transparent dark:border-slate-800" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400 mb-6 border border-red-100 dark:border-red-900/30">
                <AlertTriangle size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Annuler ce rendez-vous ?</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-8">
                Vous êtes sur le point d'annuler votre consultation avec <span className="font-bold text-slate-800 dark:text-slate-200 text-base block mt-1">Dr {confirmCancel.Doctor?.prenom} {confirmCancel.Doctor?.nom}</span> le {new Date(confirmCancel.date_time).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}.
              </p>

              <div className="flex w-full gap-3">
                <button
                  onClick={() => setConfirmCancel(null)}
                  className="flex-1 rounded-2xl border border-slate-200 dark:border-slate-700 py-3.5 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                >
                  Garder
                </button>
                <button
                  onClick={handleCancelConfirm}
                  className="flex-1 rounded-2xl bg-red-500 py-3.5 text-sm font-bold text-white hover:bg-red-600 transition-all shadow-lg shadow-red-200/50 dark:shadow-none"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
