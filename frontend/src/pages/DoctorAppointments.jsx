import { useState, useEffect } from 'react';
import { CalendarDays, Clock, Phone, MessageSquare, Check, X, AlertCircle, Loader2 } from 'lucide-react';
import api from '../api/client';
import toast from 'react-hot-toast';

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmModal, setConfirmModal] = useState({ show: false, appointment: null, nextStatus: null });
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchAppointments = () => {
    setLoading(true);
    api.get('/appointments/doctor')
      .then(({ data }) => setAppointments(data))
      .catch(() => toast.error('Erreur lors du chargement des rendez-vous'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleStatusUpdate = async () => {
    const { appointment, nextStatus } = confirmModal;
    if (!appointment || !nextStatus) return;

    setIsUpdating(true);
    try {
      await api.patch(`/appointments/${appointment.id}/status`, { status: nextStatus });
      setAppointments(prev => prev.map(a => a.id === appointment.id ? { ...a, status: nextStatus } : a));

      const statusLabel = nextStatus === 'accepted' ? 'accepté' : nextStatus === 'cancelled' ? 'refusé' : nextStatus === 'Terminé' ? 'terminé' : 'réinitialisé';
      toast.success(`Le rendez-vous a été ${statusLabel}.`);
    } catch (err) {
      const errorMsg = err.response?.data?.details || err.response?.data?.error || 'Une erreur est survenue lors de la mise à jour.';
      toast.error(errorMsg, { duration: 5000 });
    } finally {
      setIsUpdating(false);
      setConfirmModal({ show: false, appointment: null, nextStatus: null });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Loader2 size={32} className="animate-spin text-blue-500 mb-4" />
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Récupération de votre agenda...</p>
      </div>
    );
  }

  const groupedByDate = appointments.reduce((acc, apt) => {
    const dateKey = new Date(apt.date_time).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(apt);
    return acc;
  }, {});

  return (
    <div className="max-w-4xl mx-auto px-4">
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-blue-500">
            <CalendarDays size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">Mon agenda</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Gérez les demandes de rendez-vous de vos patients.
            </p>
          </div>
        </div>
      </div>

      {appointments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-16 shadow-sm text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-50 dark:bg-slate-800/50">
            <CalendarDays size={32} className="text-slate-300 dark:text-slate-600" />
          </div>
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">Aucun rendez-vous</h3>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-2 max-w-xs mx-auto">
            Les nouvelles réservations apparaîtront ici dès qu'un patient sélectionnera un créneau.
          </p>
        </div>
      ) : (
        <div className="space-y-8 pb-10">
          {Object.entries(groupedByDate).map(([dateLabel, dayAppointments]) => (
            <div key={dateLabel}>
              <div className="flex items-center gap-3 mb-4 px-1">
                <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                <h2 className="text-sm font-bold text-slate-600 dark:text-slate-300 capitalize tracking-wide">{dateLabel}</h2>
                <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800 ml-2" />
                <span className="text-[11px] font-bold text-slate-400 bg-slate-50 dark:bg-slate-800/50 px-2 py-0.5 rounded-md">
                  {dayAppointments.length} RDV
                </span>
              </div>

              <div className="grid gap-3">
                {dayAppointments.map((apt) => {
                  const date = new Date(apt.date_time);
                  const patient = apt.Patient;
                  const isPending = apt.status === 'pending' || apt.status === 'scheduled';
                  const isAccepted = apt.status === 'accepted';
                  const isCancelled = apt.status === 'cancelled';
                  const isTermine = apt.status === 'Terminé';
                  const isPastAccepted = isAccepted && date < new Date();

                  return (
                    <div
                      key={apt.id}
                      className="group flex flex-col md:flex-row md:items-center justify-between gap-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 shadow-sm transition-all hover:shadow-md hover:border-blue-100 dark:hover:border-blue-900/30"
                    >
                      <div className="flex items-start gap-4 flex-1">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-200/50 dark:shadow-none">
                          <span className="text-sm font-bold text-white uppercase">
                            {patient?.prenom?.[0]}{patient?.nom?.[0]}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center flex-wrap gap-2 mb-2">
                            <span className="font-bold text-slate-800 dark:text-white truncate">
                              {patient?.prenom} {patient?.nom}
                            </span>
                            {isPending && <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-900/20 text-[10px] font-bold text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30">En attente</span>}
                            {isAccepted && <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30">Accepté</span>}
                            {isCancelled && <span className="px-2 py-0.5 rounded-full bg-red-50 dark:bg-red-900/20 text-[10px] font-bold text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30">Refusé</span>}
                            {isTermine && <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-900/20 text-[10px] font-bold text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30">Terminé</span>}
                          </div>
                          <div className="flex flex-wrap items-center gap-4">
                            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-blue-50/50 dark:bg-blue-900/10 text-blue-600 dark:text-blue-300">
                              <Clock size={12} className="shrink-0" />
                              <span className="text-xs font-bold leading-none">
                                {date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            {patient?.telephone && (
                              <div className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
                                <Phone size={12} className="shrink-0" />
                                <span className="text-xs font-medium">{patient.telephone}</span>
                              </div>
                            )}
                            {apt.motif && (
                              <div className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500 max-w-[200px]">
                                <MessageSquare size={12} className="shrink-0" />
                                <span className="text-xs font-medium truncate italic">"{apt.motif}"</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end md:self-center border-t md:border-t-0 border-slate-50 dark:border-slate-800 pt-4 md:pt-0 w-full md:w-auto">
                        {isPending && (
                          <>
                            <button
                              onClick={() => setConfirmModal({ show: true, appointment: apt, nextStatus: 'cancelled' })}
                              className="flex-1 md:flex-none px-4 py-2.5 rounded-xl border border-red-100 dark:border-red-900/30 bg-red-50/50 dark:bg-red-950/20 text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-all font-bold"
                            >
                              Refuser
                            </button>
                            <button
                              onClick={() => setConfirmModal({ show: true, appointment: apt, nextStatus: 'accepted' })}
                              className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-emerald-500 text-xs font-bold text-white hover:bg-emerald-600 shadow-md shadow-emerald-200/40 dark:shadow-none transition-all font-bold"
                            >
                              Accepter
                            </button>
                          </>
                        )}
                        {isCancelled && (
                          <button
                            onClick={() => setConfirmModal({ show: true, appointment: apt, nextStatus: 'pending' })}
                            className="w-full md:w-auto px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                          >
                            Annuler le refus
                          </button>
                        )}
                        {isAccepted && !isPastAccepted && (
                          <button
                            onClick={() => setConfirmModal({ show: true, appointment: apt, nextStatus: 'cancelled' })}
                            className="w-full md:w-auto px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                          >
                            Annuler ce rendez-vous
                          </button>
                        )}
                        {isPastAccepted && (
                          <button
                            onClick={() => setConfirmModal({ show: true, appointment: apt, nextStatus: 'Terminé' })}
                            className="w-full md:w-auto px-4 py-2.5 rounded-xl bg-blue-500 text-xs font-bold text-white hover:bg-blue-600 shadow-md shadow-blue-200/40 dark:shadow-none transition-all"
                          >
                            <Check size={14} className="inline mr-1" />
                            Marquer comme terminé
                          </button>
                        )}
                        {isTermine && (
                          <span className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs font-bold text-slate-400 dark:text-slate-600">
                            Consultation terminée
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmModal.show && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-[2.5rem] bg-white dark:bg-slate-900 p-8 shadow-2xl border border-transparent dark:border-slate-800 animate-in fade-in zoom-in duration-300">
            <div className={`mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-[1.5rem] rotate-3 ${confirmModal.nextStatus === 'accepted' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500' :
              confirmModal.nextStatus === 'cancelled' ? 'bg-red-50 dark:bg-red-900/20 text-red-500' : 'bg-blue-50 dark:bg-blue-900/20 text-blue-500'
              }`}>
              {confirmModal.nextStatus === 'accepted' ? <Check size={32} /> :
                confirmModal.nextStatus === 'cancelled' ? <X size={32} /> : <AlertCircle size={32} />}
            </div>

            <h3 className="text-center text-xl font-bold text-slate-800 dark:text-white mb-2">
              {confirmModal.nextStatus === 'accepted' ? 'Accepter ce rendez-vous' :
                confirmModal.nextStatus === 'cancelled' ? (confirmModal.appointment?.status === 'pending' || confirmModal.appointment?.status === 'scheduled' ? 'Refuser la demande' : 'Annuler le rendez-vous') :
                  confirmModal.nextStatus === 'Terminé' ? 'Marquer comme terminé' : 'Annuler le refus'}
            </h3>

            <p className="text-center text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
              {confirmModal.nextStatus === 'accepted' ? 'Le patient recevra une confirmation pour sa consultation.' :
                confirmModal.nextStatus === 'cancelled' ? (confirmModal.appointment?.status === 'pending' || confirmModal.appointment?.status === 'scheduled' ? 'Cette demande sera rejetée et le patient devra chercher une autre disponibilité.' : 'Le rendez-vous sera retiré de votre agenda et le patient sera prévenu.') :
                  confirmModal.nextStatus === 'Terminé' ? 'La consultation sera marquée comme terminée. Le patient pourra alors laisser un avis.' :
                    'Ce rendez-vous repassera "En attente" dans votre liste de demandes à traiter.'}
              <br /><br />
              Patient : <span className="font-bold text-slate-900 dark:text-slate-100">
                {confirmModal.appointment?.Patient?.prenom} {confirmModal.appointment?.Patient?.nom}
              </span>
            </p>

            <div className="flex gap-3">
              <button
                disabled={isUpdating}
                onClick={() => setConfirmModal({ show: false, appointment: null, nextStatus: null })}
                className="flex-1 rounded-2xl border border-slate-200 dark:border-slate-800 py-3.5 text-sm font-bold text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
              >
                Retour
              </button>
              <button
                disabled={isUpdating}
                onClick={handleStatusUpdate}
                className={`flex-1 rounded-2xl py-3.5 text-sm font-bold text-white shadow-lg transition-all disabled:opacity-50 ${confirmModal.nextStatus === 'accepted' ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-200/50' :
                  confirmModal.nextStatus === 'cancelled' ? 'bg-red-500 hover:bg-red-600 shadow-red-200/50' : 'bg-blue-500 hover:bg-blue-600 shadow-blue-200/50'
                  }`}
              >
                {isUpdating ? 'En cours...' : 'Confirmer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
