import { useState, useEffect } from 'react';
import { Info, User, Lock, Mail, Phone as PhoneIcon, Shield, CheckCircle, FileEdit, Eye, EyeOff, Camera } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

function PhotoUpload({ currentPhoto, onUploadSuccess }) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('photo', file);

    setUploading(true);
    try {
      const { data } = await api.post('/upload/profile-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Photo mise à jour !');
      onUploadSuccess(data.photoUrl);
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur lors de l'upload");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="relative group">
      <div className="h-24 w-24 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 border-4 border-white dark:border-slate-900 shadow-lg transition-transform group-hover:scale-105">
        {currentPhoto ? (
          <img
            src={currentPhoto.startsWith('http') ? currentPhoto : `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${currentPhoto}`}
            className="h-full w-full object-cover"
            alt="Profil"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-slate-400">
            <User size={40} />
          </div>
        )}
      </div>
      <label className="absolute bottom-0 right-0 p-1.5 bg-blue-500 rounded-full text-white shadow-md cursor-pointer hover:bg-blue-600 transition-colors">
        <Camera size={14} />
        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} disabled={uploading} />
      </label>
      {uploading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-full">
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}
    </div>
  );
}

const AMO_REGEX = /^\d{10}$/;

// PasswordSection is now integrated into the main views to avoid nested form issues and provide a better UX.

