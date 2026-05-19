import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Users,
  HeartPulse,
  Stethoscope,
  Baby,
  Brain,
  Eye,
  Ear,
  Bone,
} from 'lucide-react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api/client';
import DoctorCard from '../components/DoctorCard';

const SPECIALITES = [
  { key: '', label: 'Tous', icon: Users },
  { key: 'cardiologie', label: 'Cardio', icon: HeartPulse },
  { key: 'dermatologie', label: 'Dermato', icon: Bone },
  { key: 'generaliste', label: 'Général', icon: Stethoscope },
  { key: 'pediatrie', label: 'Pédiatrie', icon: Baby },
  { key: 'gynecologie', label: 'Gynéco', icon: HeartPulse },
  { key: 'ophtalmologie', label: 'Ophtalmo', icon: Eye },
  { key: 'orl', label: 'ORL', icon: Ear },
  { key: 'neurologie', label: 'Neuro', icon: Brain },
  { key: 'rhumatologie', label: 'Rhumato', icon: Bone },
];

const listVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

export default function Doctors() {
  const [searchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [specialty, setSpecialty] = useState(searchParams.get('specialty') || '');
  const [search, setSearch] = useState(searchParams.get('search') || '');

  // C1: Autocomplete state
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (specialty) params.set('specialty', specialty);
    if (search) params.set('search', search);
    setLoading(true);
    api
      .get(`/doctors?${params}`)
      .then(({ data }) => setDoctors(data))
      .finally(() => setLoading(false));
  }, [specialty, search]);

  // C1: Debounced autocomplete suggestions
  const handleSearchInput = (value) => {
    setSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    debounceRef.current = setTimeout(() => {
      api.get(`/doctors?search=${encodeURIComponent(value.trim())}`)
        .then(({ data }) => {
          setSuggestions(data.slice(0, 5));
          setShowSuggestions(true);
        })
        .catch(() => { });
    }, 300);
  };

  // Close suggestions on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">
          Trouver un médecin
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Filtrez par spécialité et réservez un créneau en ligne.
        </p>
      </div>

      {/* C1: Search with autocomplete */}
      <div className="relative mb-4 max-w-md" ref={searchRef}>
        <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
          <Search size={16} />
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => handleSearchInput(e.target.value)}
          onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
          placeholder="Rechercher un médecin..."
          className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-slate-700 dark:text-slate-200 outline-none placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-blue-300 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all shadow-sm"
        />
        {/* C1: Autocomplete dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute left-0 right-0 top-full z-20 mt-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg dark:shadow-black/20 overflow-hidden">
            {suggestions.map((doc) => {
              const specConf = SPECIALITES.find(s => s.key === doc.specialite);
              const SpecIcon = specConf?.icon || Stethoscope;
              return (
                <Link
                  key={doc.id}
                  to={`/doctors/${doc.id}/slots`}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors no-underline border-b border-slate-100 dark:border-slate-800 last:border-b-0"
                  onClick={() => setShowSuggestions(false)}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-[10px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-800">
                    {doc.prenom?.[0]}{doc.nom?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Dr {doc.prenom} {doc.nom}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <SpecIcon size={10} className="text-blue-400 dark:text-blue-500" />
                      <span className="text-xs text-slate-500 dark:text-slate-500 capitalize">{doc.specialite}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Filter pills with icons */}
      <div className="mb-6 flex flex-wrap gap-2">
        {SPECIALITES.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setSpecialty(key)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${specialty === key
              ? 'bg-blue-500 text-white shadow-md shadow-blue-200/50'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-blue-300 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-300 hover:bg-blue-50/50 dark:hover:bg-blue-900/20'
              }`}
          >
            <Icon size={13} />
            {label}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-3 border-blue-200 dark:border-blue-900 border-t-blue-500" />
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Chargement des praticiens...</p>
          </div>
        </div>
      ) : doctors.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
            <Users size={24} className="text-slate-400 dark:text-slate-600" />
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Aucun médecin trouvé.</p>
          <p className="text-xs text-slate-400 dark:text-slate-600 mt-1">Essayez une autre spécialité ou un autre nom.</p>
        </div>
      ) : (
        <motion.div
          className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          variants={listVariants}
          initial="hidden"
          animate="visible"
        >
          {doctors.map((doctor, idx) => (
            <DoctorCard key={doctor.id} doctor={doctor} index={idx} />
          ))}
        </motion.div>
      )}
    </div>
  );
}
