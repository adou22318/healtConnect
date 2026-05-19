import { useState } from 'react';
import toast from 'react-hot-toast';
import { Settings as SettingsIcon, Bell, Trash2, Save } from 'lucide-react';
import api from '../api/client';

function Toggle({ enabled, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${enabled ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-700'
        }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transform transition-transform translate-y-[2px] ${enabled ? 'translate-x-[22px]' : 'translate-x-[2px]'
          }`}
      />
    </button>
  );
}

export default function Settings() {
  const [smsRemindersEnabled, setSmsRemindersEnabled] = useState(true);
  const [emailNotificationsEnabled, setEmailNotificationsEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/profile/settings', {
        smsRemindersEnabled,
        emailNotificationsEnabled,
      });
      toast.success('Paramètres enregistrés');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de la sauvegarde des paramètres');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    setShowDeleteModal(true);
  };

  const confirmDeleteAccount = async () => {
    setDeleting(true);
    setShowDeleteModal(false);
    try {
      await api.delete('/profile');
      localStorage.removeItem('healthconnect_token');
      localStorage.removeItem('healthconnect_user');
      toast.success('Votre compte a été supprimé');
      window.location.href = '/';
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de la suppression du compte');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-900/20">
            <SettingsIcon size={20} className="text-blue-500 dark:text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">Paramètres</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Personnalisez vos préférences et la gestion de votre compte.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        {/* Notifications */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 p-6 shadow-sm transition-colors">
          <div className="flex items-center gap-2 mb-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <Bell size={15} className="text-blue-500 dark:text-blue-400" />
            </div>
            <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200">Notifications</h2>
          </div>
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-6">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Rappels de rendez-vous par SMS
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Recevez un SMS avant chaque rendez-vous pour ne rien oublier.
                </p>
              </div>
              <Toggle enabled={smsRemindersEnabled} onChange={setSmsRemindersEnabled} />
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800" />

            <div className="flex items-center justify-between gap-6">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Notifications par email</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Confirmation de rendez-vous, rappels et informations importantes par email.
                </p>
              </div>
              <Toggle
                enabled={emailNotificationsEnabled}
                onChange={setEmailNotificationsEnabled}
              />
            </div>
          </div>
        </section>

        {/* Account */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 p-6 shadow-sm transition-colors">
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200 mb-1">Compte</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Vous pouvez à tout moment demander la suppression définitive de votre compte.
          </p>
          <button
            type="button"
            onClick={handleDeleteAccount}
            disabled={deleting}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-900/30 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-red-500 dark:text-red-400 hover:bg-red-50 hover:border-red-300 dark:hover:bg-red-900/20 dark:hover:border-red-800 disabled:opacity-60 transition-colors"
          >
            <Trash2 size={15} />
            {deleting ? 'Suppression...' : 'Supprimer mon compte'}
          </button>
        </section>
      </div>

      <div className="flex justify-end mt-6">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-60 transition-colors shadow-sm shadow-blue-200/50 dark:shadow-none"
        >
          <Save size={15} />
          {saving ? 'Enregistrement...' : 'Enregistrer les paramètres'}
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-black/70 backdrop-blur-sm p-4" onClick={() => setShowDeleteModal(false)}>
          <div className="relative w-full max-w-sm rounded-[2rem] bg-white dark:bg-slate-900 p-8 shadow-2xl border border-transparent dark:border-slate-800" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400 mb-6 border border-red-100 dark:border-red-900/30">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Supprimer votre compte ?</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-8">
                Cette action est irréversible. Vous perdrez tout accès à vos rendez-vous et documents.
              </p>

              <div className="flex w-full gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 rounded-2xl border border-slate-200 dark:border-slate-700 py-3.5 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                >
                  Annuler
                </button>
                <button
                  onClick={confirmDeleteAccount}
                  className="flex-1 rounded-2xl bg-red-500 py-3.5 text-sm font-bold text-white hover:bg-red-600 transition-all shadow-lg shadow-red-200/50 dark:shadow-none"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>

  );
}