function PatientProfileView({ user, updateUser }) {
  const [form, setForm] = useState({
    nom: user?.nom || '',
    prenom: user?.prenom || '',
    email: user?.email || '',
    telephone: user?.telephone || '',
    numero_amo: user?.numero_amo || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [saving, setSaving] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      nom: user?.nom || '',
      prenom: user?.prenom || '',
      email: user?.email || '',
      telephone: user?.telephone || '',
      numero_amo: user?.numero_amo || '',
    }));
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate profile fields
    if (!form.telephone?.trim()) {
      toast.error('Le numéro de téléphone est obligatoire.');
      return;
    }
    if (!AMO_REGEX.test(form.numero_amo?.trim())) {
      toast.error('Le numéro AMO doit contenir exactement 10 chiffres.');
      return;
    }

    // Validate password fields if provided
    if (form.newPassword || form.currentPassword) {
      if (!form.currentPassword) {
        toast.error('Veuillez saisir votre mot de passe actuel.');
        return;
      }
      if (form.newPassword !== form.confirmPassword) {
        toast.error('Les nouveaux mots de passe ne correspondent pas.');
        return;
      }
      if (form.newPassword.length < 8) {
        toast.error('Le nouveau mot de passe doit faire au moins 8 caractères.');
        return;
      }
    }

    setSaving(true);
    try {
      const response = await api.put('/profile', form);
      toast.success('Profil mis à jour avec succès !');
      
      // Update global auth state instantly
      updateUser(response.data);

      if (response.data.passwordChanged) {
        toast.success('Votre mot de passe a également été modifié.');
        setForm(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de la mise à jour.');
    } finally {
      setSaving(false);
    }
  };

  // Profile completion percentage
  const getCompletion = () => {
    const fields = ['nom', 'prenom', 'email', 'telephone', 'numero_amo'];
    let completed = 0;
    fields.forEach((key) => {
      const value = form[key]?.toString().trim();
      if (!value) return;
      if (key === 'numero_amo') {
        if (AMO_REGEX.test(value)) completed += 1;
      } else {
        completed += 1;
      }
    });
    return Math.round((completed / fields.length) * 100);
  };

  const completion = getCompletion();

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-5">
        {/* Profile completion */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-transparent dark:border-slate-800 transition-colors">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Complétion du profil
            </span>
            <span className={`text-sm font-bold ${completion === 100 ? 'text-emerald-500' : 'text-blue-500'}`}>
              {completion}%
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${completion === 100 ? 'bg-emerald-500 text-white' : 'bg-gradient-to-r from-blue-400 to-blue-600'}`}
              style={{ width: `${completion}%` }}
              role="progressbar"
              aria-valuenow={completion}
              aria-valuemin="0"
              aria-valuemax="100"
            />
          </div>
        </div>

        {/* Photo upload */}
        <div className="flex justify-center mb-6">
          <PhotoUpload
            currentPhoto={user.photoUrl}
            onUploadSuccess={(url) => updateUser({ photoUrl: url })}
          />
        </div>

        {/* Personal info */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm border border-transparent dark:border-slate-800 transition-colors">
          <div className="flex items-center gap-2 mb-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <User size={15} className="text-blue-500 dark:text-blue-400" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-slate-800 dark:text-white">
              Informations personnelles
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Nom</label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={15} aria-hidden="true" />
                <input
                  name="nom"
                  value={form.nom}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 focus:border-blue-300 dark:focus:border-blue-700 bg-white dark:bg-slate-950 dark:text-white transition-all shadow-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Prénom</label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={15} aria-hidden="true" />
                <input
                  name="prenom"
                  value={form.prenom}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 focus:border-blue-300 dark:focus:border-blue-700 bg-white dark:bg-slate-950 dark:text-white transition-all shadow-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={15} aria-hidden="true" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 focus:border-blue-300 dark:focus:border-blue-700 bg-white dark:bg-slate-950 dark:text-white transition-all shadow-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Téléphone</label>
              <div className="relative">
                <PhoneIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={15} aria-hidden="true" />
                <input
                  name="telephone"
                  value={form.telephone}
                  onChange={handleChange}
                  placeholder="0612345678"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 focus:border-blue-300 dark:focus:border-blue-700 bg-white dark:bg-slate-950 dark:text-white transition-all shadow-sm"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Medical info */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm border border-transparent dark:border-slate-800 transition-colors">
          <div className="flex items-center gap-2 mb-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
              <Info size={15} className="text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-slate-800 dark:text-white">
              Informations médicales
            </h2>
          </div>
          <div>
            <label className="flex items-center text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 gap-1.5">
              Numéro AMO (10 chiffres)
              <span
                className="inline-flex items-center justify-center rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-500 dark:text-blue-400 p-0.5"
                title="Numéro d'Assuré de Maladie Obligatoire"
              >
                <Info size={12} aria-hidden="true" />
              </span>
            </label>
            <input
              name="numero_amo"
              value={form.numero_amo}
              onChange={handleChange}
              placeholder="Ex: 1234567890"
              maxLength={10}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 focus:border-blue-300 dark:focus:border-blue-700 bg-white dark:bg-slate-950 dark:text-white transition-all shadow-sm"
            />
          </div>
        </section>

        {/* Password integration */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm border border-transparent dark:border-slate-800 transition-colors">
          <div className="flex items-center gap-2 mb-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-900/20">
              <Lock size={15} className="text-amber-500 dark:text-amber-400" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-slate-800 dark:text-white">Changer le mot de passe (optionnel)</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Mot de passe actuel</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={15} />
                <input
                  type={showCurrent ? "text" : "password"}
                  name="currentPassword"
                  value={form.currentPassword}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 pl-9 pr-10 py-2.5 text-sm focus:outline-none bg-white dark:bg-slate-950 dark:text-white"
                />
                <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Nouveau</label>
              <div className="relative">
                <Shield className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={15} />
                <input
                  type={showNew ? "text" : "password"}
                  name="newPassword"
                  value={form.newPassword}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 pl-9 pr-10 py-2.5 text-sm focus:outline-none bg-white dark:bg-slate-950 dark:text-white"
                />
                <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Confirmation</label>
              <div className="relative">
                <Shield className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={15} />
                <input
                  type={showConfirm ? "text" : "password"}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 pl-9 pr-10 py-2.5 text-sm focus:outline-none bg-white dark:bg-slate-950 dark:text-white"
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="flex justify-end mt-6">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-60 transition-colors shadow-sm shadow-emerald-200/50"
        >
          <CheckCircle size={15} aria-hidden="true" />
          {saving ? 'Enregistrement...' : 'Valider'}
        </button>
      </div>
    </form>
  );
}

function DoctorProfileView({ user, updateUser }) {
  const [biographie, setBiographie] = useState(user?.biographie || '');
  const [email, setEmail] = useState(user?.email || '');
  const [telephone, setTelephone] = useState(user?.telephone || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    setBiographie(user?.biographie || '');
    setEmail(user?.email || '');
    setTelephone(user?.telephone || '');
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword || currentPassword) {
      if (!currentPassword) {
        toast.error('Veuillez saisir votre mot de passe actuel.');
        return;
      }
      if (newPassword !== confirmPassword) {
        toast.error('Les nouveaux mots de passe ne correspondent pas.');
        return;
      }
      if (newPassword.length < 8) {
        toast.error('Le nouveau mot de passe doit faire au moins 8 caractères.');
        return;
      }
    }

    setSaving(true);
    try {
      const response = await api.put('/profile', {
        biographie,
        email,
        telephone,
        currentPassword,
        newPassword
      });
      toast.success('Profil mis à jour');
      
      // Update global auth state instantly
      updateUser(response.data);

      if (response.data.passwordChanged) {
        toast.success('Mot de passe mis à jour également');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-5">
        {/* Doctor info (read-only) */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm border border-transparent dark:border-slate-800 transition-colors">
          <div className="flex items-center gap-2 mb-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <User size={15} className="text-blue-500 dark:text-blue-400" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-slate-800 dark:text-white">Profil médecin</h2>
          </div>

          {/* Doctor card header */}
          <div className="flex items-center gap-4 rounded-xl bg-gradient-to-r from-blue-50 to-blue-50/30 dark:from-blue-900/20 dark:to-blue-900/10 border border-blue-100 dark:border-blue-800 p-4 mb-5">
            <PhotoUpload
              currentPhoto={user.photoUrl}
              onUploadSuccess={(url) => updateUser({ photoUrl: url })}
            />
            <div>
              <p className="font-bold text-slate-800 dark:text-white">
                Dr {user?.prenom} {user?.nom}
              </p>
              <span className="inline-flex items-center rounded-full bg-blue-100 dark:bg-blue-900/40 px-2.5 py-0.5 text-xs font-semibold capitalize text-blue-600 dark:text-blue-400 mt-1">
                {user?.specialite}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">
            Les champs nom, prénom et spécialité sont gérés par l'administrateur. L'email et le téléphone peuvent être modifiés pour la connexion.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Nom</label>
              <input
                value={user?.nom || ''}
                readOnly
                disabled
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Prénom</label>
              <input
                value={user?.prenom || ''}
                readOnly
                disabled
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email (Login)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm focus:outline-none bg-white dark:bg-slate-950 dark:text-white transition-all shadow-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Téléphone</label>
              <input
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm focus:outline-none bg-white dark:bg-slate-950 dark:text-white transition-all shadow-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Spécialité</label>
              <input
                value={user?.specialite || ''}
                readOnly
                disabled
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed"
              />
            </div>
          </div>
        </section>

        {/* Bio */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm border border-transparent dark:border-slate-800 transition-colors">
          <div className="flex items-center gap-2 mb-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 dark:bg-violet-900/20">
              <FileEdit size={15} className="text-violet-500 dark:text-violet-400" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-slate-800 dark:text-white">À propos</h2>
          </div>
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Biographie</label>
          <textarea
            value={biographie}
            onChange={(e) => setBiographie(e.target.value)}
            rows={4}
            placeholder="Présentez-vous aux patients..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm focus:outline-none bg-white dark:bg-slate-950 dark:text-white transition-all resize-none shadow-sm"
          />
        </section>

        {/* Password integration */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm border border-transparent dark:border-slate-800 transition-colors">
          <div className="flex items-center gap-2 mb-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-900/20">
              <Lock size={15} className="text-amber-500 dark:text-amber-400" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-slate-800 dark:text-white">Changer le mot de passe (optionnel)</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Actuel</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={15} />
                <input
                  type={showCurrent ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 pl-9 pr-10 py-2.5 text-sm focus:outline-none bg-white dark:bg-slate-950 dark:text-white"
                />
                <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Nouveau</label>
              <div className="relative">
                <Shield className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={15} />
                <input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 pl-9 pr-10 py-2.5 text-sm focus:outline-none bg-white dark:bg-slate-950 dark:text-white"
                />
                <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Confirmation</label>
              <div className="relative">
                <Shield className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={15} />
                <input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 pl-9 pr-10 py-2.5 text-sm focus:outline-none bg-white dark:bg-slate-950 dark:text-white"
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="flex justify-end mt-6">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-60 transition-colors shadow-sm shadow-emerald-200/50"
        >
          <CheckCircle size={15} aria-hidden="true" />
          {saving ? 'Enregistrement...' : 'Valider'}
        </button>
      </div>
    </form>
  );
}

function AdminProfileView({ user, updateUser }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error('Veuillez saisir votre mot de passe actuel.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Les nouveaux mots de passe ne correspondent pas.');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('Le nouveau mot de passe doit faire au moins 8 caractères.');
      return;
    }
    setSaving(true);
    try {
      const response = await api.put('/profile', { currentPassword, newPassword });
      toast.success('Mot de passe mis à jour avec succès');
      
      // Update global auth state
      updateUser(response.data);

      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm border border-transparent dark:border-slate-800 transition-colors">
        <div className="flex items-center gap-2 mb-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/20">
            <Shield size={15} className="text-blue-500 dark:text-blue-400" />
          </div>
          <h2 className="text-base font-semibold text-slate-800 dark:text-white">Compte Administrateur</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Nom</label>
            <input value={user?.nom || ''} readOnly disabled className="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 text-slate-500 cursor-not-allowed" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Prénom</label>
            <input value={user?.prenom || ''} readOnly disabled className="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 text-slate-500 cursor-not-allowed" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email</label>
            <input value={user?.email || ''} readOnly disabled className="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 text-slate-500 cursor-not-allowed" />
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit}>
        <section className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm border border-transparent dark:border-slate-800 transition-colors">
          <div className="flex items-center gap-2 mb-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-900/20">
              <Lock size={15} className="text-amber-500 dark:text-amber-400" />
            </div>
            <h2 className="text-base font-semibold text-slate-800 dark:text-white">Changer le mot de passe</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Actuel</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                <input type={showCurrent ? 'text' : 'password'} value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 pl-9 pr-10 py-2.5 text-sm focus:outline-none bg-white dark:bg-slate-950 dark:text-white" />
                <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}</button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Nouveau</label>
              <div className="relative">
                <Shield className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                <input type={showNew ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 pl-9 pr-10 py-2.5 text-sm focus:outline-none bg-white dark:bg-slate-950 dark:text-white" />
                <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{showNew ? <EyeOff size={15} /> : <Eye size={15} />}</button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Confirmation</label>
              <div className="relative">
                <Shield className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                <input type={showConfirm ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 pl-9 pr-10 py-2.5 text-sm focus:outline-none bg-white dark:bg-slate-950 dark:text-white" />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}</button>
              </div>
            </div>
          </div>
        </section>
        <div className="flex justify-end mt-6">
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-60 transition-colors shadow-sm shadow-emerald-200/50">
            <CheckCircle size={15} />
            {saving ? 'Enregistrement...' : 'Mettre à jour'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function Profile() {
  const { user, updateUser } = useAuth();

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-900/20">
            <User size={20} className="text-blue-500 dark:text-blue-400" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">Mon profil</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {user.role === 'patient'
                ? 'Gérez vos informations personnelles et médicales.'
                : user.role === 'doctor'
                  ? 'Consultez votre profil et mettez à jour votre biographie.'
                  : 'Gérez votre compte administrateur.'}
            </p>
          </div>
        </div>
      </div>

      {user.role === 'patient' ? (
        <PatientProfileView user={user} updateUser={updateUser} />
      ) : user.role === 'doctor' ? (
        <DoctorProfileView user={user} updateUser={updateUser} />
      ) : (
        <AdminProfileView user={user} updateUser={updateUser} />
      )}
    </div>
  );
}
