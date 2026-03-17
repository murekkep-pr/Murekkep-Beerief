import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { briefApi } from '../api/briefApi';
import { useSelector } from 'react-redux';
import { 
  ArrowLeft, Download, Upload, CheckCircle, Clock, FileText, 
  MessageSquare, UserCircle, RefreshCcw, Loader2, Lightbulb, Trash2, Send, Wand2, Sparkles, Save, Users 
} from 'lucide-react';
import { toast } from 'react-toastify';

export default function BriefDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector(s => s.auth.user);
  const userRole = user?.role;
  const userId = user?.id;

  const [brief, setBrief] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('detail'); // detail, files, revisions, tasks, comments

  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  // Creative Idea Form
  const [ideaForm, setIdeaForm] = useState({ title: '', content: '', approach: '' });
  const [ideaFile, setIdeaFile] = useState(null);
  const [submittingIdea, setSubmittingIdea] = useState(false);

  // Focus Task State
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [assignDropdownId, setAssignDropdownId] = useState(null);

  // File Uploading States
  const [uploading, setUploading] = useState(false);

  // Revision Modal State
  const [showRevModal, setShowRevModal] = useState(false);
  const [revForm, setRevForm] = useState({ targetUserId: '', content: '', deadline: '' });
  const [revFile, setRevFile] = useState(null);
  const [submittingRev, setSubmittingRev] = useState(false);

  // General Confirm Modals State
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Copywriting Workspace State
  const [copyText, setCopyText] = useState('');
  const [isSavingText, setIsSavingText] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [selectedAiActions, setSelectedAiActions] = useState([]); // Multi-select support
  const [isAiWizardOpen, setIsAiWizardOpen] = useState(false);

  const ENABLE_AI_ASSISTANT = true; // Central Toggle

  useEffect(() => {
    fetchBrief();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchBrief = () => {
    briefApi.getById(id)
      .then(res => {
        const data = res.data || res;
        setBrief(data);
        setCopyText(data.copywritingText || '');
      })
      .catch(err => {
        console.error(err);
        toast.error('Brief detayları yüklenemedi.');
      })
      .finally(() => setLoading(false));
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      await briefApi.addComment(id, { message: commentText });
      setCommentText('');
      fetchBrief(); // Yorumları yenile
      toast.success('Yorum eklendi.');
    } catch (err) {
      toast.error('Yorum eklenemedi.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleTaskToggle = async (taskId) => {
    try {
      await briefApi.toggleTask(id, taskId);
      fetchBrief();
    } catch(err) {
      console.error(err);
    }
  };

  const handleAddBriefTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      await briefApi.addTask(id, { title: newTaskTitle });
      setNewTaskTitle('');
      fetchBrief();
      toast.success('Yeni alt görev eklendi.');
    } catch {
      toast.error('Görev eklenirken hata oluştu.');
    }
  };

  const handleAssignUser = async (taskId, userToAssignId) => {
    try {
      await briefApi.assignUserToTask(id, taskId, { userId: parseInt(userToAssignId) });
      setAssignDropdownId(null);
      fetchBrief();
      toast.success('Kişi ataması yapıldı.');
    } catch {
      toast.error('Atama sırasında hata oluştu.');
    }
  };

  const handleDeleteBrief = async () => {
    setActionLoading(true);
    try {
      await briefApi.delete(id);
      toast.success('Brief başarıyla silindi.');
      navigate('/briefs');
    } catch (err) {
      toast.error('Brief silinirken bir hata oluştu.');
    } finally {
      setActionLoading(false);
      setShowDeleteModal(false);
    }
  };

  const handleToggleSentToClient = async () => {
    const isSent = !brief.sentToClient;
    try {
      await briefApi.sendToClient(id, isSent);
      toast.success(isSent ? 'Müşteriye gönderildi olarak işaretlendi.' : 'Müşteriye gönderilmedi olarak işaretlendi.');
      fetchBrief();
    } catch (err) {
      toast.error('İşaretleme başarısız oldu.');
    }
  };

  const handleAddIdea = async (e) => {
    e.preventDefault();
    if (!ideaForm.title.trim()) {
      toast.warning('Lütfen bir başlık girin.');
      return;
    }
    setSubmittingIdea(true);
    try {
      let fileUrl = null;
      if (ideaFile) {
        const formData = new FormData();
        formData.append('file', ideaFile);
        const uploadRes = await briefApi.uploadCreativeIdeaFile(id, formData);
        fileUrl = uploadRes.url;
      }

      await briefApi.addCreativeIdea(id, { ...ideaForm, fileUrl });
      setIdeaForm({ title: '', content: '', approach: '' });
      setIdeaFile(null);
      toast.success('Yaratıcı fikir eklendi.');
      fetchBrief();
    } catch (err) {
      toast.error('Yaratıcı fikir eklenemedi.');
    } finally {
      setSubmittingIdea(false);
    }
  };

  const handleAddRevision = async (e) => {
    e.preventDefault();
    if (!revForm.targetUserId || !revForm.content.trim()) {
      toast.warning('Lütfen kişi ve açıklama alanlarını doldurun.');
      return;
    }
    setSubmittingRev(true);
    try {
      let fileUrl = null;
      if (revFile) {
        const formData = new FormData();
        formData.append('file', revFile);
        const uploadRes = await briefApi.uploadRevisionFile(id, formData);
        fileUrl = uploadRes.url;
      }

      await briefApi.addRevision(id, {
        targetUserId: parseInt(revForm.targetUserId),
        content: revForm.content,
        deadline: revForm.deadline || null,
        fileUrl
      });
      setShowRevModal(false);
      setRevForm({ targetUserId: '', content: '', deadline: '' });
      setRevFile(null);
      toast.success('Revize talebi oluşturuldu.');
      fetchBrief();
      setActiveTab('revisions'); // Revize tabına geç
    } catch (err) {
      toast.error('Revize talebi eklenemedi.');
    } finally {
      setSubmittingRev(false);
    }
  };

  const handleDeleteRevision = async (revId) => {
    if (!confirm('Bu revizeyi iptal etmek istediğinize emin misiniz?')) return;
    try {
      await briefApi.deleteRevision(id, revId);
      toast.success('Revize iptal edildi.');
      fetchBrief();
    } catch {
      toast.error('Revize iptal edilemedi.');
    }
  };

  const handleFileUpload = async (e, type) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }

    try {
      if (type === 'work') await briefApi.uploadWorkFile(id, formData);
      else if (type === 'definition') await briefApi.uploadDefinitionDoc(id, formData);
      else if (type === 'example') await briefApi.uploadExampleWork(id, formData);
      
      toast.success('Dosya başarıyla yüklendi.');
      fetchBrief();
    } catch {
      toast.error('Dosya yüklenirken bir hata oluştu.');
    } finally {
      setUploading(false);
      e.target.value = null; // Reset input
    }
  };

  const handleToggleMyStatus = async () => {
    try {
      await briefApi.completeMyWork(id);
      fetchBrief();
      toast.success('Durumunuz güncellendi.');
    } catch {
      toast.error('Giriş yapılamadı veya yetkiniz yok.');
    }
  };

  const handleDeleteFile = async (fileId) => {
    if (!confirm('Dosyayı silmek istediğinize emin misiniz?')) return;
    try {
      await briefApi.deleteWorkFile(id, fileId);
      toast.success('Dosya silindi.');
      fetchBrief();
    } catch {
      toast.error('Dosya silinemedi.');
    }
  };

  const handleSaveCopyText = async () => {
    setIsSavingText(true);
    try {
      await briefApi.updateCopywritingText(id, copyText);
      toast.success('Metin kaydedildi.');
    } catch {
      toast.error('Metin kaydedilemedi.');
    } finally {
      setIsSavingText(false);
    }
  };


  const handleToggleAiAction = (action) => {
    setSelectedAiActions(prev => 
      prev.includes(action) ? prev.filter(a => a !== action) : [...prev, action]
    );
  };

  const handleGetAiAssist = async () => {
    if (selectedAiActions.length === 0) {
      toast.warning('Lütfen en az bir işlem seçin.');
      return;
    }
    setAiLoading(true);
    setAiSuggestion('');
    setAiModalOpen(true);
    setIsAiWizardOpen(false); // Popover'ı kapat
    try {
      const res = await briefApi.getAiSuggestion({ text: copyText, actions: selectedAiActions });
      setAiSuggestion(res.suggestedText);
    } catch (err) {
      toast.error('AI desteği şu an kullanılamıyor.');
      setAiModalOpen(false);
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return <div className="flex p-20 justify-center"><Loader2 className="animate-spin text-brand-lightBlue" size={40} /></div>;
  if (!brief) return <div className="p-20 text-center text-gray-500">Brief bulunamadı.</div>;

  const isDesigner = userRole === 'Designer' || userRole === 'Copywriter';
  const isAdminOrMT = userRole === 'Admin' || userRole === 'ClientManager' || userRole === 'Coordinator';

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-20 animate-slide-in">
      {/* Premium Header */}
      <div className="relative group perspective-1000">
        <div className="absolute -inset-1 bg-gradient-to-r from-brand-lightBlue/20 to-purple-600/20 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/80 backdrop-blur-xl p-8 rounded-3xl border border-white shadow-2xl shadow-gray-200/50">
          <div className="flex gap-6 items-start">
            <button 
              onClick={() => navigate(-1)} 
              className="mt-1 w-12 h-12 flex items-center justify-center bg-gray-50 rounded-2xl border border-gray-100 hover:bg-white hover:shadow-xl transition-all text-gray-400 hover:text-brand-lightBlue group/back"
            >
              <ArrowLeft size={20} className="group-hover/back:-translate-x-1 transition-transform" />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-[10px] font-black tracking-[0.2em] uppercase px-3 py-1 rounded-lg bg-brand-dark text-white shadow-lg shadow-gray-200">
                  {brief.code}
                </span>
                <div className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 border shadow-sm ${
                  brief.status === 'Active' ? 'bg-blue-50 text-blue-600 border-blue-100' : 
                  brief.status === 'Completed' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                  'bg-amber-50 text-amber-600 border-amber-100'}
                `}>
                  <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                    brief.status === 'Active' ? 'bg-blue-500' : 
                    brief.status === 'Completed' ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}></div>
                  {brief.status === 'Active' ? 'Yürürlükte' : brief.status === 'Completed' ? 'Tamamlandı' : 'Onay Bekliyor'}
                </div>
                {brief.sentToClient && (
                  <span className="text-[10px] font-bold px-3 py-1 rounded-lg bg-brand-lightBlue/10 text-brand-lightBlue flex items-center gap-1.5 border border-brand-lightBlue/20 shadow-sm shadow-brand-lightBlue/5">
                    <Send size={12} className="text-brand-lightBlue" /> Müşteriye Gönderildi
                  </span>
                )}
              </div>
              <h1 className="text-4xl font-black text-gray-800 tracking-tight leading-none mb-2">{brief.name}</h1>
              <p className="text-sm text-gray-400 font-medium flex items-center gap-2">
                <span className="text-brand-lightBlue font-bold">{brief.clientName}</span>
                {brief.serviceItemName && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                    <span className="bg-gray-100 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">{brief.serviceItemName}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            {isAdminOrMT && (
              <div className="flex gap-2 bg-gray-50/50 p-1.5 rounded-2xl border border-gray-100">
                {['Admin', 'ClientManager', 'Coordinator'].includes(user?.role) && (
                  <>
                    <button 
                      onClick={handleToggleSentToClient} 
                      title={brief.sentToClient ? 'Gönderilmedi olarak işaretle' : 'Müşteriye gönderildi olarak işaretle'}
                      className={`w-11 h-11 flex items-center justify-center rounded-xl transition-all border ${
                        brief.sentToClient ? 'bg-brand-lightBlue text-white border-brand-lightBlue shadow-lg shadow-brand-lightBlue/20' : 'bg-white text-gray-400 border-gray-100 hover:border-brand-lightBlue hover:text-brand-lightBlue'
                      }`}
                    >
                      <Send size={18} />
                    </button>
                    
                    {brief.status !== 'Completed' && (
                      <>
                        <button 
                          onClick={() => setShowRevModal(true)} 
                          title="Revize Talebi Oluştur"
                          className="w-11 h-11 flex items-center justify-center bg-white text-amber-500 border border-gray-100 rounded-xl hover:border-amber-200 hover:bg-amber-50 hover:shadow-lg hover:shadow-amber-100 transition-all"
                        >
                          <RefreshCcw size={18} />
                        </button>
                        <button 
                          onClick={() => setShowCloseModal(true)} 
                          className="px-6 py-3 bg-brand-dark text-white text-[11px] font-black uppercase tracking-widest rounded-xl hover:bg-gray-800 transition-all shadow-xl shadow-gray-200 flex items-center gap-2 active:scale-95"
                        >
                          <CheckCircle size={16} /> Briefi Tamamla
                        </button>
                      </>
                    )}
                    
                    <button 
                      onClick={() => setShowDeleteModal(true)} 
                      title="Briefi Sil"
                      className="w-11 h-11 flex items-center justify-center bg-white text-rose-500 border border-gray-100 rounded-xl hover:border-rose-200 hover:bg-rose-50 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modern Tabs Navigation */}
      <div className="flex items-center gap-1 p-1 bg-gray-50/50 backdrop-blur border border-gray-100 rounded-2xl w-fit overflow-x-auto no-scrollbar max-w-full">
        {[
          { id: 'detail', label: 'Brief Özeti', icon: FileText },
          { id: 'files', label: 'Kütüphane', icon: Upload },
          { id: 'tasks', label: 'Süreç Takibi', icon: CheckCircle },
          { id: 'revisions', label: 'Revizeler', icon: RefreshCcw },
          { id: 'creative-ideas', label: 'Fikir Havuzu', icon: Lightbulb },
          { id: 'comments', label: 'Tartışma', icon: MessageSquare }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2.5 px-6 py-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === tab.id 
                ? 'bg-white text-brand-lightBlue shadow-lg shadow-gray-100 ring-1 ring-gray-100' 
                : 'text-gray-400 hover:text-gray-600 hover:bg-white/50'
            }`}
          >
            <tab.icon size={16} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content Area */}
      <div className="premium-card min-h-[500px] border-gray-100/50 p-0 overflow-hidden">
        
        {/* DETAY TAB */}
        {activeTab === 'detail' && (
          <div className="p-8 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              <div className="lg:col-span-2 space-y-8">
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-brand-lightBlue mb-4">
                    <FileText size={14} />
                    İş Tanımı ve Detaylar
                  </div>
                  <div className="prose prose-sm max-w-none text-gray-600 leading-[1.8] font-medium bg-gray-50/50 p-8 rounded-3xl border border-gray-100 shadow-inner whitespace-pre-wrap">
                    {brief.detail || <span className="text-gray-300 italic">Bu brief için henüz detaylı bir açıklama girilmedi.</span>}
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-brand-lightBlue mb-6">
                    <Clock size={14} />
                    Süreç Kartı
                  </div>
                  <div className="bg-white rounded-3xl border border-gray-100 p-6 space-y-4 shadow-xl shadow-gray-200/20">
                    <div className="flex justify-between items-center py-3 border-b border-gray-50">
                      <span className="text-[11px] font-black text-gray-400 uppercase">Oluşturan</span>
                      <span className="text-sm font-bold text-gray-700">{brief.createdByUserName}</span>
                    </div>
                    <div className="flex justify-between items-center py-3 border-b border-gray-50">
                      <span className="text-[11px] font-black text-gray-400 uppercase">Başlangıç</span>
                      <span className="text-sm font-bold text-gray-700">{new Date(brief.startDate).toLocaleDateString('tr-TR', {day: 'numeric', month: 'long', year: 'numeric'})}</span>
                    </div>
                    <div className="flex justify-between items-center py-3">
                      <span className="text-[11px] font-black text-gray-400 uppercase">Son Güncelleme</span>
                      <span className="text-sm font-bold text-gray-700">{new Date(brief.updatedAt || brief.createdAt).toLocaleDateString('tr-TR', {day: 'numeric', month: 'long', year: 'numeric'})}</span>
                    </div>
                  </div>
                </div>

                <div>
                   <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-brand-lightBlue">
                        <Users size={14} />
                        Proje Ekibi
                      </div>
                      <span className="text-[10px] font-bold text-gray-300 bg-gray-50 px-2 py-0.5 rounded-full">{brief.projectTeam.length} Kişi</span>
                   </div>
                   <div className="space-y-3">
                     {brief.projectTeam.length === 0 && <p className="text-center py-8 text-xs text-gray-400 font-bold uppercase tracking-widest bg-gray-50 rounded-2xl border border-dashed">Ekip Atanmamış</p>}
                     {brief.projectTeam.map(t => (
                       <div key={t.userId} className="group/item flex items-center justify-between p-4 bg-white border border-gray-100 rounded-2xl hover:border-brand-lightBlue hover:shadow-xl hover:shadow-brand-lightBlue/5 transition-all">
                         <div className="flex items-center gap-3">
                           <div className="relative">
                             <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-lightBlue/10 to-brand-lightBlue/5 flex items-center justify-center font-black text-brand-lightBlue text-xs uppercase overflow-hidden border border-brand-lightBlue/10">
                               {t.avatarUrl ? (
                                 <img 
                                   src={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5022'}/${t.avatarUrl}`} 
                                   alt={t.userName} 
                                   className="w-full h-full object-cover"
                                 />
                               ) : (
                                 t.userName.charAt(0)
                               )}
                             </div>
                             {t.isCompleted && (
                               <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full flex items-center justify-center text-white">
                                  <CheckCircle size={8} strokeWidth={4} />
                               </div>
                             )}
                           </div>
                           <div>
                             <p className="text-xs font-bold text-gray-800 group-hover/item:text-brand-lightBlue transition-colors">{t.userName}</p>
                             <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-0.5">{t.role}</p>
                           </div>
                         </div>
                         <div className="flex items-center">
                           {t.userId === userId && (
                             <button 
                               onClick={handleToggleMyStatus}
                               className={`w-8 h-8 flex items-center justify-center rounded-lg border transition-all transform active:scale-90 ${
                                 t.isCompleted 
                                   ? 'bg-amber-50 text-amber-500 border-amber-100 hover:bg-amber-100' 
                                   : 'bg-emerald-50 text-emerald-500 border-emerald-100 hover:bg-emerald-100'
                               }`}
                               title={t.isCompleted ? 'Geri Al' : 'İşi Tamamladım Olarak İşaretle'}
                             >
                               {t.isCompleted ? <RefreshCcw size={14} /> : <CheckCircle size={14} />}
                             </button>
                           )}
                         </div>
                       </div>
                     ))}
                   </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* YORUMLAR TAB */}
        {activeTab === 'comments' && (
          <div className="p-8 flex flex-col h-[600px] animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex-1 overflow-y-auto pr-4 space-y-6 custom-sidebar-scroll">
              {brief.comments.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
                   <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-300">
                      <MessageSquare size={32} />
                   </div>
                   <p className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Henüz bir tartışma başlatılmadı</p>
                </div>
              )}
              {brief.comments.map((c, idx) => {
                const isMe = c.userId === userId;
                const showHeader = idx === 0 || brief.comments[idx-1].userId !== c.userId;
                
                return (
                  <div key={c.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                    {!isMe && (
                      <div className="w-8 h-8 shrink-0 rounded-xl bg-gray-100 flex items-center justify-center text-brand-lightBlue font-black text-[10px] overflow-hidden border border-gray-100">
                        {c.avatarUrl ? (
                          <img 
                            src={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5022'}/${c.avatarUrl}`} 
                            alt={c.userName} 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          c.userName.charAt(0).toUpperCase()
                        )}
                      </div>
                    )}
                    <div className={`max-w-[70%] space-y-1 ${isMe ? 'items-end' : 'items-start'}`}>
                      {showHeader && !isMe && (
                        <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">{c.userName}</div>
                      )}
                      <div className={`px-5 py-3 rounded-2xl text-sm leading-relaxed shadow-sm border ${
                        isMe 
                          ? 'bg-brand-dark text-white rounded-tr-none border-brand-dark' 
                          : 'bg-white text-gray-700 rounded-tl-none border-gray-100'
                      }`}>
                        {c.message}
                      </div>
                      <div className={`text-[9px] font-bold text-gray-300 px-1 ${isMe ? 'text-right' : 'text-left'}`}>
                        {new Date(c.createdAt).toLocaleTimeString('tr-TR', {hour: '2-digit', minute:'2-digit'})}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleAddComment} className="mt-8 relative group">
              <div className="absolute -inset-2 bg-gradient-to-r from-brand-lightBlue/10 to-purple-600/10 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition duration-500"></div>
              <div className="relative flex gap-3 bg-gray-50/50 p-2 rounded-2xl border border-gray-100 focus-within:bg-white focus-within:border-brand-lightBlue/30 transition-all">
                <input 
                  type="text" 
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  placeholder="Mesajınızı buraya yazın..." 
                  className="flex-1 bg-transparent px-4 py-3 text-sm font-medium border-none focus:ring-0 outline-none placeholder:text-gray-300"
                />
                <button 
                  disabled={submittingComment || !commentText.trim()} 
                  className="w-12 h-12 flex items-center justify-center bg-brand-dark text-white rounded-xl hover:bg-gray-800 disabled:opacity-30 transition-all shadow-lg active:scale-95 group/send"
                >
                  {submittingComment ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* DOSYALAR TAB */}
        {activeTab === 'files' && (
          <div className="p-10 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Tasarım Dosyaları */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-black text-gray-800 tracking-tight">Çalışma Kütüphanesi</h3>
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1">Final ve taslak tasarım dosyaları</p>
                  </div>
                  {isDesigner && brief.status === 'Active' && (
                    <div className="relative group">
                      <input 
                        type="file" 
                        multiple 
                        id="work-upload" 
                        className="hidden" 
                        onChange={(e) => handleFileUpload(e, 'work')} 
                        disabled={uploading}
                      />
                      <label htmlFor="work-upload" className="flex items-center gap-2 px-5 py-2.5 bg-brand-lightBlue text-white text-[11px] font-black uppercase tracking-widest rounded-xl hover:bg-blue-600 transition-all cursor-pointer shadow-lg shadow-brand-lightBlue/20 transform active:scale-95">
                        {uploading ? <Loader2 className="animate-spin" size={14}/> : <Upload size={14}/>} 
                        <span>Dosya Yükle</span>
                      </label>
                    </div>
                  )}
                </div>
                <div className="space-y-3">
                  {brief.workFiles.length === 0 && (
                    <div className="py-12 flex flex-col items-center justify-center text-center opacity-30 border-2 border-dashed border-gray-100 rounded-3xl">
                       <FileText size={40} className="mb-2" />
                       <p className="text-[10px] font-black uppercase tracking-widest">Henüz Dosya Yüklenmemiş</p>
                    </div>
                  )}
                  {brief.workFiles.map(f => (
                    <div key={f.id} className="group flex items-center justify-between p-4 bg-gray-50/50 hover:bg-white border border-gray-50 hover:border-brand-lightBlue/20 hover:shadow-xl hover:shadow-gray-200/50 rounded-2xl transition-all">
                       <div className="flex items-center gap-4 min-w-0">
                         <div className="w-10 h-10 flex items-center justify-center bg-white rounded-xl shadow-sm text-brand-lightBlue group-hover:bg-brand-lightBlue group-hover:text-white transition-colors">
                           <FileText size={20}/>
                         </div>
                         <div className="min-w-0">
                           <a href={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5022'}/${f.fileUrl}`} target="_blank" rel="noreferrer" className="text-sm font-bold text-gray-800 hover:text-brand-lightBlue truncate block">
                             {f.fileUrl.split('/').pop()}
                           </a>
                           <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-0.5">{f.uploadedByUserName} • {new Date(f.createdAt).toLocaleDateString('tr-TR')}</p>
                         </div>
                       </div>
                       <div className="flex items-center gap-3">
                         <a href={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5022'}/${f.fileUrl}`} download className="p-2 text-gray-400 hover:text-brand-lightBlue hover:bg-brand-lightBlue/5 rounded-lg transition-colors">
                           <Download size={18} />
                         </a>
                         {isAdminOrMT && (
                           <button onClick={() => handleDeleteFile(f.id)} className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                             <Trash2 size={18} />
                           </button>
                         )}
                       </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Referans & Tanım Dökümanları */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-black text-gray-800 tracking-tight">Referans & Tanım</h3>
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1">Müşteri materyalleri ve iş tanımları</p>
                  </div>
                  {isAdminOrMT && brief.status === 'Active' && (
                    <div className="flex gap-2">
                       <input type="file" multiple id="def-upload" className="hidden" onChange={(e) => handleFileUpload(e, 'definition')} />
                       <label htmlFor="def-upload" className="p-2 bg-purple-50 text-purple-600 rounded-xl hover:bg-purple-100 transition-colors cursor-pointer" title="İş Tanımı Ekle"><FileText size={20}/></label>
                       
                       <input type="file" multiple id="ex-upload" className="hidden" onChange={(e) => handleFileUpload(e, 'example')} />
                       <label htmlFor="ex-upload" className="p-2 bg-orange-50 text-orange-600 rounded-xl hover:bg-orange-100 transition-colors cursor-pointer" title="Örnek Dosya Ekle"><Lightbulb size={20}/></label>
                    </div>
                  )}
                </div>
                <div className="space-y-3">
                  {brief.workDefinitionDocs.map(f => (
                    <div key={f.id} className="flex items-center justify-between p-4 bg-purple-50/30 border border-purple-50 rounded-2xl hover:border-purple-200 transition-all">
                       <div className="flex items-center gap-4 min-w-0">
                         <div className="w-10 h-10 flex items-center justify-center bg-purple-100 text-purple-600 rounded-xl">
                            <FileText size={20}/>
                         </div>
                         <div className="min-w-0">
                           <a href={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5022'}/${f.fileUrl}`} target="_blank" rel="noreferrer" className="text-sm font-bold text-gray-800 hover:text-purple-600 truncate block">
                             {f.fileUrl.split('/').pop()}
                           </a>
                           <p className="text-[9px] font-black uppercase tracking-[0.2em] text-purple-400 mt-0.5">İş Tanımı / Brief Dökümanı</p>
                         </div>
                       </div>
                    </div>
                  ))}
                  {brief.exampleWorks.map(f => (
                    <div key={f.id} className="flex items-center justify-between p-4 bg-orange-50/30 border border-orange-50 rounded-2xl hover:border-orange-200 transition-all">
                       <div className="flex items-center gap-4 min-w-0">
                         <div className="w-10 h-10 flex items-center justify-center bg-orange-100 text-orange-600 rounded-xl">
                            <Lightbulb size={20}/>
                         </div>
                         <div className="min-w-0">
                           <a href={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5022'}/${f.fileUrl}`} target="_blank" rel="noreferrer" className="text-sm font-bold text-gray-800 hover:text-orange-600 truncate block">
                             {f.fileUrl.split('/').pop()}
                           </a>
                           <p className="text-[9px] font-black uppercase tracking-[0.2em] text-orange-400 mt-0.5">Örnek Çalışma / Referans</p>
                         </div>
                       </div>
                    </div>
                  ))}
                  {brief.workDefinitionDocs.length === 0 && brief.exampleWorks.length === 0 && (
                    <div className="py-12 flex flex-col items-center justify-center text-center opacity-30 border-2 border-dashed border-gray-100 rounded-3xl">
                       <FileText size={40} className="mb-2" />
                       <p className="text-[10px] font-black uppercase tracking-widest">Henüz Referans Dosyası Yok</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Metin Yazarı Workspace - PREMIUM REDESIGN */}
            {(userRole === 'Admin' || userRole === 'Copywriter' || userRole === 'Coordinator') && (
              <div className="pt-16 border-t border-gray-50 group/workspace">
                <div className="max-w-5xl mx-auto space-y-10">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                      <div>
                        <div className="flex items-center gap-2 text-brand-lightBlue font-black text-[10px] uppercase tracking-[0.3em] mb-3">
                           <Sparkles size={14} /> Atölye
                        </div>
                        <h3 className="text-3xl font-black text-gray-800 tracking-tight">Metin Yazarı Çalışma Alanı</h3>
                        <p className="text-sm text-gray-400 font-medium mt-1">Yaratıcı kurgularınızı burada inşa edin ve Gemini ile parlatın.</p>
                      </div>
                      <div className="flex items-center gap-3">
                        {ENABLE_AI_ASSISTANT && (
                          <div className="relative">
                              <button 
                                onClick={() => setIsAiWizardOpen(!isAiWizardOpen)}
                                className={`px-6 py-3.5 rounded-2xl transition-all shadow-xl flex items-center gap-2.5 text-xs font-black uppercase tracking-widest ${
                                  isAiWizardOpen ? 'bg-purple-600 text-white shadow-purple-200' : 'bg-white text-purple-600 border border-purple-100 hover:bg-purple-50 shadow-gray-100'
                                }`}
                              >
                                <Sparkles size={18} /> <span>Yazım Asistanı</span>
                              </button>
                              
                              {isAiWizardOpen && (
                                <div className="absolute right-0 bottom-full mb-4 w-80 bg-white rounded-3xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] border border-gray-100 z-50 p-6 space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-300">
                                  <div className="flex items-center justify-between">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Yapay Zeka Sihirbazı</p>
                                    <Sparkles size={16} className="text-purple-400" />
                                  </div>
                                  <div className="space-y-2">
                                    {[
                                      { id: 'fix', label: 'Dilbilgisini Kusursuzlaştır', desc: 'İmla ve noktalamayı düzeltir.' },
                                      { id: 'improve', label: 'Tona Derinlik Kat', desc: 'Daha etkileyici ve akıcı yapar.' },
                                      { id: 'suggest', label: 'Üç Alternatif Üret', desc: 'Farklı bakış açıları sunar.' },
                                      { id: 'shorten', label: 'Metni Kristalize Et', desc: 'Anlamı koruyarak özetler.' },
                                      { id: 'lengthen', label: 'Anlatımı Genişlet', desc: 'Detayları profesyonelce artırır.' },
                                    ].map(act => (
                                      <button 
                                        key={act.id} 
                                        onClick={() => handleToggleAiAction(act.id)}
                                        className={`w-full flex flex-col items-start p-4 rounded-2xl border transition-all text-left group ${
                                          selectedAiActions.includes(act.id) 
                                            ? 'bg-purple-50 border-purple-200 ring-4 ring-purple-100/50' 
                                            : 'bg-white border-gray-50 hover:border-purple-100 hover:bg-gray-50'
                                        }`}
                                      >
                                        <span className={`text-[11px] font-black uppercase tracking-wider ${selectedAiActions.includes(act.id) ? 'text-purple-700' : 'text-gray-700'}`}>{act.label}</span>
                                        <span className="text-[10px] text-gray-400 font-medium mt-0.5">{act.desc}</span>
                                      </button>
                                    ))}
                                  </div>
                                  <button 
                                    onClick={handleGetAiAssist}
                                    className="w-full py-4 bg-purple-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-purple-700 transition shadow-xl shadow-purple-200 flex items-center justify-center gap-2 active:scale-95"
                                  >
                                    <Wand2 size={18} /> İşlemi Başlat
                                  </button>
                                </div>
                              )}
                          </div>
                        )}
                        <button 
                          onClick={handleSaveCopyText}
                          disabled={isSavingText}
                          className="flex items-center gap-2 px-8 py-3.5 bg-brand-dark text-white rounded-2xl hover:bg-gray-800 transition shadow-xl shadow-gray-200 text-xs font-black uppercase tracking-widest disabled:opacity-50 active:scale-95"
                        >
                          <Save size={18} /> 
                          <span>{isSavingText ? 'Kaydediliyor...' : 'Taslağı Kaydet'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="relative group/canvas">
                      <div className="absolute -inset-6 bg-gradient-to-b from-gray-100 to-transparent rounded-[3rem] -z-10 opacity-30 group-hover/canvas:opacity-50 transition-opacity"></div>
                      <div className="relative bg-white rounded-[2rem] shadow-[0_30px_70px_-20px_rgba(0,0,0,0.15)] border border-gray-100 overflow-hidden min-h-[800px] flex flex-col transition-all duration-700 group-hover/canvas:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.2)]">
                        <div className="h-16 bg-gray-50/50 border-b border-gray-100/50 flex items-center px-10">
                           <div className="flex gap-2">
                              <div className="w-3 h-3 rounded-full bg-rose-200"></div>
                              <div className="w-3 h-3 rounded-full bg-amber-200"></div>
                              <div className="w-3 h-3 rounded-full bg-emerald-200"></div>
                           </div>
                           <div className="mx-auto text-[10px] font-black text-gray-300 uppercase tracking-[0.4em] flex items-center gap-3">
                             <FileText size={14} strokeWidth={3}/> {brief.name} Metin Editörü
                           </div>
                           <div className="w-16"></div>
                        </div>
                        <textarea
                          value={copyText}
                          onChange={(e) => setCopyText(e.target.value)}
                          placeholder="Buraya yazmaya başlayın..."
                          className="w-full flex-1 p-16 focus:outline-none text-gray-800 leading-[2] font-serif text-2xl resize-none placeholder:text-gray-100 custom-writer-canvas"
                          style={{
                            backgroundImage: 'linear-gradient(rgba(0,0,0,0.02) 1px, transparent 1px)',
                            backgroundSize: '100% 4rem',
                            backgroundAttachment: 'local'
                          }}
                        />
                        <div className="px-10 py-6 bg-gray-50/50 border-t border-gray-100/50 flex justify-between items-center text-[10px] font-black text-gray-400 uppercase tracking-widest">
                           <div className="flex items-center gap-6">
                             <span>Karakter: <span className="text-gray-800 font-black">{copyText.length}</span></span>
                             <span>Kelime: <span className="text-gray-800 font-black">{copyText.split(/\s+/).filter(Boolean).length}</span></span>
                           </div>
                           <div className="flex items-center gap-2 text-emerald-500">
                             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                             Bulut Senkronu Aktif
                           </div>
                        </div>
                      </div>
                    </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* FIKIR HAVUZU TAB */}
        {activeTab === 'creative-ideas' && (
          <div className="p-10 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-gray-50 pb-8">
              <div>
                <div className="flex items-center gap-2 text-amber-500 font-black text-[10px] uppercase tracking-[0.3em] mb-2">
                   <Lightbulb size={16} /> İlham
                </div>
                <h3 className="text-3xl font-black text-gray-800 tracking-tight">Yaratıcı Fikir Havuzu</h3>
                <p className="text-sm text-gray-400 font-medium mt-1">Ekibin paylaştığı tüm kıvılcımlar burada toplanır.</p>
              </div>
              <span className="bg-amber-50 text-amber-600 px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-widest border border-amber-100">
                {brief.creativeIdeas.length} Fikir Paylaşıldı
              </span>
            </div>
            
            {brief.creativeIdeas.length === 0 && (
              <div className="py-24 flex flex-col items-center justify-center text-center opacity-30">
                 <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 mb-6 border border-amber-100">
                    <Lightbulb size={40} />
                 </div>
                 <p className="text-[11px] font-black uppercase tracking-[0.2em]">Henüz bir fikir paylaşılmamış</p>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {brief.creativeIdeas.map((idea) => (
                <div key={idea.id} className="relative group/idea p-8 bg-white border border-gray-100 rounded-[2rem] shadow-sm hover:shadow-2xl hover:shadow-gray-200 transition-all hover:-translate-y-1 overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50 rounded-bl-[4rem] -mr-8 -mt-8 group-hover/idea:bg-amber-100 transition-colors"></div>
                  <div className="relative z-10 space-y-5">
                    <div className="w-12 h-12 bg-amber-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-amber-200">
                      <Lightbulb size={24} />
                    </div>
                    
                    <div className="space-y-2">
                      <h4 className="text-xl font-black text-gray-800 tracking-tight leading-tight">{idea.title}</h4>
                      {idea.approach && (
                        <p className="text-sm text-gray-500 leading-relaxed line-clamp-4">{idea.approach}</p>
                      )}
                    </div>

                    {idea.fileUrl && (
                      <a 
                        href={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5022'}/${idea.fileUrl}`} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="inline-flex items-center gap-2 px-5 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-[11px] font-black uppercase tracking-widest text-gray-600 hover:bg-brand-dark hover:text-white hover:border-brand-dark transition-all shadow-sm"
                      >
                        <Download size={14} /> Ekli Dosya
                      </a>
                    )}
                    
                    <div className="pt-6 border-t border-gray-50 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-brand-lightBlue/10 rounded-lg flex items-center justify-center text-[10px] font-black text-brand-lightBlue">
                          {idea.addedByUserName.charAt(0)}
                        </div>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{idea.addedByUserName}</span>
                      </div>
                      <span className="text-[9px] font-black text-gray-300 uppercase">{new Date(idea.createdAt).toLocaleDateString('tr-TR')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {isDesigner && brief.status === 'Active' && (
              <div className="pt-12">
                <form onSubmit={handleAddIdea} className="relative p-1 bg-gradient-to-br from-amber-200/50 to-orange-200/50 rounded-[2.5rem] shadow-2xl">
                  <div className="bg-white p-10 rounded-[2.4rem] space-y-8">
                    <div>
                      <h4 className="text-2xl font-black text-gray-800 tracking-tight flex items-center gap-3">
                        <Sparkles size={24} className="text-amber-500" /> Yeni Bir Fikir Paylaş
                      </h4>
                      <p className="text-sm text-gray-400 mt-1 font-medium">Anlık gelen ilhamları ekip ile paylaşın.</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Fikir Başlığı</label>
                        <input 
                          type="text" 
                          placeholder="Örn: Minimalist Tipografi Kurgusu"
                          value={ideaForm.title}
                          onChange={e => setIdeaForm(prev => ({ ...prev, title: e.target.value }))}
                          className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl text-sm font-bold text-gray-800 focus:ring-4 focus:ring-amber-100 transition-all outline-none"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">İlham Görseli / Dosya</label>
                        <div className="relative h-[56px] bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 hover:border-amber-300 transition-all flex items-center px-6 gap-3 group/file">
                           <Upload size={18} className="text-gray-300 group-hover/file:text-amber-400 transition-colors" />
                           <span className="text-xs font-bold text-gray-400 group-hover/file:text-gray-600">
                             {ideaFile ? ideaFile.name : 'Dosya seçin...'}
                           </span>
                           <input 
                              type="file" 
                              onChange={e => setIdeaFile(e.target.files[0])}
                              className="absolute inset-0 opacity-0 cursor-pointer"
                           />
                        </div>
                      </div>
                      <div className="col-span-full space-y-3">
                         <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Yaklaşım & Detaylar</label>
                         <textarea 
                           rows={3}
                           placeholder="Fikrinizi biraz detaylandırın..."
                           value={ideaForm.approach}
                           onChange={e => setIdeaForm(prev => ({ ...prev, approach: e.target.value }))}
                           className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl text-sm font-bold text-gray-800 focus:ring-4 focus:ring-amber-100 transition-all outline-none resize-none"
                         />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button 
                        disabled={submittingIdea || !ideaForm.title.trim()} 
                        type="submit" 
                        className="px-12 py-4 bg-amber-500 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-amber-600 transition-all shadow-xl shadow-amber-200 flex items-center gap-3 active:scale-95"
                      >
                        {submittingIdea ? <Loader2 size={18} className="animate-spin" /> : <Lightbulb size={20} />}
                        <span>Havuzu Ekle</span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* REVIZELER TAB */}
        {activeTab === 'revisions' && (
          <div className="p-10 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 text-rose-500 font-black text-[10px] uppercase tracking-[0.3em] mb-2">
                   <RefreshCcw size={16} /> Geri Bildirim
                </div>
                <h3 className="text-3xl font-black text-gray-800 tracking-tight">Revize Geçmişi</h3>
                <p className="text-sm text-gray-400 font-medium mt-1">İşlerin mükemmelleşmesi için yapılan tüm düzenleme talepleri.</p>
              </div>
              {isAdminOrMT && (
                <button 
                  onClick={() => setShowRevModal(true)} 
                  className="flex items-center gap-2 px-8 py-3.5 bg-brand-dark text-white text-[11px] font-black uppercase tracking-widest rounded-2xl hover:bg-gray-800 transition-all shadow-xl shadow-gray-200 active:scale-95"
                >
                  <Plus size={18} /> <span>Revize İste</span>
                </button>
              )}
            </div>

            {brief.revisions.length === 0 && (
              <div className="py-24 flex flex-col items-center justify-center text-center opacity-30">
                 <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 mb-6 border border-emerald-100">
                    <CheckCircle size={40} />
                 </div>
                 <p className="text-[11px] font-black uppercase tracking-[0.2em]">Hiç revize istenmemiş. Kusursuz ilerliyor!</p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6">
              {brief.revisions.map((rev, index) => (
                <div key={rev.id} className="group relative bg-white border border-gray-100 rounded-[2.5rem] shadow-sm hover:shadow-2xl transition-all overflow-hidden flex flex-col md:flex-row">
                  <div className="w-full md:w-64 bg-gray-50 p-8 flex flex-col items-center justify-center text-center space-y-4 border-b md:border-b-0 md:border-r border-gray-100">
                    <div className="w-16 h-16 bg-white rounded-3xl shadow-sm flex items-center justify-center text-rose-500 font-black text-xl">
                       #{index + 1}
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Muhatap</p>
                      <p className="text-sm font-bold text-gray-800">{rev.targetUserName}</p>
                    </div>
                    {rev.deadline && (
                      <div className="pt-4 border-t border-gray-100 w-full">
                         <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1">Yeni Deadline</p>
                         <p className="text-[11px] font-bold text-rose-500">{new Date(rev.deadline).toLocaleDateString('tr-TR')} {new Date(rev.deadline).toLocaleTimeString('tr-TR', {hour:'2-digit', minute:'2-digit'})}</p>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 p-10 flex flex-col justify-between space-y-8">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-rose-500">
                         <MessageSquare size={16} />
                         <span className="text-[10px] font-black uppercase tracking-widest">Revize Notu</span>
                      </div>
                      <p className="text-lg font-medium text-gray-700 leading-relaxed italic">"{rev.content}"</p>
                    </div>
                    
                    <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                       <div className="flex items-center gap-4">
                         {rev.fileUrl && (
                           <a 
                             href={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5022'}/${rev.fileUrl}`} 
                             target="_blank" 
                             rel="noreferrer" 
                             className="inline-flex items-center gap-2 px-5 py-2.5 bg-rose-50 text-rose-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-100 transition-colors"
                           >
                             <Download size={14} /> Revize Eki
                           </a>
                         )}
                       </div>
                       {isAdminOrMT && (
                          <button 
                            onClick={() => handleDeleteRevision(rev.id)}
                            className="w-10 h-10 flex items-center justify-center text-gray-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                            title="İptal Et"
                          >
                            <Trash2 size={18} />
                          </button>
                       )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GOREVLER TAB */}
        {activeTab === 'tasks' && (
          <div className="p-10 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-gray-50 pb-8">
              <div>
                <div className="flex items-center gap-2 text-brand-lightBlue font-black text-[10px] uppercase tracking-[0.3em] mb-2">
                   <Target size={16} /> Operasyon
                </div>
                <h3 className="text-3xl font-black text-gray-800 tracking-tight">Süreç Takibi</h3>
                <p className="text-sm text-gray-400 font-medium mt-1">Brief kapsamındaki tüm teknik ve kreatif alt görevler.</p>
              </div>
              <div className="flex items-center gap-3">
                 <div className="flex flex-col items-end">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Tamamlanma Oranı</span>
                    <span className="text-lg font-black text-brand-dark">
                      %{brief.tasks.length > 0 ? Math.round((brief.tasks.filter(t => t.isCompleted).length / brief.tasks.length) * 100) : 0}
                    </span>
                 </div>
                 <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center border border-gray-100">
                    <div className="w-10 h-10 rounded-full border-4 border-emerald-500 border-t-gray-200"></div>
                 </div>
              </div>
            </div>

            {isAdminOrMT && (
              <form onSubmit={handleAddBriefTask} className="group relative p-1 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-3xl">
                <div className="bg-white p-6 rounded-[1.4rem] flex flex-col md:flex-row gap-4 items-center">
                   <div className="w-12 h-12 bg-blue-50 text-brand-lightBlue rounded-2xl flex items-center justify-center shrink-0">
                      <Plus size={24} />
                   </div>
                   <input 
                      type="text" 
                      placeholder="Yeni bir görev tanımlayın... (örn: Logo vektörel kontrolü)"
                      value={newTaskTitle}
                      onChange={e => setNewTaskTitle(e.target.value)}
                      className="flex-1 bg-transparent border-none text-sm font-bold text-gray-800 focus:ring-0 placeholder:text-gray-300 outline-none w-full"
                   />
                   <button 
                    type="submit" 
                    disabled={!newTaskTitle.trim()} 
                    className="w-full md:w-auto px-10 py-3.5 bg-brand-dark text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl shadow-gray-200 disabled:opacity-30 active:scale-95"
                   >
                      Görev Ekle
                   </button>
                </div>
              </form>
            )}

            {brief.tasks.length === 0 && (
              <div className="py-24 flex flex-col items-center justify-center text-center opacity-30">
                 <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mb-6 border border-gray-100">
                    <Target size={40} />
                 </div>
                 <p className="text-[11px] font-black uppercase tracking-[0.2em]">Henüz bir görev tanımlanmamış</p>
              </div>
            )}
            
            <div className="grid grid-cols-1 gap-4">
              {brief.tasks.slice().sort((a,b) => a.isCompleted - b.isCompleted).map(t => (
                <div key={t.id} className={`group flex flex-col md:flex-row md:items-center gap-6 p-6 rounded-[2rem] border transition-all ${t.isCompleted ? 'bg-gray-50 border-gray-100 opacity-60' : 'bg-white border-gray-100 hover:border-brand-lightBlue/30 hover:shadow-xl hover:shadow-gray-100'}`}>
                   <div className="flex items-center gap-6 flex-1">
                     <button 
                       onClick={() => handleTaskToggle(t.id)}
                       className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${t.isCompleted ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-white border-2 border-gray-200 text-transparent hover:border-brand-lightBlue'}`}
                     >
                       <Check size={18} strokeWidth={3} />
                     </button>
                     <span className={`text-base font-bold transition-all ${t.isCompleted ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                       {t.title}
                     </span>
                   </div>
                   
                   <div className="flex flex-wrap items-center gap-3 md:justify-end ml-14 md:ml-0">
                      <div className="flex -space-x-3">
                        {t.assignees && t.assignees.map((a, i) => (
                          <div 
                            key={a.id} 
                            style={{ zIndex: 10 - i }}
                            className="w-9 h-9 border-2 border-white bg-brand-lightBlue text-white rounded-xl flex items-center justify-center text-[10px] font-black shadow-sm"
                            title={a.userName}
                          >
                             {a.userName.charAt(0)}
                          </div>
                        ))}
                      </div>

                      {isAdminOrMT && (
                         <div className="relative">
                            <button 
                              onClick={() => setAssignDropdownId(assignDropdownId === t.id ? null : t.id)}
                              className="w-9 h-9 bg-gray-100 text-gray-400 rounded-xl flex items-center justify-center hover:bg-gray-200 hover:text-gray-600 transition-all border border-gray-200 border-dashed"
                              title="Kişi Ata"
                            >
                              <UserPlus size={16} />
                            </button>
                            {assignDropdownId === t.id && (
                               <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-[0_20px_50px_-10px_rgba(0,0,0,0.2)] border border-gray-100 z-30 py-3 animate-in fade-in slide-in-from-top-2 duration-200">
                                  <div className="px-4 py-2 text-[10px] font-black text-gray-400 border-b border-gray-50 mb-2 uppercase tracking-widest">Ekibe Görev Ata</div>
                                  <div className="max-h-48 overflow-y-auto custom-scrollbar">
                                    {brief.projectTeam.filter(pt => !t.assignees?.some(a => a.userId === pt.userId)).map(pt => (
                                       <button 
                                         key={pt.userId} 
                                         onClick={() => handleAssignUser(t.id, pt.userId)}
                                         className="w-full text-left px-4 py-3 text-[11px] font-bold text-gray-700 hover:bg-brand-lightBlue hover:text-white transition-colors flex items-center justify-between"
                                       >
                                         <span>{pt.userName}</span>
                                         <span className="opacity-50 text-[9px] uppercase">{pt.role}</span>
                                       </button>
                                    ))}
                                    {brief.projectTeam.filter(pt => !t.assignees?.some(a => a.userId === pt.userId)).length === 0 && (
                                       <div className="px-4 py-3 text-xs text-gray-400 italic">Atanacak personel kalmadı.</div>
                                    )}
                                  </div>
                               </div>
                            )}
                         </div>
                      )}
                      
                      {isAdminOrMT && (
                        <button 
                          onClick={() => handleDeleteTask(t.id)}
                          className="w-9 h-9 text-gray-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all flex items-center justify-center opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                   </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Revision Modal - PREMIUM */}
      {showRevModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-dark/40 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.3)] max-w-xl w-full overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-300">
            <div className="p-10 pb-0 flex justify-between items-center">
              <div>
                <div className="flex items-center gap-2 text-rose-500 font-black text-[10px] uppercase tracking-[0.3em] mb-2">
                   <RefreshCcw size={16} /> Revizyon
                </div>
                <h3 className="text-3xl font-black text-gray-800 tracking-tight">Yeni Revize Talebi</h3>
              </div>
              <button onClick={() => setShowRevModal(false)} className="w-12 h-12 flex items-center justify-center text-gray-300 hover:text-gray-600 hover:bg-gray-50 rounded-2xl transition-all">
                <ArrowLeft size={24} />
              </button>
            </div>
            
            <form onSubmit={handleAddRevision} className="p-10 space-y-8">
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Hedef Personel</label>
                <select 
                  className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl text-sm font-bold text-gray-800 focus:ring-4 focus:ring-rose-100 transition-all outline-none appearance-none"
                  value={revForm.targetUserId}
                  onChange={e => setRevForm(p => ({...p, targetUserId: e.target.value}))}
                  required
                >
                  <option value="">Ekip Üyesi Seçin...</option>
                  {brief.projectTeam.filter(m => m.isCompleted).map(m => (
                    <option key={m.userId} value={m.userId}>{m.userName} ({m.role})</option>
                  ))}
                </select>
                {brief.projectTeam.filter(m => m.isCompleted).length === 0 && (
                  <p className="text-[10px] text-rose-500 mt-2 font-bold italic">⚠️ Henüz çalışmasını bitiren bir ekip üyesi bulunmuyor.</p>
                )}
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Revize Açıklaması</label>
                <textarea 
                  rows={3}
                  className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl text-sm font-bold text-gray-800 focus:ring-4 focus:ring-rose-100 transition-all outline-none resize-none"
                  placeholder="Nelerin değişmesi gerektiğini detaylandırın..."
                  value={revForm.content}
                  onChange={e => setRevForm(p => ({...p, content: e.target.value}))}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Referans Dosya</label>
                  <div className="relative h-[56px] bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 hover:border-rose-300 transition-all flex items-center px-6 gap-3 group/file">
                     <Upload size={18} className="text-gray-300 group-hover/file:text-rose-400 transition-colors" />
                     <span className="text-[11px] font-bold text-gray-400 group-hover/file:text-gray-600 truncate">
                       {revFile ? revFile.name : 'Dosya (Opsiyonel)'}
                     </span>
                     <input 
                        type="file" 
                        onChange={e => setRevFile(e.target.files[0])}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                     />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Gerekli Tarih</label>
                  <input 
                    type="datetime-local"
                    className="w-full h-[56px] px-6 bg-gray-50 border-none rounded-2xl text-[11px] font-bold text-gray-800 focus:ring-4 focus:ring-rose-100 transition-all outline-none"
                    value={revForm.deadline}
                    onChange={e => setRevForm(p => ({...p, deadline: e.target.value}))}
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="submit"
                  disabled={submittingRev}
                  className="flex-1 py-5 bg-brand-dark text-white rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest hover:bg-gray-800 shadow-2xl shadow-gray-200 disabled:opacity-30 flex items-center justify-center gap-3 transition-all active:scale-95"
                >
                  {submittingRev ? <Loader2 size={18} className="animate-spin" /> : <RefreshCcw size={18} />}
                  <span>Talebi Yayınla</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Close Confirm Modal - PREMIUM */}
      {showCloseModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-dark/40 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.3)] max-w-sm w-full p-10 text-center space-y-8 animate-in zoom-in-95 duration-300">
             <div className="w-24 h-24 bg-emerald-50 text-emerald-500 rounded-[2rem] flex items-center justify-center mx-auto shadow-inner border border-emerald-100">
                <CheckCircle size={48} />
             </div>
             <div className="space-y-2">
               <h3 className="text-2xl font-black text-gray-800 tracking-tight">Brief Kapatılsın mı?</h3>
               <p className="text-sm text-gray-400 font-medium">Bu işlem brief'i başarılı olarak arşivleyecektir.</p>
             </div>
             <div className="flex flex-col gap-3">
                <button 
                  disabled={actionLoading}
                  onClick={async () => {
                    setActionLoading(true);
                    try {
                      await briefApi.close(id);
                      setShowCloseModal(false);
                      toast.success('Brief başarıyla kapatıldı.');
                      fetchBrief();
                    } catch {
                      toast.error('Kapatırken bir hata oluştu.');
                    } finally {
                      setActionLoading(false);
                    }
                  }}
                  className="w-full py-4 bg-brand-dark text-white rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl shadow-gray-100 disabled:opacity-30 active:scale-95"
                >
                  {actionLoading ? <Loader2 className="animate-spin mx-auto" size={18} /> : 'Evet, Briefi Kapat'}
                </button>
                <button onClick={() => setShowCloseModal(false)} className="w-full py-4 text-[11px] font-black text-gray-400 uppercase tracking-widest hover:text-gray-600 transition-all">Henüz Değil</button>
             </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal - PREMIUM */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-rose-950/20 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.3)] max-w-sm w-full p-10 text-center space-y-8 animate-in zoom-in-95 duration-300">
             <div className="w-24 h-24 bg-rose-50 text-rose-500 rounded-[2rem] flex items-center justify-center mx-auto shadow-inner border border-rose-100">
                <Trash2 size={48} />
             </div>
             <div className="space-y-2">
               <h3 className="text-2xl font-black text-gray-800 tracking-tight">Tamamen Silinsin mi?</h3>
               <p className="text-sm text-gray-400 font-medium">Bu işlem geri alınamaz ve tüm veriler kalıcı olarak yok edilir!</p>
             </div>
             <div className="flex flex-col gap-3">
                <button 
                  onClick={handleDeleteBrief}
                  disabled={actionLoading}
                  className="w-full py-4 bg-rose-500 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-rose-600 transition-all shadow-xl shadow-rose-100 disabled:opacity-30 active:scale-95"
                >
                  {actionLoading ? <Loader2 className="animate-spin mx-auto" size={18} /> : 'Evet, Her Şeyi Sil'}
                </button>
                <button onClick={() => setShowDeleteModal(false)} className="w-full py-4 text-[11px] font-black text-gray-400 uppercase tracking-widest hover:text-gray-600 transition-all">İşlemi İptal Et</button>
             </div>
          </div>
        </div>
      )}


      {/* AI Suggestion Modal - INTERACTIVE CANVAS */}
      {aiModalOpen && (
         <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[9999] backdrop-blur-md">
           <div className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300 border border-white/20">
             <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-8 py-5 flex items-center justify-between text-white">
               <div className="flex items-center gap-3">
                 <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
                   <Wand2 size={24} />
                 </div>
                 <div>
                    <h3 className="font-bold text-xl leading-tight">AI Taslak Editörü</h3>
                    <p className="text-[10px] text-white/70 uppercase tracking-widest font-medium">İsterseniz üzerinde değişiklik yapabilirsiniz</p>
                 </div>
               </div>
               <button onClick={() => setAiModalOpen(false)} className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition">
                 <Trash2 size={20} />
               </button>
             </div>
             
             <div className="p-8 bg-gray-50/50">
                {aiLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 gap-4 text-purple-600">
                    <div className="relative">
                      <Loader2 className="animate-spin" size={56} />
                      <Sparkles className="absolute -top-1 -right-1 text-yellow-400 animate-bounce" size={20} />
                    </div>
                    <p className="font-bold text-lg animate-pulse tracking-wide">Gemini Metni İşliyor...</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="relative group">
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-400 to-indigo-400 rounded-2xl blur opacity-20 group-hover:opacity-30 transition"></div>
                      <textarea
                        value={aiSuggestion}
                        onChange={(e) => setAiSuggestion(e.target.value)}
                        className="relative w-full h-[400px] p-8 bg-white border border-purple-100 rounded-2xl focus:ring-4 focus:ring-purple-100 outline-none text-gray-800 leading-relaxed font-serif italic text-xl resize-none shadow-inner custom-scrollbar"
                      />
                    </div>
                    
                    <div className="flex items-center justify-between pt-2">
                      <p className="text-xs text-gray-400 italic font-medium flex items-center gap-1.5">
                        <Sparkles size={12} className="text-purple-400" />
                        Düzenlemelerinizle metni mükemmelleştirin
                      </p>
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={() => setAiModalOpen(false)}
                          className="px-6 py-3 text-sm font-bold text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all"
                        >
                          İptal Et
                        </button>
                        <button 
                          onClick={() => {
                            setCopyText(aiSuggestion);
                            setAiModalOpen(false);
                            toast.success('Editördeki metin çalışma alanına aktarıldı! Kaydetmeyi unutmayın.');
                          }}
                          className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-bold rounded-xl hover:shadow-lg hover:shadow-purple-200 hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50"
                        >
                          Metni Uygula & Kapat
                        </button>
                      </div>
                    </div>
                  </div>
                )}
             </div>
           </div>
         </div>
       )}
    </div>
  );
}
