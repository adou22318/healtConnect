import { useState, useEffect } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Stethoscope,
  Eye,
  Ear,
  Baby,
  Brain,
  Bone,
  HeartPulse,
  Calendar,
  CalendarDays,
  CalendarPlus,
  Users,
  Activity,
  Clock,
  ArrowRight,
  Shield,
  FileText,
  UserPlus,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const SPECIALTIES = [
  { name: 'Généraliste', icon: Stethoscope, color: 'from-blue-400 to-blue-600', bg: 'bg-blue-50', text: 'text-blue-600', key: 'generaliste' },
  { name: 'Cardiologie', icon: HeartPulse, color: 'from-rose-400 to-rose-600', bg: 'bg-rose-50', text: 'text-rose-600', key: 'cardiologie' },
  { name: 'Ophtalmologie', icon: Eye, color: 'from-indigo-400 to-indigo-600', bg: 'bg-indigo-50', text: 'text-indigo-600', key: 'ophtalmologie' },
  { name: 'ORL', icon: Ear, color: 'from-violet-400 to-violet-600', bg: 'bg-violet-50', text: 'text-violet-600', key: 'orl' },
  { name: 'Pédiatrie', icon: Baby, color: 'from-sky-400 to-sky-600', bg: 'bg-sky-50', text: 'text-sky-600', key: 'pediatrie' },
  { name: 'Neurologie', icon: Brain, color: 'from-purple-400 to-purple-600', bg: 'bg-purple-50', text: 'text-purple-600', key: 'neurologie' },
  { name: 'Dermatologie', icon: Bone, color: 'from-amber-400 to-amber-600', bg: 'bg-amber-50', text: 'text-amber-600', key: 'dermatologie' },
  { name: 'Rhumatologie', icon: Bone, color: 'from-orange-400 to-orange-600', bg: 'bg-orange-50', text: 'text-orange-600', key: 'rhumatologie' },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

/* ─── Patient Dashboard ─── */
function PatientDashboardView() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [nextAppointment, setNextAppointment] = useState(null);
  const [recentDoctors, setRecentDoctors] = useState([]);

  useEffect(() => {
    if (user?.role === 'patient') {
      api.get('/appointments/my').then(({ data }) => {
        const activeStatuses = ['scheduled', 'pending', 'accepted'];
        const scheduled = data
          .filter((a) => activeStatuses.includes(a.status) && new Date(a.date_time) > new Date())
          .sort((a, b) => new Date(a.date_time) - new Date(b.date_time));
        setNextAppointment(scheduled[0] || null);
        const doctors = [
          ...new Map(
            scheduled.map((a) => [a.Doctor?.id, a.Doctor]).filter(([, d]) => d)
          ).values(),
        ].slice(0, 3);
        setRecentDoctors(doctors);
      }).catch(() => { });
    }
  }, [user?.role]);

  return (
    <div className="max-w-7xl mx-auto">
      {/* Welcome */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          Bonjour, <span className="text-blue-500">{user?.prenom}</span>
        </h1>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          Prenez rendez-vous en quelques clics avec un professionnel de santé.
        </p>
      </div>

      {/* Specialties grid with labels and icons */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Accès rapide par spécialité</p>
          <Link to="/doctors" className="text-xs font-semibold text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 no-underline flex items-center gap-1">
            Voir tout <ArrowRight size={12} />
          </Link>
        </div>
        <motion.div
          className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-2"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {SPECIALTIES.map(({ name, icon: Icon, color, bg, text, key }) => (
            <motion.button
              key={key}
              type="button"
              onClick={() => navigate(`/doctors?specialty=${key}`)}
              variants={itemVariants}
              className="group flex flex-col items-center gap-1.5 rounded-xl bg-white dark:bg-slate-900 p-3 text-center shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md border border-transparent dark:border-slate-800"
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${color} text-white shadow-sm`}>
                <Icon size={18} />
              </div>
              <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-tight">
                {name}
              </span>
            </motion.button>
          ))}
        </motion.div>
      </div>

      {/* Two-column layout */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Next Appointment */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-transparent dark:border-slate-800">
          <div className="flex items-center gap-2 mb-3.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <CalendarDays size={14} className="text-blue-500 dark:text-blue-400" />
            </div>
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Mon prochain rendez-vous</h2>
          </div>
          {nextAppointment ? (
            <Link
              to="/my-appointments"
              className="block rounded-xl bg-gradient-to-r from-blue-50 to-blue-50/50 dark:from-blue-900/10 dark:to-blue-900/5 border border-blue-100 dark:border-blue-900/30 p-4 hover:from-blue-100/60 hover:to-blue-50 dark:hover:from-blue-900/20 dark:hover:to-blue-900/10 transition-all no-underline"
            >
              <p className="font-semibold text-slate-800 dark:text-white text-sm">
                Dr {nextAppointment.Doctor?.prenom} {nextAppointment.Doctor?.nom}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 capitalize">{nextAppointment.Doctor?.specialite}</p>
              <div className="flex items-center gap-1.5 mt-2">
                <Clock size={12} className="text-blue-500 dark:text-blue-400" />
                <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold">
                  {new Date(nextAppointment.date_time).toLocaleDateString('fr-FR', {
                    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                    hour: '2-digit', minute: '2-digit',
                  })}
                </p>
              </div>
            </Link>
          ) : (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/10 p-6 text-center border border-dashed border-slate-200 dark:border-slate-800">
              <CalendarPlus size={24} className="text-slate-300 dark:text-slate-700 mx-auto mb-2" />
              <p className="text-sm text-slate-500 dark:text-slate-400">Aucun rendez-vous prévu</p>
              <Link
                to="/doctors"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 no-underline"
              >
                Prendre un RDV <ArrowRight size={12} />
              </Link>
            </div>
          )}
        </div>

        {/* Recent doctors */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-transparent dark:border-slate-800">
          <div className="flex items-center gap-2 mb-3.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <Stethoscope size={14} className="text-blue-500 dark:text-blue-400" />
            </div>
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Derniers médecins consultés</h2>
          </div>
          {recentDoctors.length > 0 ? (
            <div className="space-y-2">
              {recentDoctors.map((doc) => {
                const conf = SPECIALTIES.find(s => s.key === doc.specialite);
                const SpecIcon = conf?.icon || Stethoscope;
                return (
                  <Link
                    key={doc.id}
                    to={`/doctors/${doc.id}/slots`}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 dark:border-slate-800 p-3 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 hover:border-blue-100 dark:hover:border-blue-800 transition-all no-underline"
                  >
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${conf?.color || 'from-blue-400 to-blue-600'} text-xs font-bold text-white`}>
                      {doc.prenom?.[0]}{doc.nom?.[0]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-800 dark:text-white text-sm">Dr {doc.prenom} {doc.nom}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <SpecIcon size={10} className={conf?.text || 'text-blue-500'} />
                        <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{doc.specialite}</p>
                      </div>
                    </div>
                    <ArrowRight size={13} className="text-slate-300 dark:text-slate-700" />
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/10 p-6 text-center border border-dashed border-slate-200 dark:border-slate-800">
              <Users size={24} className="text-slate-300 dark:text-slate-700 mx-auto mb-2" />
              <p className="text-sm text-slate-500 dark:text-slate-400">Aucun médecin consulté</p>
              <Link
                to="/doctors"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 no-underline"
              >
                Explorer <ArrowRight size={12} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Doctor Dashboard ─── */
function DoctorDashboardView() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    api.get('/appointments/doctor').then(({ data }) => setAppointments(data || [])).catch(() => { });
  }, []);

  const today = new Date();
  const todaysAppointments = appointments.filter((apt) => {
    const d = new Date(apt.date_time);
    const isToday = d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate();
    return isToday && apt.status !== 'cancelled' && apt.status !== 'Terminé';
  });

  const activeAppointmentsCount = appointments.filter(apt => apt.status !== 'cancelled').length;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          Bonjour, <span className="text-blue-500">Dr {user?.nom}</span>
        </h1>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Voici un résumé de vos rendez-vous du jour.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <div className="flex items-center gap-3 rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-transparent dark:border-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-900/20">
            <Activity size={18} className="text-blue-500 dark:text-blue-400" />
          </div>
          <div>
            <p className="text-xl font-bold text-slate-800 dark:text-white">{todaysAppointments.length}</p>
            <p className="text-xs text-slate-500 dark:text-slate-500">RDV aujourd'hui</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-transparent dark:border-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-900/20">
            <Users size={18} className="text-emerald-500 dark:text-emerald-400" />
          </div>
          <div>
            <p className="text-xl font-bold text-slate-800 dark:text-white">{activeAppointmentsCount}</p>
            <p className="text-xs text-slate-500 dark:text-slate-500">Total RDV</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-transparent dark:border-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-900/20">
            <Calendar size={18} className="text-violet-500 dark:text-violet-400" />
          </div>
          <div>
            <p className="text-xl font-bold text-slate-800 dark:text-white">
              {today.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500">Aujourd'hui</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-[2fr,1fr] gap-4">
        {/* Today's appointments */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-transparent dark:border-slate-800">
          <div className="flex items-center gap-2 mb-3.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <CalendarDays size={14} className="text-blue-500 dark:text-blue-400" />
            </div>
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Rendez-vous de la journée ({todaysAppointments.length})
            </h2>
          </div>
          {todaysAppointments.length === 0 ? (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/10 p-8 text-center border border-dashed border-slate-200 dark:border-slate-800">
              <CalendarDays size={24} className="text-slate-300 dark:text-slate-700 mx-auto mb-2" />
              <p className="text-sm text-slate-500 dark:text-slate-400">Aucun rendez-vous prévu pour aujourd'hui.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {todaysAppointments.map((apt) => {
                const date = new Date(apt.date_time);
                const patient = apt.Patient;
                return (
                  <div
                    key={apt.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 dark:border-slate-800 p-3 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-[10px] font-bold text-white">
                        {patient?.prenom?.[0]}{patient?.nom?.[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-white text-sm">{patient?.prenom} {patient?.nom}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{apt.motif || 'Non précisé'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 rounded-lg bg-blue-50 dark:bg-blue-900/40 px-2 py-1">
                      <Clock size={11} className="text-blue-500 dark:text-blue-300" />
                      <span className="text-xs font-semibold text-blue-600 dark:text-blue-300">
                        {date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="space-y-3">
          <Link
            to="/doctor-appointments"
            className="flex items-center gap-3 rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all no-underline group border border-transparent dark:border-slate-800"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-900/20 group-hover:bg-blue-500 transition-colors">
              <CalendarDays size={18} className="text-blue-500 group-hover:text-white transition-colors" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Mon agenda</p>
              <p className="text-xs text-slate-500 dark:text-slate-500">Voir tous les RDV</p>
            </div>
            <ArrowRight size={14} className="text-slate-300 dark:text-slate-700" />
          </Link>
          <Link
            to="/profile"
            className="flex items-center gap-3 rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all no-underline group border border-transparent dark:border-slate-800"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-900/20 group-hover:bg-emerald-500 transition-colors">
              <FileText size={18} className="text-emerald-500 group-hover:text-white transition-colors" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Mon profil</p>
              <p className="text-xs text-slate-500 dark:text-slate-500">Biographie & infos</p>
            </div>
            <ArrowRight size={14} className="text-slate-300 dark:text-slate-700" />
          </Link>
          <Link
            to="/settings"
            className="flex items-center gap-3 rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all no-underline group border border-transparent dark:border-slate-800"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-900/20 group-hover:bg-violet-500 transition-colors">
              <Shield size={18} className="text-violet-500 group-hover:text-white transition-colors" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Paramètres</p>
              <p className="text-xs text-slate-500 dark:text-slate-500">Notifications & sécurité</p>
            </div>
            <ArrowRight size={14} className="text-slate-300 dark:text-slate-700" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ─── Guest Home ─── */
export default function Home() {
  const { user } = useAuth();
  const role = user?.role;

  if (role === 'patient') return <PatientDashboardView />;
  if (role === 'doctor') return <DoctorDashboardView />;
  if (role === 'admin') return <Navigate to="/admin" replace />;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Hero */}
      <div className="overflow-hidden relative rounded-[2.5rem] bg-gradient-to-br from-blue-600 to-indigo-700 dark:from-slate-900 dark:to-slate-950 px-8 py-16 text-center text-white shadow-2xl shadow-blue-200/40 dark:shadow-black/60 mb-8 border border-white/10 transition-all duration-500">
        {/* Decorative elements for dark mode */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-blue-500/20 dark:bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 bg-indigo-500/20 dark:bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-white/20 dark:bg-blue-500/20 backdrop-blur-md border border-white/20 dark:border-blue-400/20 shadow-inner">
              <Stethoscope size={30} className="text-white dark:text-blue-400" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">
            Health<span className="text-blue-200">Connect</span>
          </h1>
          <p className="text-blue-50/80 dark:text-slate-400 max-w-lg mx-auto text-base md:text-lg mb-8 leading-relaxed font-medium">
            Trouvez votre médecin, réservez un créneau et gérez vos rendez-vous en quelques clics.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/doctors"
              className="group inline-flex items-center gap-2.5 rounded-2xl bg-white px-8 py-4 text-sm font-bold text-blue-600 hover:bg-blue-50 transition-all no-underline shadow-xl shadow-blue-900/10 active:scale-95"
            >
              <Search size={18} className="group-hover:scale-110 transition-transform" />
              Voir les médecins
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2.5 rounded-2xl border-2 border-white/20 dark:border-slate-800 bg-white/5 dark:bg-slate-800/30 backdrop-blur-sm px-8 py-4 text-sm font-bold text-white hover:bg-white/10 dark:hover:bg-slate-800/50 transition-all no-underline active:scale-95"
            >
              <UserPlus size={18} />
              Créer un compte
            </Link>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="grid sm:grid-cols-3 gap-3 mb-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 shadow-sm text-center border border-transparent dark:border-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-900/20 mx-auto mb-3">
            <Search size={18} className="text-blue-500 dark:text-blue-400" />
          </div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-1">Recherche facile</h3>
          <p className="text-xs text-slate-500 dark:text-slate-500">Trouvez un spécialiste par nom ou spécialité.</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 shadow-sm text-center border border-transparent dark:border-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-900/20 mx-auto mb-3">
            <CalendarPlus size={18} className="text-emerald-500 dark:text-emerald-400" />
          </div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-1">RDV en 2 clics</h3>
          <p className="text-xs text-slate-500 dark:text-slate-500">Réservez un créneau en ligne, en quelques secondes.</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 shadow-sm text-center border border-transparent dark:border-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-900/20 mx-auto mb-3">
            <Shield size={18} className="text-violet-500 dark:text-violet-400" />
          </div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-1">Données sécurisées</h3>
          <p className="text-xs text-slate-500 dark:text-slate-500">Vos informations médicales sont protégées.</p>
        </div>
      </div>

      {/* Specialties preview */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-transparent dark:border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Nos spécialités</h2>
          <Link to="/doctors" className="text-xs font-semibold text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 no-underline flex items-center gap-1">
            Explorer <ArrowRight size={12} />
          </Link>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
          {SPECIALTIES.map(({ name, icon: Icon, color, key }) => (
            <Link
              key={key}
              to={`/doctors?specialty=${key}`}
              className="flex flex-col items-center gap-1.5 text-center no-underline group"
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${color} text-white shadow-sm group-hover:scale-110 transition-transform`}>
                <Icon size={18} />
              </div>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-tight">
                {name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
