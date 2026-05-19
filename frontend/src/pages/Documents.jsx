import { useRef, useState, useEffect } from 'react';
import { FileText, Download, FolderOpen, Trash2, Loader2, FileUp, X, Printer, Eye, AlertTriangle } from 'lucide-react';
import api from '../api/client';
import toast from 'react-hot-toast';

export default function Documents() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Modals state
  const [deleteModal, setDeleteModal] = useState({ show: false, doc: null });
  const [previewModal, setPreviewModal] = useState({ show: false, doc: null });

  const fetchDocuments = async () => {
    try {
      const { data } = await api.get('/documents');
      setDocuments(data);
    } catch (err) {
      toast.error('Erreur lors du chargement des documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.includes('pdf')) {
      toast.error('Veuillez sélectionner un fichier PDF');
      return;
    }

    setUploading(true);
    try {
      await api.post('/documents', {
        name: file.name,
        type: 'PDF'
      });
      toast.success('Document importé avec succès');
      fetchDocuments();
    } catch (err) {
      toast.error('Erreur lors de l\'importation');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async () => {
    const { doc } = deleteModal;
    if (!doc) return;

    try {
      await api.delete(`/documents/${doc.id}`);
      setDocuments(prev => prev.filter(d => d.id !== doc.id));
      toast.success('Document supprimé définitivement');
    } catch (err) {
      toast.error('Erreur lors de la suppression');
    } finally {
      setDeleteModal({ show: false, doc: null });
    }
  };

  const handlePrint = (doc) => {
    toast.success(`Préparation de l'impression pour ${doc.name}...`);
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('Veuillez autoriser les pop-ups pour imprimer.');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Impression - ${doc.name}</title>
          <style>
            body { 
              font-family: system-ui, -apple-system, sans-serif; 
              padding: 40px; 
              color: #1e293b; 
              max-width: 800px;
              margin: 0 auto;
            }
            .header { 
              border-bottom: 2px solid #e2e8f0; 
              padding-bottom: 20px; 
              margin-bottom: 40px; 
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
            }
            .title { color: #2563eb; font-size: 28px; font-weight: 800; margin: 0 0 5px 0; }
            .subtitle { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 1.5px; margin: 0; }
            .meta { text-align: right; font-size: 12px; color: #64748b; }
            .doc-info { 
              margin-bottom: 40px; 
              background: #f8fafc; 
              padding: 20px; 
              border-radius: 8px; 
              border: 1px solid #e2e8f0;
              font-size: 14px;
            }
            .doc-info p { margin: 5px 0; }
            .content-title { font-size: 20px; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 20px;}
            .content { line-height: 1.6; font-size: 15px; }
            h3 { font-size: 16px; margin-top: 30px; margin-bottom: 10px; color: #334155; }
            .grid { display: flex; gap: 40px; margin-top: 40px; }
            .grid-item { flex: 1; border: 1px solid #e2e8f0; padding: 15px; border-radius: 6px; }
            .grid-title { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: bold; margin-bottom: 10px; margin-top: 0;}
            .grid-item ul { margin: 0; padding-left: 20px; font-size: 14px;}
            .grid-item p { margin: 0; font-size: 14px; }
            .footer { 
              margin-top: 80px; 
              border-top: 1px solid #e2e8f0; 
              padding-top: 20px; 
              display: flex;
              justify-content: space-between;
            }
            .footer-info { font-size: 12px; color: #64748b; font-style: italic;}
            .signature { text-align: right; }
            .sig-line { border-bottom: 1px solid #cbd5e1; width: 150px; margin-bottom: 5px; margin-left: auto; }
            .sig-text { font-size: 12px; font-weight: bold; color: #334155;}
            @media print {
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="title">HealthConnect</h1>
              <p class="subtitle">Portail Médical Sécurisé</p>
            </div>
            <div class="meta">
              <p style="margin: 0;">Document ID: #${doc.id?.toString().padStart(6, '0')}</p>
              <p style="margin: 5px 0 0 0;">Date: ${new Date(doc.createdAt).toLocaleDateString('fr-FR')}</p>
            </div>
          </div>
          <div class="doc-info">
            <p style="font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: bold; margin-bottom: 15px;">Patient</p>
            <p><strong>Session Patient Actuelle</strong></p>
            <p style="color: #64748b;">Dossier médical informatisé</p>
          </div>
          <h2 class="content-title">${doc.name}</h2>
          <div class="content">
            <p>Ce document constitue une archive numérique sécurisée de vos données de santé.</p>
            
            <h3>Observation Clinique :</h3>
            <p style="font-style: italic; color: #475569;">"Contenu archivé confidentiel. Aucun signe clinique d'urgence au moment de l'examen. Poursuite du traitement en cours et contrôle à 3 mois préconisé."</p>
            
            <div class="grid">
              <div class="grid-item">
                <p class="grid-title">Prescription</p>
                <ul>
                  <li>Examen de contrôle</li>
                  <li>Analyses biologiques</li>
                </ul>
              </div>
              <div class="grid-item">
                <p class="grid-title">Notes</p>
                <p>Dossier complet et à jour.</p>
              </div>
            </div>
          </div>
          <div class="footer">
            <div class="footer-info">
              <p style="margin:0;">HealthConnect Digital Seal</p>
              <p style="margin:5px 0 0 0;">Verifié par le système le ${new Date().toLocaleDateString('fr-FR')}</p>
            </div>
            <div class="signature">
              <div class="sig-line"></div>
              <p class="sig-text">Signature Électronique</p>
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  };

  return (
    <div className="max-w-4xl mx-auto px-4">
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-blue-500">
            <FolderOpen size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">Mes documents</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Gérez vos ordonnances et résultats d'analyses en toute sécurité.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-white dark:bg-slate-900 p-8 shadow-sm border border-slate-100 dark:border-slate-800 transition-all">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-10">
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Espace de stockage sécurisé</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
              Seuls vous et vos praticiens autorisés peuvent consulter ces documents.
            </p>
          </div>
          <button
            type="button"
            onClick={handleUploadClick}
            disabled={uploading}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-500 px-6 py-4 text-sm font-bold text-white hover:bg-blue-600 disabled:opacity-50 transition-all shadow-xl shadow-blue-200/50 dark:shadow-none"
          >
            {uploading ? <Loader2 size={18} className="animate-spin" /> : <FileUp size={18} />}
            Importer un PDF
          </button>
          <input
            type="file"
            accept="application/pdf"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Loader2 size={32} className="animate-spin text-blue-500 mb-4" />
            <p className="text-sm text-slate-500 font-medium tracking-wide italic">Ouverture de votre coffre-fort...</p>
          </div>
        ) : documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center rounded-[2.5rem] bg-slate-50/50 dark:bg-slate-950/20 border-2 border-dashed border-slate-100 dark:border-slate-800 transition-colors">
            <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-[2rem] bg-white dark:bg-slate-900 shadow-sm shadow-slate-200/50 dark:shadow-none">
              <FileText className="text-slate-200 dark:text-slate-700" size={40} />
            </div>
            <h3 className="text-xl font-bold text-slate-700 dark:text-slate-300">Votre dossier est vide</h3>
            <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xs mx-auto mt-3 leading-relaxed">
              Importez vos documents médicaux pour les avoir toujours à portée de main lors de vos consultations.
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {documents.map((doc) => (
              <div key={doc.id} className="group flex items-center justify-between p-4 pl-5 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 transition-all hover:bg-slate-50/50 dark:hover:bg-slate-900 hover:shadow-md hover:border-blue-100 dark:hover:border-blue-900/20">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 dark:bg-red-900/20 text-red-500 transition-transform group-hover:scale-105">
                    <FileText size={24} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block truncate leading-none mb-1.5">{doc.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">PDF</span>
                      <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">{new Date(doc.createdAt).toLocaleDateString('fr-FR')}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewModal({ show: true, doc })}
                    title="Aperçu"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-400 dark:text-slate-500 hover:text-blue-500 dark:hover:text-blue-400 hover:border-blue-200 dark:hover:border-blue-500/50 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Eye size={18} />
                  </button>
                  <button
                    onClick={() => setPreviewModal({ show: true, doc })} // In simulation, preview is often first step to download
                    title="Télécharger"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-400 dark:text-slate-500 hover:text-blue-500 dark:hover:text-blue-400 hover:border-blue-200 dark:hover:border-blue-500/50 transition-all"
                  >
                    <Download size={18} />
                  </button>
                  <button
                    onClick={() => setDeleteModal({ show: true, doc })}
                    title="Supprimer"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-200 dark:text-slate-700 hover:text-red-500 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-500/50 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-[2.5rem] bg-white dark:bg-slate-900 p-8 shadow-2xl border border-transparent dark:border-slate-800 animate-in fade-in zoom-in duration-300">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-[2rem] bg-red-50 dark:bg-red-900/20 text-red-500">
              <AlertTriangle size={40} />
            </div>

            <h3 className="text-center text-xl font-bold text-slate-800 dark:text-white mb-2">
              Supprimer le document ?
            </h3>

            <p className="text-center text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
              Cette action est <span className="font-bold text-red-500">irréversible</span>. Êtes-vous sûr de vouloir supprimer <span className="font-bold text-slate-900 dark:text-slate-100">"{deleteModal.doc?.name}"</span> ?
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal({ show: false, doc: null })}
                className="flex-1 rounded-2xl border border-slate-200 dark:border-slate-800 py-3.5 text-sm font-bold text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 rounded-2xl bg-red-500 hover:bg-red-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-200/50 transition-all"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewModal.show && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-md">
          <div className="w-full max-w-2xl rounded-[2.5rem] bg-white dark:bg-slate-900 shadow-2xl border border-transparent dark:border-slate-800 animate-in fade-in zoom-in duration-300 flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <FileText className="text-red-500" size={20} />
                <h3 className="font-bold text-slate-800 dark:text-white truncate max-w-[200px] md:max-w-none">
                  {previewModal.doc?.name}
                </h3>
              </div>
              <button
                onClick={() => setPreviewModal({ show: false, doc: null })}
                className="p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4 md:p-8 bg-slate-50 dark:bg-slate-950/20">
              <div className="mx-auto w-full max-w-2xl bg-white dark:bg-slate-900 shadow-xl rounded-sm border border-slate-200 dark:border-slate-800 p-8 md:p-12 min-h-[600px] flex flex-col font-serif">
                {/* Document Header */}
                <div className="flex justify-between items-start border-b-2 border-slate-100 dark:border-slate-800 pb-6 mb-8">
                  <div>
                    <h4 className="text-xl font-bold text-blue-600 dark:text-blue-400 mb-1">HealthConnect</h4>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-sans">Portail Médical Sécurisé</p>
                  </div>
                  <div className="text-right text-[11px] text-slate-400 font-sans uppercase tracking-wider">
                    <p>Document ID: #{previewModal.doc?.id?.toString().padStart(6, '0')}</p>
                    <p>Date: {new Date(previewModal.doc?.createdAt).toLocaleDateString('fr-FR')}</p>
                  </div>
                </div>

                {/* Patient Info */}
                <div className="mb-10 bg-slate-50/50 dark:bg-slate-800/30 p-4 rounded font-sans text-sm">
                  <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Patient</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200">Session Patient Actuelle</p>
                  <p className="text-slate-500 dark:text-slate-400 text-xs">Dossier médical informatisé</p>
                </div>

                {/* Main Content */}
                <div className="flex-1 space-y-6 text-slate-700 dark:text-slate-300">
                  <h5 className="text-lg font-bold border-b border-slate-100 dark:border-slate-800 pb-2 mb-4 font-sans text-slate-800 dark:text-white">
                    {previewModal.doc?.name}
                  </h5>

                  <div className="space-y-4 text-sm leading-relaxed">
                    <p>Ce document constitue une archive numérique sécurisée de vos données de santé.</p>

                    <div className="py-4">
                      <p className="font-bold mb-2 underline">Observation Clinique :</p>
                      <p className="italic text-slate-500 dark:text-slate-400">
                        "Contenu archivé confidentiel. Aucun signe clinique d'urgence au moment de l'examen.
                        Poursuite du traitement en cours et contrôle à 3 mois préconisé."
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-8 pt-6">
                      <div className="border border-slate-100 dark:border-slate-800 p-3 rounded">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Prescription</p>
                        <ul className="list-disc list-inside text-xs space-y-1">
                          <li>Examen de contrôle</li>
                          <li>Analyses biologiques</li>
                        </ul>
                      </div>
                      <div className="border border-slate-100 dark:border-slate-800 p-3 rounded">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Notes</p>
                        <p className="text-xs">Dossier complet et à jour.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer / Signature */}
                <div className="mt-12 pt-8 border-t border-slate-100 dark:border-slate-800 flex justify-between items-end italic text-slate-400 text-xs font-sans">
                  <div>
                    <p>HealthConnect Digital Seal</p>
                    <p>Verifié par le système le {new Date().toLocaleDateString('fr-FR')}</p>
                  </div>
                  <div className="text-right">
                    <div className="h-10 w-24 border-b border-slate-200 dark:border-slate-700 mb-1" />
                    <p className="font-bold">Signature Électronique</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex gap-3">
              <button
                onClick={() => handlePrint(previewModal.doc)}
                className="flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <Printer size={18} />
                Imprimer
              </button>
              <button
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-blue-500 py-3 text-sm font-bold text-white shadow-lg shadow-blue-200/50 hover:bg-blue-600 transition-all"
              >
                <Download size={18} />
                Télécharger
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
