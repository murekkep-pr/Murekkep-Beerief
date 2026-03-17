import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ExternalLink, Loader2, Plus, Search, X, TrendingUp, MapPin, Phone, User as UserIcon, Shield, Layers } from 'lucide-react';
import { clientApi } from '../api/clientApi';

export default function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    katsayi: '1',
    yetkili: '',
    vergidairesi: '',
    vergino: '',
    telefon: '',
    renk: '#4788c8',
    adres: ''
  });

  const fetchClients = () => {
    setLoading(true);
    clientApi
      .getAll({ search: search || undefined })
      .then((r) => setClients(r.data || r))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchClients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    setSaving(true);

    const detailObj = {
      katsayi: formData.katsayi,
      yetkili: formData.yetkili,
      vergidairesi: formData.vergidairesi,
      vergino: formData.vergino,
      telefon: formData.telefon,
      renk: formData.renk,
      adres: formData.adres
    };

    try {
      await clientApi.create({ 
        name: formData.name.trim(),
        detail: JSON.stringify(detailObj)
      });
      setShowModal(false);
      setFormData({
        name: '', katsayi: '1', yetkili: '', vergidairesi: '', vergino: '', telefon: '', renk: '#4788c8', adres: ''
      });
      fetchClients();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-12 pb-12 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-8 border-b border-gray-50 pb-12">
        <div>
          <div className="flex items-center gap-2 text-brand-lightBlue font-black text-[10px] uppercase tracking-[0.3em] mb-3">
             <Building2 size={14} /> Portföy Yönetimi
          </div>
          <h2 className="text-4xl font-black text-gray-800 tracking-tight">İş Ortaklarımız</h2>
          <p className="text-sm text-gray-400 font-medium mt-1">Mürekkep ağındaki tüm aktif müşteri ve markalar.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="group flex items-center gap-3 px-10 py-5 bg-brand-dark text-white rounded-[1.5rem] hover:bg-gray-800 transition-all shadow-2xl shadow-gray-200 active:scale-95"
        >
          <div className="w-6 h-6 bg-white/10 rounded-lg flex items-center justify-center group-hover:rotate-90 transition-transform duration-500">
             <Plus size={18} />
          </div>
          <span className="text-xs font-black uppercase tracking-widest">Yeni Müşteri Ekle</span>
        </button>
      </div>

      {/* Arama ve Filtre - PREMIUM GLASS */}
      <div className="relative group/search">
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-[2rem] blur opacity-50 group-hover/search:opacity-100 transition duration-1000"></div>
        <div className="relative bg-white/80 backdrop-blur-md p-3 rounded-[1.75rem] shadow-sm border border-white">
          <div className="relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Firma adına veya yetkili ismine göre hızlı arama..."
              className="block w-full pl-12 pr-6 py-4 bg-gray-50/50 border-none rounded-2xl text-sm font-bold text-gray-800 placeholder:text-gray-300 focus:ring-4 focus:ring-brand-lightBlue/10 transition-all outline-none"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-40 gap-6">
          <div className="relative">
            <Loader2 className="animate-spin text-brand-lightBlue" size={48} />
            <div className="absolute inset-0 bg-brand-lightBlue/10 rounded-full blur-xl animate-pulse"></div>
          </div>
          <p className="text-[11px] font-black uppercase tracking-[0.3em] text-gray-300 animate-pulse">Müşteri Portföyü Hazırlanıyor</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {clients.length === 0 ? (
            <div className="md:col-span-2 lg:col-span-3 bg-white rounded-[3rem] border border-gray-100 py-32 text-center shadow-inner">
               <div className="flex flex-col items-center gap-6 text-gray-200">
                  <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center border border-gray-100">
                     <Building2 size={48} strokeWidth={1} />
                  </div>
                  <p className="text-xs font-black uppercase tracking-[0.3em]">Henüz kayıtlı bir müşteri bulunmuyor</p>
               </div>
            </div>
          ) : (
            clients.map((client, idx) => {
              let clientColor = '#4788c8';
              let details = {};
              if (client.detail) {
                try {
                  details = JSON.parse(client.detail);
                  if (details.renk) clientColor = details.renk;
                } catch (e) { /* ignore */ }
              }

              return (
              <div 
                key={client.id} 
                className="group relative bg-white border border-gray-50 rounded-[2.5rem] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.03)] hover:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.08)] transition-all duration-500 animate-in slide-in-from-bottom-4 overflow-hidden"
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                {/* Visual Accent Layer */}
                <div className="absolute top-0 right-0 w-48 h-48 -mr-16 -mt-16 rounded-full opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-700" style={{ backgroundColor: clientColor }}></div>
                <div className="absolute bottom-0 left-0 w-full h-1" style={{ backgroundColor: clientColor }}></div>
                
                <div className="p-8 relative z-10 flex flex-col h-full">
                  <div className="flex items-start justify-between mb-8">
                    <div className="relative">
                      <div className="absolute inset-0 blur-xl opacity-20" style={{ backgroundColor: clientColor }}></div>
                      <div className="relative w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3" style={{ backgroundColor: clientColor }}>
                        <Building2 size={32} />
                      </div>
                    </div>
                    <Link to={`/clients/${client.id}`} className="w-10 h-10 flex items-center justify-center text-gray-200 hover:text-brand-dark hover:bg-gray-50 rounded-xl transition-all border border-transparent hover:border-gray-100">
                      <ExternalLink size={20} />
                    </Link>
                  </div>

                  <div className="mb-10">
                    <h3 className="text-2xl font-black text-gray-800 leading-tight tracking-tight group-hover:text-brand-lightBlue transition-colors">{client.name}</h3>
                    <div className="flex flex-wrap items-center gap-3 mt-4">
                       <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${client.isActive ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                         {client.isActive ? 'Tam Erişim' : 'Hesap Donduruldu'}
                       </span>
                       {details.yetkili && (
                         <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest bg-gray-50 px-3 py-1 rounded-lg">
                           <UserIcon size={12} className="text-gray-300" /> {details.yetkili}
                         </div>
                       )}
                    </div>
                  </div>

                  <div className="mt-auto grid grid-cols-2 gap-6 pt-8 border-t border-gray-50/50">
                    <div className="flex flex-col">
                       <span className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5"><Layers size={10} /> Projeler</span>
                       <span className="text-3xl font-black text-gray-700 tabular-nums leading-none">{client.briefCount}</span>
                    </div>
                    <div className="flex flex-col text-right">
                       <span className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 justify-end"><Shield size={10} /> Çarpan</span>
                       <span className="text-3xl font-black text-brand-lightBlue tabular-nums leading-none">×{details.katsayi || '1.0'}</span>
                    </div>
                  </div>
                </div>
              </div>
              );
            })
          )}
        </div>
      )}

      {/* Müşteri Ekleme Modalı - PREMIUM OVERLAY */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-dark/40 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.3)] w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col border border-gray-100 animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center p-10 pb-6 border-b border-gray-50">
              <div>
                <div className="flex items-center gap-2 text-brand-lightBlue font-black text-[10px] uppercase tracking-[0.3em] mb-2">
                   <Plus size={16} /> Yeni Kayıt
                </div>
                <h3 className="text-3xl font-black text-gray-800 tracking-tight">Yeni Müşteri Tanımla</h3>
              </div>
              <button 
                onClick={() => setShowModal(false)} 
                className="w-12 h-12 flex items-center justify-center text-gray-300 hover:text-gray-600 hover:bg-gray-50 rounded-2xl transition-all"
              >
                <X size={28} />
              </button>
            </div>
            
            <form onSubmit={handleCreate} className="overflow-y-auto flex-1 p-10 pt-6 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="col-span-1 md:col-span-2 space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Firma / Marka Adı <span className="text-rose-500">*</span></label>
                  <input required type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full px-8 py-5 bg-gray-50/50 border-none rounded-2xl focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 placeholder:text-gray-300 transition-all outline-none" placeholder="Örn: ABC Global Medya" />
                </div>
                
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Fiyat Çarpanı (Katsayı)</label>
                  <div className="relative">
                    <div className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-lightBlue font-black text-lg">×</div>
                    <input required type="number" step="0.1" name="katsayi" value={formData.katsayi} onChange={handleInputChange} className="w-full pl-12 pr-8 py-5 bg-gray-50/50 border-none rounded-2xl focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Yetkili İsim</label>
                  <div className="relative">
                    <UserIcon size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" />
                    <input type="text" name="yetkili" value={formData.yetkili} onChange={handleInputChange} className="w-full pl-14 pr-8 py-5 bg-gray-50/50 border-none rounded-2xl focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" placeholder="Örn: Ahmet Yılmaz" />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Vergi Dairesi</label>
                  <input type="text" name="vergidairesi" value={formData.vergidairesi} onChange={handleInputChange} className="w-full px-8 py-5 bg-gray-50/50 border-none rounded-2xl focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" placeholder="Örn: Zincirlikuyu VD" />
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Vergi No</label>
                  <input type="text" name="vergino" value={formData.vergino} onChange={handleInputChange} className="w-full px-8 py-5 bg-gray-50/50 border-none rounded-2xl focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" placeholder="Örn: 1234567890" />
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">İletişim Telefonu</label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" />
                    <input type="text" name="telefon" value={formData.telefon} onChange={handleInputChange} className="w-full pl-14 pr-8 py-5 bg-gray-50/50 border-none rounded-2xl focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" placeholder="Örn: +90 (___) ___ __ __" />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Marka / Kurumsal Renk</label>
                  <div className="flex items-center gap-6 bg-gray-50/50 px-6 py-4 rounded-2xl border border-transparent hover:border-gray-100 transition-all">
                    <input type="color" name="renk" value={formData.renk} onChange={handleInputChange} className="h-10 w-16 rounded-xl cursor-pointer border-none bg-transparent overflow-hidden" />
                    <span className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">{formData.renk}</span>
                  </div>
                </div>

                <div className="col-span-1 md:col-span-2 space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <MapPin size={12} /> Resmi Adres Detayları
                  </label>
                  <textarea name="adres" value={formData.adres} onChange={handleInputChange} rows={3} className="w-full px-8 py-6 bg-gray-50/50 border-none rounded-[2rem] focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none resize-none shadow-inner" placeholder="Fatura adresi ve kargo detayları..."></textarea>
                </div>
              </div>

              <div className="mt-12 flex items-center gap-4">
                <button type="submit" disabled={saving} className="flex-1 py-5 bg-brand-dark hover:bg-gray-800 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-[1.5rem] transition-all shadow-2xl shadow-gray-200 active:scale-95 disabled:opacity-30 flex items-center justify-center gap-4 group/btn">
                  {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} className="group-hover/btn:-translate-y-1 transition-transform" />}
                  {saving ? 'KAYDEDİLİYOR...' : 'SİSTEME KAYDET'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
