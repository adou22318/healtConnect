import { CheckCircle, X, Calendar, Stethoscope } from 'lucide-react';

export default function SmsModal({ appointment, onClose, onViewAppointments }) {
  const date = appointment?.date_time ? new Date(appointment.date_time) : null;
  const doctor = appointment?.Doctor || appointment?.doctor;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div className="relative mx-4 w-full max-w-md rounded-[2rem] bg-white dark:bg-slate-900 p-8 shadow-2xl border border-transparent dark:border-slate-800" onClick={(e) => e.stopPropagation()}>
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
        >
          <X size={18} />
        </button>

        {/* Success icon */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-50 dark:bg-amber-900/20 mb-4 border border-amber-100 dark:border-amber-900/30 shadow-sm">
            <CheckCircle size={32} className="text-amber-500 dark:text-amber-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Demande envoyée !</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-[320px]">
            Votre demande de rendez-vous est en attente de confirmation par le médecin. Vous recevrez une notification prochainement.
          </p>
        </div>

        {/* SMS simulation card */}
        <div className="rounded-2xl bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100/50 dark:border-blue-900/30 p-5 mb-8">
          <div className="flex items-center gap-2 mb-3">
            <div className="h-5 w-5 flex items-center justify-center rounded-md bg-white dark:bg-blue-500 text-blue-500 dark:text-white shadow-sm">
              <Stethoscope size={12} />
            </div>
            <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">HealthConnect</span>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            Rendez-vous enregistré avec{' '}
            <span className="font-bold text-slate-900 dark:text-white">Dr {doctor?.prenom} {doctor?.nom}</span>
            {doctor?.specialite && (
              <span className="text-slate-500 dark:text-slate-400"> ({doctor.specialite})</span>
            )}
            .
          </p>
          {date && (
            <div className="flex items-center gap-2 mt-3 text-sm text-blue-600 dark:text-blue-400 font-bold">
              <Calendar size={14} className="text-blue-500 dark:text-blue-400" />
              <span>
                {date.toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long'
                })}{' '}
                à{' '}
                {date.toLocaleTimeString('fr-FR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-2xl border border-slate-200 dark:border-slate-700 py-3.5 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
          >
            Fermer
          </button>
          <button
            onClick={onViewAppointments}
            className="flex-1 rounded-2xl bg-blue-500 py-3.5 text-sm font-bold text-white hover:bg-blue-600 transition-all shadow-lg shadow-blue-200/50 dark:shadow-none"
          >
            Mes rendez-vous
          </button>
        </div>
      </div>
    </div>
  );
}
