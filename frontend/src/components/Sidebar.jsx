import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Stethoscope,
    Calendar,
    FileText,
    Settings,
    LogOut,
    X,
    CalendarDays,
    Shield
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const patientLinks = [
    { to: '/', label: 'Tableau de bord', icon: LayoutDashboard },
    { to: '/doctors', label: 'Médecins', icon: Stethoscope },
    { to: '/my-appointments', label: 'Mes rendez-vous', icon: Calendar },
    { to: '/documents', label: 'Documents', icon: FileText },
    { to: '/settings', label: 'Paramètres', icon: Settings },
];

const doctorLinks = [
    { to: '/', label: 'Tableau de bord', icon: LayoutDashboard },
    { to: '/doctor-appointments', label: 'Mon agenda', icon: CalendarDays },
    { to: '/settings', label: 'Paramètres', icon: Settings },
];

const adminLinks = [
    { to: '/admin', label: 'Administration', icon: Shield },
    { to: '/settings', label: 'Paramètres', icon: Settings },
];

const guestLinks = [
    { to: '/', label: 'Accueil', icon: LayoutDashboard },
    { to: '/doctors', label: 'Médecins', icon: Stethoscope },
];

export default function Sidebar({ open, onClose }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const links = user?.role === 'admin'
        ? adminLinks
        : user?.role === 'doctor'
            ? doctorLinks
            : user?.role === 'patient'
                ? patientLinks
                : guestLinks;

    const handleLogout = () => {
        logout();
        navigate('/');
        onClose?.();
    };

    return (
        <>
            {/* Mobile overlay */}
            {open && (
                <div
                    className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden transition-opacity"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed top-0 left-0 z-50 flex h-full w-64 flex-col bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 transition-all duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto ${open ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
                    }`}
            >
                {/* Logo */}
                <div className="flex h-16 items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800">
                    <NavLink
                        to="/"
                        onClick={onClose}
                        className="flex items-center gap-2.5 no-underline"
                    >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500 shadow-sm shadow-blue-200">
                            <Stethoscope size={18} className="text-white" />
                        </div>
                        <span className="text-lg font-bold text-slate-800 dark:text-white">
                            Health<span className="text-blue-500">Connect</span>
                        </span>
                    </NavLink>
                    <button
                        onClick={onClose}
                        aria-label="Fermer le menu"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden transition-colors"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto px-3 py-4">
                    <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Menu principal
                    </p>
                    <ul className="space-y-1">
                        {links.map(({ to, label, icon: Icon }) => (
                            <li key={to}>
                                <NavLink
                                    to={to}
                                    end={to === '/'}
                                    onClick={onClose}
                                    className={({ isActive }) =>
                                        `group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-150 no-underline ${isActive
                                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 shadow-sm'
                                            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-700 dark:hover:text-slate-200'
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <div
                                                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${isActive
                                                    ? 'bg-blue-500 text-white shadow-sm shadow-blue-300/30'
                                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:bg-slate-200 dark:group-hover:bg-slate-700 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                                                    }`}
                                            >
                                                <Icon size={16} aria-hidden="true" />
                                            </div>
                                            <span className="flex-1">{label}</span>
                                        </>
                                    )}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* User section */}
                <div className="border-t border-slate-100 dark:border-slate-800 p-4">
                    {user ? (
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-xs font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-800 overflow-hidden">
                                {user.photoUrl ? (
                                    <img src={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${user.photoUrl}`} className="h-full w-full object-cover" alt="" />
                                ) : (
                                    <>{user.prenom?.[0]}{user.nom?.[0]}</>
                                )}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                                    {user.prenom} {user.nom}
                                </p>
                                <p className="truncate text-[11px] text-slate-400 dark:text-slate-500 capitalize leading-tight">
                                    {user.role === 'doctor' ? 'Médecin' : user.role === 'admin' ? 'Administrateur' : 'Patient'}
                                </p>
                            </div>
                            <button
                                onClick={handleLogout}
                                aria-label="Déconnexion"
                                title="Déconnexion"
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 dark:text-slate-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                            >
                                <LogOut size={16} />
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2">
                            <NavLink
                                to="/login"
                                onClick={onClose}
                                className="flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 no-underline transition-colors"
                            >
                                Connexion
                            </NavLink>
                            <NavLink
                                to="/register"
                                onClick={onClose}
                                className="flex items-center justify-center rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-600 no-underline transition-colors shadow-sm shadow-blue-200/50"
                            >
                                Inscription
                            </NavLink>
                        </div>
                    )}
                </div>
            </aside>
        </>
    );
}
