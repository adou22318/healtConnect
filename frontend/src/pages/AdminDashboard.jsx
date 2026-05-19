import { useState, useEffect } from 'react';
import {
    Users, UserPlus, Activity, Shield, Search,
    MoreVertical, CheckCircle, XCircle, Trash2,
    Plus, Hospital, Filter, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/client';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('users'); // 'users', 'stats', 'create-doctor'
    const [isCreatingDoctor, setIsCreatingDoctor] = useState(false);
    const [editingDoctor, setEditingDoctor] = useState(null);
    const [newDoctor, setNewDoctor] = useState({
        prenom: '', nom: '', email: '', password: '', specialite: 'generaliste', hopital: ''
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [statsRes, usersRes] = await Promise.all([
                api.get('/admin/stats'),
                api.get('/admin/users')
            ]);
            setStats(statsRes.data);
            const { patients = [], doctors = [] } = usersRes.data;
            const allUsers = [
                ...patients.map(p => ({ ...p, role: 'patient' })),
                ...doctors.map(d => ({ ...d, role: 'doctor' }))
            ];
            setUsers(allUsers);
        } catch (err) {
            toast.error("Erreur lors du chargement des données");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleToggleSuspension = async (role, id) => {
        try {
            await api.post(`/admin/users/${role}/${id}/toggle-suspension`);
            toast.success("Statut du compte mis à jour");
            fetchData();
        } catch (err) {
            toast.error("Erreur lors de la modification");
        }
    };

    const handleCreateDoctor = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/doctors/create', newDoctor);
            toast.success("Compte médecin créé avec succès");
            setIsCreatingDoctor(false);
            setNewDoctor({ prenom: '', nom: '', email: '', password: '', specialite: 'generaliste', hopital: '' });
            fetchData();
        } catch (err) {
            toast.error(err.response?.data?.error || "Erreur lors de la création");
        }
    };

    const filteredUsers = users.filter(u =>
        `${u.prenom} ${u.nom} ${u.email}`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading && !stats) return <div className="flex justify-center py-20"><div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div></div>;

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">Console d'administration</h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium">Gestion centralisée des utilisateurs et statistiques globales.</p>
                </div>
                <button
                    onClick={() => setIsCreatingDoctor(true)}
                    className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 dark:shadow-none"
                >
                    <UserPlus size={18} />
                    Ajouter un médecin
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    icon={<Activity className="text-blue-500" />}
                    label="Total Rendez-vous"
                    value={stats?.totalAppointments || 0}
                />
                <StatCard
                    icon={<Users className="text-emerald-500" />}
                    label="Total Patients"
                    value={stats?.totalPatients}
                    trend={stats?.newPatientsLast30Days > 0 ? `+${stats.newPatientsLast30Days} nouveaux` : 'Stable'}
                    positive={true}
                />
                <StatCard
                    icon={<Shield className="text-purple-500" />}
                    label="Médecins Actifs"
                    value={stats?.totalDoctors}
                />
                <StatCard
                    icon={<Hospital className="text-rose-500" />}
                    label="Établissements"
                    value={stats?.totalHospitals || 0}
                />
            </div>

            {/* Main Content */}
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
                <div className="p-6 border-b border-slate-50 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Rechercher un utilisateur..."
                            className="pl-12 pr-6 py-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border-none outline-none focus:ring-2 focus:ring-blue-500 transition-all w-full md:w-80 text-sm font-medium"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2">
                        <button className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-slate-600 transition-colors">
                            <Filter size={18} />
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 bg-slate-50/50 dark:bg-slate-800/30">
                                <th className="px-6 py-4">Utilisateur</th>
                                <th className="px-6 py-4">Rôle</th>
                                <th className="px-6 py-4">Statut</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                            {filteredUsers.map((user) => (
                                <tr key={`${user.role}-${user.id}`} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-blue-500 overflow-hidden">
                                                {user.photoUrl ? <img src={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${user.photoUrl}`} className="h-full w-full object-cover" alt="" /> : user.prenom[0]}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-800 dark:text-white leading-none mb-1">{user.prenom} {user.nom}</p>
                                                <p className="text-xs text-slate-400 font-medium">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${user.role === 'doctor' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
                                            }`}>
                                            {user.role === 'doctor' ? 'Médecin' : 'Patient'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5">
                                        {user.isSuspended ? (
                                            <span className="flex items-center gap-1.5 text-xs font-bold text-red-500">
                                                <XCircle size={14} /> Suspendu
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-500">
                                                <CheckCircle size={14} /> Actif
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-5 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {user.role === 'doctor' && (
                                                <button
                                                    onClick={() => setEditingDoctor(user)}
                                                    className="text-xs font-bold px-4 py-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all"
                                                >
                                                    Modifier
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleToggleSuspension(user.role, user.id)}
                                                className={`text-xs font-bold px-4 py-2 rounded-xl transition-all ${user.isSuspended
                                                    ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                                                    : 'bg-red-50 text-red-600 hover:bg-red-100'
                                                    }`}
                                            >
                                                {user.isSuspended ? 'Réactiver' : 'Suspendre'}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal edit doctor */}
            <AnimatePresence>
                {editingDoctor && (
                    <EditDoctorModal
                        doctor={editingDoctor}
                        onClose={() => { setEditingDoctor(null); fetchData(); }}
                    />
                )}
            </AnimatePresence>

            {/* Modal create doctor */}
            <AnimatePresence>
                {isCreatingDoctor && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-2xl border border-transparent dark:border-slate-800"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-2xl font-black text-slate-800 dark:text-white">Nouveau Médecin</h2>
                                <button onClick={() => setIsCreatingDoctor(false)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                                    <XCircle size={24} className="text-slate-400" />
                                </button>
                            </div>

                            <form onSubmit={handleCreateDoctor} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <Input
                                        label="Prénom"
                                        value={newDoctor.prenom}
                                        onChange={v => setNewDoctor({ ...newDoctor, prenom: v })}
                                    />
                                    <Input
                                        label="Nom"
                                        value={newDoctor.nom}
                                        onChange={v => setNewDoctor({ ...newDoctor, nom: v })}
                                    />
                                </div>
                                <Input
                                    label="Email"
                                    type="email"
                                    value={newDoctor.email}
                                    onChange={v => setNewDoctor({ ...newDoctor, email: v })}
                                />
                                <Input
                                    label="Mot de passe"
                                    type="password"
                                    value={newDoctor.password}
                                    onChange={v => setNewDoctor({ ...newDoctor, password: v })}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-black uppercase text-slate-400 mb-1.5 ml-1">Spécialité</label>
                                        <select
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border-none outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium"
                                            value={newDoctor.specialite}
                                            onChange={e => setNewDoctor({ ...newDoctor, specialite: e.target.value })}
                                        >
                                            <option value="generaliste">Généraliste</option>
                                            <option value="cardiologie">Cardiologue</option>
                                            <option value="ophtalmologie">Ophtalmologue</option>
                                            <option value="orl">ORL</option>
                                            <option value="pediatrie">Pédiatre</option>
                                            <option value="neurologie">Neurologue</option>
                                            <option value="dermatologie">Dermatologue</option>
                                            <option value="rhumatologie">Rhumatologue</option>
                                            <option value="gynecologie">Gynécologue</option>
                                        </select>
                                    </div>
                                    <Input
                                        label="Hôpital"
                                        placeholder="ex: CHU Paris"
                                        value={newDoctor.hopital}
                                        onChange={v => setNewDoctor({ ...newDoctor, hopital: v })}
                                    />
                                </div>
                                <button className="w-full py-4 mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all shadow-xl shadow-blue-200 dark:shadow-none">
                                    Créer le compte
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

function EditDoctorModal({ doctor, onClose }) {
    const [form, setForm] = useState({ ...doctor });
    const [availabilities, setAvailabilities] = useState([]);
    const [loadingAvail, setLoadingAvail] = useState(true);
    const [newAvail, setNewAvail] = useState({ day_of_week: 0, start_time: '09:00', end_time: '17:00', slot_duration: 30 });

    useEffect(() => {
        const fetchAvails = async () => {
            try {
                const { data } = await api.get(`/admin/doctors/${doctor.id}/availabilities`);
                setAvailabilities(data);
            } catch (err) {
                toast.error("Erreur lors du chargement des créneaux");
            } finally {
                setLoadingAvail(false);
            }
        };
        fetchAvails();
    }, [doctor.id]);

    const handleUpdateInfo = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/admin/doctors/${doctor.id}`, form);
            toast.success("Informations mises à jour");
        } catch (err) {
            toast.error("Erreur lors de la mise à jour");
        }
    };

    const handleAddAvail = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post(`/admin/doctors/${doctor.id}/availabilities`, newAvail);
            setAvailabilities([...availabilities, data]);
            toast.success("Créneau ajouté");
        } catch (err) {
            const errorMsg = err.response?.data?.details || err.response?.data?.error || "Erreur lors de l'ajout";
            toast.error(errorMsg, { duration: 5000 });
        }
    };

    const handleDeleteAvail = async (id) => {
        try {
            await api.delete(`/admin/availabilities/${id}`);
            setAvailabilities(availabilities.filter(a => a.id !== id));
            toast.success("Créneau supprimé");
        } catch (err) {
            toast.error("Erreur lors de la suppression");
        }
    };

    const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-2xl border border-transparent dark:border-slate-800 flex flex-col md:flex-row gap-8 max-h-[90vh] overflow-y-auto"
            >
                <div className="flex-1 space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-500">
                                <Shield size={20} />
                            </div>
                            <h2 className="text-2xl font-black text-slate-800 dark:text-white">Modifier le compte</h2>
                        </div>
                        <button onClick={onClose} className="md:hidden p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                            <XCircle size={24} className="text-slate-400" />
                        </button>
                    </div>

                    <form onSubmit={handleUpdateInfo} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <Input label="Prénom" value={form.prenom} onChange={v => setForm({ ...form, prenom: v })} />
                            <Input label="Nom" value={form.nom} onChange={v => setForm({ ...form, nom: v })} />
                        </div>
                        <Input label="Email" type="email" value={form.email} onChange={v => setForm({ ...form, email: v })} />
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1.5 ml-1">Spécialité</label>
                                <select
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border-none outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium"
                                    value={form.specialite}
                                    onChange={e => setForm({ ...form, specialite: e.target.value })}
                                >
                                    <option value="generaliste">Généraliste</option>
                                    <option value="cardiologie">Cardiologue</option>
                                    <option value="ophtalmologie">Ophtalmologue</option>
                                    <option value="orl">ORL</option>
                                    <option value="pediatrie">Pédiatre</option>
                                    <option value="neurologie">Neurologue</option>
                                    <option value="dermatologie">Dermatologue</option>
                                    <option value="rhumatologie">Rhumatologue</option>
                                    <option value="gynecologie">Gynécologue</option>
                                </select>
                            </div>
                            <Input label="Hôpital" value={form.hopital || ''} onChange={v => setForm({ ...form, hopital: v })} />
                        </div>
                        <button className="w-full py-4 mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all shadow-xl shadow-blue-200 dark:shadow-none">
                            Enregistrer les modifications
                        </button>
                    </form>
                </div>

                <div className="w-px bg-slate-100 dark:bg-slate-800 hidden md:block" />

                <div className="flex-1 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-black text-slate-800 dark:text-white">Créneaux horaires</h2>
                        <button onClick={onClose} className="hidden md:block p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                            <XCircle size={24} className="text-slate-400" />
                        </button>
                    </div>

                    <form onSubmit={handleAddAvail} className="p-4 bg-slate-50 dark:bg-slate-950 rounded-3xl space-y-4 shadow-inner">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1.5 ml-1">Jour</label>
                                <select
                                    className="w-full px-4 py-2 bg-white dark:bg-slate-900 rounded-xl border-none outline-none text-xs font-bold"
                                    value={newAvail.day_of_week}
                                    onChange={e => setNewAvail({ ...newAvail, day_of_week: parseInt(e.target.value) })}
                                >
                                    {days.map((d, i) => <option key={i} value={i}>{d}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1.5 ml-1">Durée (min)</label>
                                <input
                                    type="number"
                                    className="w-full px-4 py-2 bg-white dark:bg-slate-900 rounded-xl border-none outline-none text-xs font-bold"
                                    value={newAvail.slot_duration}
                                    onChange={e => setNewAvail({ ...newAvail, slot_duration: parseInt(e.target.value) })}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1.5 ml-1">Début</label>
                                <input
                                    type="time"
                                    className="w-full px-4 py-2 bg-white dark:bg-slate-900 rounded-xl border-none outline-none text-xs font-bold"
                                    value={newAvail.start_time}
                                    onChange={e => setNewAvail({ ...newAvail, start_time: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1.5 ml-1">Fin</label>
                                <input
                                    type="time"
                                    className="w-full px-4 py-2 bg-white dark:bg-slate-900 rounded-xl border-none outline-none text-xs font-bold"
                                    value={newAvail.end_time}
                                    onChange={e => setNewAvail({ ...newAvail, end_time: e.target.value })}
                                />
                            </div>
                        </div>
                        <button className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-emerald-200/50 dark:shadow-none flex items-center justify-center gap-2">
                            <Plus size={16} /> Ajouter le créneau
                        </button>
                    </form>

                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                        {loadingAvail ? (
                            <div className="flex justify-center py-4 text-slate-400"><div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full"></div></div>
                        ) : (
                            availabilities.map(a => (
                                <div key={a.id} className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl group transition-all hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                    <div className="flex flex-col">
                                        <span className="text-xs font-black text-slate-800 dark:text-white">{days[a.day_of_week]}</span>
                                        <span className="text-[10px] text-slate-400 font-bold">{a.start_time.slice(0, 5)} - {a.end_time.slice(0, 5)} ({a.slot_duration} min)</span>
                                    </div>
                                    <button
                                        onClick={() => handleDeleteAvail(a.id)}
                                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))
                        )}
                        {!loadingAvail && availabilities.length === 0 && <div className="text-center text-xs text-slate-400 py-4 italic">Aucun créneau configuré</div>}
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

function StatCard({ icon, label, value, trend, positive }) {
    return (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
                <div className="h-12 w-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
                    {icon}
                </div>
                {trend && (
                    <div className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full ${positive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                        {positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                        {trend}
                    </div>
                )}
            </div>
            <p className="text-sm font-bold text-slate-400 mb-1">{label}</p>
            <p className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">{value}</p>
        </div>
    );
}

function Input({ label, type = "text", placeholder, value, onChange }) {
    return (
        <div>
            <label className="block text-[10px] font-black uppercase text-slate-400 mb-1.5 ml-1">{label}</label>
            <input
                type={type}
                placeholder={placeholder}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border-none outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium"
                value={value}
                onChange={e => onChange(e.target.value)}
                required
            />
        </div>
    );
}
