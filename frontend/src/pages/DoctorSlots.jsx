import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Calendar as CalendarIcon, Clock, CheckCircle,
  User, Mail, Phone, FileText, AlertCircle, ChevronLeft, ChevronRight,
  Stethoscope, MapPin, Star
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import SmsModal from '../components/SmsModal';

// --- Helper Functions ---

function getMonday(date) {
  const d = new Date(date);
  const day = d.getDay() || 7;
  if (day !== 1) d.setHours(-24 * (day - 1));
  d.setHours(0, 0, 0, 0);
  return d;
}

const GRADIENTS = {
  cardiologie: 'from-rose-400 to-rose-600',
  dermatologie: 'from-amber-400 to-amber-600',
  generaliste: 'from-blue-400 to-blue-600',
  pediatrie: 'from-sky-400 to-sky-600',
  gynecologie: 'from-pink-400 to-pink-600',
  ophtalmologie: 'from-indigo-400 to-indigo-600',
  orl: 'from-violet-400 to-violet-600',
  neurologie: 'from-purple-400 to-purple-600',
  rhumatologie: 'from-orange-400 to-orange-600',
};

// --- MiniCalendar Component ---

function MiniCalendar({ selectedDate, onSelect, availableDays = [] }) {
  const [viewDate, setViewDate] = useState(new Date(selectedDate));

  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();
  // Adjust first day to Monday
  const offset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  const days = [];
  for (let i = 0; i < offset; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(new Date(viewDate.getFullYear(), viewDate.getMonth(), i));

  const nextMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  const prevMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));

  const isToday = (d) => d && d.toDateString() === new Date().toDateString();
  const isSelected = (d) => d && d.toDateString() === selectedDate.toDateString();
  const isPast = (d) => d && d < new Date(new Date().setHours(0, 0, 0, 0));

  const hasAvailability = (d) => {
    if (!d) return false;
    const s = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return availableDays.includes(s);
  };

  useEffect(() => {
    // If selectedDate parent changes, sync viewDate
    if (selectedDate.getMonth() !== viewDate.getMonth() || selectedDate.getFullYear() !== viewDate.getFullYear()) {
      // but only if it's a "force sync"
    }
  }, [selectedDate]);

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 shadow-sm transition-colors">
      <div className="flex items-center justify-between mb-5 px-1">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white capitalize">
          {viewDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
        </h3>
        <div className="flex gap-1">
          <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 transition-colors">
            <ChevronLeft size={18} />
          </button>
          <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 transition-colors">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-2">
        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
          <span key={i} className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase py-1">{d}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {days.map((d, i) => {
          if (!d) return <div key={`empty-${i}`} />;
          const disabled = isPast(d);
          const active = isSelected(d);
          const today = isToday(d);
          const available = hasAvailability(d);

          return (
            <button
              key={i}
              disabled={disabled}
              onClick={() => onSelect(d)}
              className={`
                relative aspect-square flex flex-col items-center justify-center rounded-[1rem] text-xs font-bold transition-all
                ${active
                  ? 'bg-blue-500 text-white shadow-lg shadow-blue-200/50 dark:shadow-blue-900/40'
                  : disabled
                    ? 'text-slate-200 dark:text-slate-800 cursor-not-allowed'
                    : today
                      ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent'
                }
              `}
            >
              {d.getDate()}
              {available && !active && !disabled && (
                <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-blue-500 dark:bg-blue-400" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-slate-50 dark:border-slate-800/50 flex items-center gap-2">
        <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />
        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Jours avec disponibilités</span>
      </div>
    </div>
  );
}

// --- Main component ---

export default function DoctorSlots() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [motif, setMotif] = useState('');
  const [motifError, setMotifError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSmsModal, setShowSmsModal] = useState(false);
  const [lastBooking, setLastBooking] = useState(null);
  const [availableDays, setAvailableDays] = useState([]);

  // Fetch availability overview (dots on calendar)
  useEffect(() => {
    if (!id) return;
    const month = selectedDate.getFullYear() + '-' + String(selectedDate.getMonth() + 1).padStart(2, '0');
    api.get(`/doctors/${id}/availability-overview`, { params: { month } })
      .then(({ data }) => setAvailableDays(data))
      .catch(() => { });
  }, [id, selectedDate.getMonth(), selectedDate.getFullYear()]);

  // Derived current week
  const currentWeekMonday = useMemo(() => getMonday(selectedDate).toISOString().slice(0, 10), [selectedDate]);

  useEffect(() => {
    api.get(`/doctors/${id}`).then(({ data }) => setDoctor(data)).catch(() => toast.error('Médecin introuvable'));
  }, [id]);

  useEffect(() => {
    if (!id || !currentWeekMonday) return;
    setLoading(true);
    api.get(`/doctors/${id}/slots`, { params: { week: currentWeekMonday } })
      .then(({ data }) => setSlots(data))
      .catch(() => toast.error('Impossible de charger les créneaux.'))
      .finally(() => setLoading(false));
  }, [id, currentWeekMonday]);

  const dailySlots = useMemo(() => {
    const dStr = selectedDate.toISOString().slice(0, 10);
    return slots.filter(s => s.date.slice(0, 10) === dStr);
  }, [slots, selectedDate]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!motif.trim()) {
      setMotifError('Le motif est obligatoire.');
      return;
    }
    if (!selectedSlot || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const { data } = await api.post('/appointments', {
        doctorId: Number(id),
        date_time: selectedSlot.date,
        motif: motif.trim(),
      });
      toast.success('Rendez-vous confirmé !');
      setLastBooking({ ...data, doctor });
      setShowSmsModal(true);
      setSelectedSlot(null);
      setMotif('');
      setSlots(prev => prev.map(s => s.date === selectedSlot.date ? { ...s, available: false } : s));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de la réservation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const gradient = GRADIENTS[doctor?.specialite] || 'from-blue-400 to-blue-600';

  return (
    <div className="max-w-6xl mx-auto px-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <button
            onClick={() => navigate(`/doctors/${id}`)}
            className="flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 transition-colors mb-2"
          >
            <ArrowLeft size={16} /> Retour au profil
          </button>
          <div className="flex items-center gap-4">
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-white font-bold shadow-lg ring-4 ring-white dark:ring-slate-950`}>
              {doctor?.prenom?.[0]}{doctor?.nom?.[0]}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 dark:text-white leading-tight">Prendre RDV avec Dr {doctor?.prenom} {doctor?.nom}</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 capitalize">{doctor?.specialite}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Calendar & Info */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
          <MiniCalendar
            selectedDate={selectedDate}
            onSelect={(d) => { setSelectedDate(d); setSelectedSlot(null); }}
            availableDays={availableDays}
          />

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 shadow-sm transition-colors">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <MapPin size={16} className="text-blue-500" /> Informations
            </h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center shrink-0">
                  <Clock size={14} className="text-blue-500" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Durée moyenne</p>
                  <p className="text-xs text-slate-500 dark:text-slate-500">30 minutes</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center shrink-0">
                  <Star size={14} className="text-emerald-500" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Honoraires</p>
                  <p className="text-xs text-slate-500 dark:text-slate-500">Conventionné Secteur 1</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Slots & Form */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 shadow-sm transition-colors">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                Disponibilités du {selectedDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </h2>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-3 border-blue-100 dark:border-slate-800 border-t-blue-500 mb-4" />
                <p className="text-sm text-slate-400">Chargement des horaires...</p>
              </div>
            ) : dailySlots.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl">
                <CalendarIcon size={32} className="mx-auto text-slate-200 dark:text-slate-700 mb-3" />
                <p className="text-slate-500 dark:text-slate-400 font-medium">Aucun créneau ce jour.</p>
                <p className="text-xs text-slate-400 dark:text-slate-600 mt-1">Essayez de sélectionner une autre date sur le calendrier.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {dailySlots.map(s => {
                  const active = selectedSlot === s;
                  const isPast = new Date(s.date) < new Date(); // Additional security check

                  return (
                    <button
                      key={s.date}
                      disabled={!s.available || isPast}
                      onClick={() => setSelectedSlot(s)}
                      className={`
                        py-3 px-4 rounded-xl text-sm font-bold border transition-all
                        ${active
                          ? 'bg-blue-500 border-blue-500 text-white shadow-lg shadow-blue-200/50 dark:shadow-blue-900/40 transform scale-105'
                          : s.available && !isPast
                            ? 'bg-white dark:bg-slate-950 border-slate-100 dark:border-slate-800 text-blue-600 dark:text-blue-400 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-900/50 border-transparent text-slate-300 dark:text-slate-700 cursor-not-allowed'
                        }
                      `}
                    >
                      {s.time}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Booking Form */}
          {selectedSlot && (
            <div className="rounded-2xl bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950 border border-blue-200 dark:border-blue-900 p-6 shadow-md transition-all">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-xl bg-blue-500 text-white flex items-center justify-center shadow-md">
                  <CheckCircle size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-white">Confirmer votre réservation</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    RDV le {new Date(selectedSlot.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} à {selectedSlot.time}
                  </p>
                </div>
              </div>

              {user && (
                <div className="grid sm:grid-cols-3 gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 mb-6">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <User size={14} className="text-blue-400" />
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{user.prenom} {user.nom}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Mail size={14} className="text-blue-400" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Phone size={14} className="text-blue-400" />
                    <span>{user.telephone || 'Non renseigné'}</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleBook} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Motif de consultation *</label>
                  <textarea
                    required
                    value={motif}
                    onChange={(e) => { setMotif(e.target.value); setMotifError(''); }}
                    rows={3}
                    className={`w-full rounded-xl border p-4 text-sm bg-white dark:bg-slate-950 dark:text-white focus:outline-none focus:ring-2 transition-all resize-none shadow-sm ${motifError ? 'border-red-300 focus:ring-red-100' : 'border-slate-100 dark:border-slate-800 focus:ring-blue-100 dark:focus:ring-blue-900/30'
                      }`}
                    placeholder="Pourquoi souhaitez-vous consulter ? (ex: Douleur, Suivi, Bilan...)"
                  />
                  {motifError && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle size={12} /> {motifError}</p>}
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedSlot(null)}
                    className="px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    Choisir un autre créneau
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-8 py-3 rounded-xl bg-emerald-500 text-white text-sm font-bold hover:bg-emerald-600 disabled:opacity-50 transition-all shadow-lg shadow-emerald-200/50 dark:shadow-none"
                  >
                    {isSubmitting ? 'Confirmation...' : 'Valider le rendez-vous'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {showSmsModal && lastBooking && (
        <SmsModal
          appointment={lastBooking}
          onClose={() => setShowSmsModal(false)}
          onViewAppointments={() => { setShowSmsModal(false); navigate('/my-appointments'); }}
        />
      )}
    </div>
  );
}
