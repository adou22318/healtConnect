import { NavLink } from 'react-router-dom';
import { Stethoscope, Github, Twitter, Linkedin, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="mt-auto border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 lg:gap-8">
                    {/* Brand & Mission */}
                    <div className="col-span-1 md:col-span-1">
                        <div className="flex items-center gap-2.5 mb-6">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 shadow-lg shadow-blue-200 dark:shadow-none">
                                <Stethoscope size={22} className="text-white" />
                            </div>
                            <span className="text-xl font-bold text-slate-800 dark:text-white">
                                Health<span className="text-blue-500">Connect</span>
                            </span>
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
                            Votre santé, notre priorité. Simplifiez vos rendez-vous médicaux avec une plateforme moderne, sécurisée et intuitive.
                        </p>
                        <div className="flex items-center gap-4">
                            <a href="https://x.com/abdoulayema99" className="h-9 w-9 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-500 dark:hover:text-blue-400 transition-all" target="_blank">
                                <Twitter size={18} />
                            </a>
                            <a href="https://www.linkedin.com/in/abdoulaye-ma%C3%AFga-41326a320/" className="h-9 w-9 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-500 dark:hover:text-blue-400 transition-all" target="_blank">
                                <Linkedin size={18} />
                            </a>
                            <a href="https://github.com/adou-eliott" className="h-9 w-9 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-500 dark:hover:text-blue-400 transition-all" target="_blank">
                                <Github size={18} />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-6">Plateforme</h3>
                        <ul className="space-y-4">
                            <li>
                                <NavLink to="/" className="text-sm text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors no-underline">
                                    Accueil
                                </NavLink>
                            </li>
                            <li>
                                <NavLink to="/doctors" className="text-sm text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors no-underline">
                                    Trouver un médecin
                                </NavLink>
                            </li>
                            <li>
                                <NavLink to="/my-appointments" className="text-sm text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors no-underline">
                                    Mes rendez-vous
                                </NavLink>
                            </li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-6">Contact</h3>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <Mail size={16} className="text-blue-500 mt-0.5 shrink-0" />
                                <span className="text-sm text-slate-500 dark:text-slate-400">abdoulayema99@gmail.com</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <Phone size={16} className="text-blue-500 mt-0.5 shrink-0" />
                                <span className="text-sm text-slate-500 dark:text-slate-400">98 76 35 81</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <MapPin size={16} className="text-blue-500 mt-0.5 shrink-0" />
                                <span className="text-sm text-slate-500 dark:text-slate-400">75001 Bamako, Mali</span>
                            </li>
                        </ul>
                    </div>

                    {/* Newsletter / App Info */}
                    <div>
                        <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-6">Application</h3>
                        <div className="rounded-2xl bg-blue-500/5 dark:bg-blue-500/10 p-5 border border-blue-500/10">
                            <p className="text-xs text-blue-600 dark:text-blue-400 font-medium leading-relaxed">
                                Téléchargez notre application mobile pour gérer vos rendez-vous encore plus facilement.
                            </p>
                            <button className="mt-4 w-full rounded-xl bg-blue-500 py-2.5 text-xs font-bold text-white hover:bg-blue-600 transition-all shadow-md shadow-blue-200/50 dark:shadow-none">
                                Bientôt disponible
                            </button>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-12 pt-8 border-t border-slate-50 dark:border-slate-800/50 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <p className="text-xs text-slate-400 dark:text-slate-600 font-medium">
                        &copy; {currentYear} HealthConnect. Tous droits réservés.
                    </p>
                    <div className="flex gap-6">
                        <a href="#" className="text-[11px] font-bold text-slate-400 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-400 transition-colors uppercase tracking-tight">Mentions légales</a>
                        <a href="#" className="text-[11px] font-bold text-slate-400 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-400 transition-colors uppercase tracking-tight">Confidentialité</a>
                        <a href="#" className="text-[11px] font-bold text-slate-400 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-400 transition-colors uppercase tracking-tight">Cookies</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
