import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="max-w-md w-full text-center">
                {/* Animated illustration */}
                <div className="relative mx-auto mb-8 flex h-40 w-40 items-center justify-center">
                    <div className="absolute inset-0 rounded-full bg-blue-100 animate-pulse" />
                    <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-white shadow-lg shadow-blue-100">
                        <span className="text-5xl font-black text-blue-200 select-none">404</span>
                    </div>
                </div>

                <h1 className="text-2xl font-bold text-slate-800 mb-2">Page introuvable</h1>
                <p className="text-sm text-slate-500 mb-8 leading-relaxed">
                    Cette page n'existe pas ou a été déplacée.<br />
                    Vérifiez l'URL ou retournez à l'accueil.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button
                        onClick={() => window.history.back()}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                    >
                        <ArrowLeft size={15} />
                        Page précédente
                    </button>
                    <Link
                        to="/"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-600 transition-colors no-underline shadow-sm shadow-blue-200/50"
                    >
                        <Home size={15} />
                        Retour à l'accueil
                    </Link>
                </div>
            </div>
        </div>
    );
}
