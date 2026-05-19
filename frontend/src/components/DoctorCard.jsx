import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Star,
  Clock,
  User,
  CalendarPlus,
  HeartPulse,
  Stethoscope,
  Baby,
  Brain,
  Eye,
  Ear,
  Bone,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SPECIALTY_CONFIG = {
  cardiologie: { icon: HeartPulse, gradient: 'from-rose-400 to-rose-600', bg: 'bg-rose-50 dark:bg-rose-900/20', text: 'text-rose-600 dark:text-rose-400' },
  dermatologie: { icon: Bone, gradient: 'from-amber-400 to-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-600 dark:text-amber-400' },
  generaliste: { icon: Stethoscope, gradient: 'from-blue-400 to-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-400' },
  pediatrie: { icon: Baby, gradient: 'from-sky-400 to-sky-600', bg: 'bg-sky-50 dark:bg-sky-900/20', text: 'text-sky-600 dark:text-sky-400' },
  gynecologie: { icon: HeartPulse, gradient: 'from-pink-400 to-pink-600', bg: 'bg-pink-50 dark:bg-pink-900/20', text: 'text-pink-600 dark:text-pink-400' },
  ophtalmologie: { icon: Eye, gradient: 'from-indigo-400 to-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/20', text: 'text-indigo-600 dark:text-indigo-400' },
  orl: { icon: Ear, gradient: 'from-violet-400 to-violet-600', bg: 'bg-violet-50 dark:bg-violet-900/20', text: 'text-violet-600 dark:text-violet-400' },
  neurologie: { icon: Brain, gradient: 'from-purple-400 to-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-600 dark:text-purple-400' },
  rhumatologie: { icon: Bone, gradient: 'from-orange-400 to-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20', text: 'text-orange-600 dark:text-orange-400' },
};

const DEFAULT_CONFIG = { icon: Stethoscope, gradient: 'from-blue-400 to-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-400' };

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, delay: 0.05 * i, ease: 'easeOut' },
  }),
};

function StarRating({ rating = 4.5 }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <div className="flex items-center gap-0.5" aria-label={`Note de ${rating} sur 5`}>
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          size={12}
          className={
            i < full
              ? 'fill-amber-400 text-amber-400'
              : i === full && half
                ? 'fill-amber-400/50 text-amber-400'
                : 'fill-slate-200 dark:fill-slate-700 text-slate-200 dark:text-slate-700'
          }
        />
      ))}
      <span className="ml-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">{rating}</span>
    </div>
  );
}

export default function DoctorCard({ doctor, index = 0 }) {
  const { isPatient, user } = useAuth();
  const conf = SPECIALTY_CONFIG[doctor.specialite] || DEFAULT_CONFIG;
  const SpecIcon = conf.icon;

  const showCta = isPatient() || !user;
  const ctaTo = `/doctors/${doctor.id}/slots`;

  // Deterministic rating
  const nameSum = (doctor.nom + doctor.prenom).split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const rating = (4 + (nameSum % 10) / 10).toFixed(1);

  // Initials
  const initials = `${doctor.prenom?.[0] || ''}${doctor.nom?.[0] || ''}`.toUpperCase();

  return (
    <motion.article
      className="group relative flex flex-col items-center rounded-2xl bg-white dark:bg-slate-900 p-5 pb-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:shadow-black/20 overflow-hidden border border-transparent dark:border-slate-800"
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      custom={index}
    >
      {/* Star rating - top left */}
      <div className="absolute left-3.5 top-3.5">
        <StarRating rating={parseFloat(rating)} />
      </div>

      {/* Specialty icon - top right */}
      <div className={`absolute right-3.5 top-3.5 flex h-7 w-7 items-center justify-center rounded-lg ${conf.bg}`}>
        <SpecIcon size={14} className={conf.text} aria-hidden="true" />
      </div>

      {/* Avatar */}
      <div className="mt-7 mb-2.5">
        <div className={`flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${conf.gradient} text-lg font-bold text-white ring-4 ring-white dark:ring-slate-800 shadow-md overflow-hidden`}>
          {doctor.photoUrl ? (
            <img
              src={doctor.photoUrl.startsWith('http') ? doctor.photoUrl : `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${doctor.photoUrl}`}
              alt={`Dr ${doctor.nom}`}
              className="h-full w-full object-cover"
            />
          ) : (
            initials
          )}
        </div>
      </div>

      {/* Name */}
      <h3 className="text-center text-sm font-bold text-slate-800 dark:text-white leading-tight">
        Dr {doctor.prenom} {doctor.nom}
      </h3>

      {/* Specialty badge */}
      <div className={`mt-1.5 inline-flex items-center gap-1 rounded-full ${conf.bg} px-2.5 py-0.5`}>
        <SpecIcon size={11} className={conf.text} aria-hidden="true" />
        <span className={`text-[11px] font-semibold capitalize ${conf.text}`}>
          {doctor.specialite}
        </span>
      </div>

      {/* Bio */}
      {doctor.biographie && (
        <p className="mt-2 line-clamp-2 text-center text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed px-1">
          {doctor.biographie}
        </p>
      )}

      {/* Actions */}
      {showCta && (
        <div className="mt-auto pt-3 flex w-full gap-1.5">
          <Link
            to={`/doctors/${doctor.id}/profile`}
            aria-label={`Voir le profil de Dr ${doctor.nom}`}
            className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-2 text-[11px] font-semibold text-slate-600 dark:text-slate-400 no-underline transition-all hover:border-blue-200 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-300"
          >
            <User size={11} aria-hidden="true" />
            <span>Profil</span>
          </Link>
          <Link
            to={ctaTo}
            aria-label={`Prendre rendez-vous avec Dr ${doctor.nom}`}
            className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-blue-500 px-2 py-2 text-[11px] font-bold text-white no-underline transition-all hover:bg-blue-600 shadow-sm shadow-blue-200/50 dark:shadow-none"
          >
            <CalendarPlus size={11} aria-hidden="true" />
            <span>RDV</span>
          </Link>
        </div>
      )}
    </motion.article>
  );
}
