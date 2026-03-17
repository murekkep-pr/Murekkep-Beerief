import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, Loader2, Save, BadgeCheck, Phone, MapPin, Hash, Palette, User, Zap, ShieldCheck } from 'lucide-react';
import { clientApi } from '../api/clientApi';
import { toast } from 'react-toastify';

export default function ClientDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [client, setClient] = useState(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    isActive: true,
    katsayi: '1',
    yetkili: '',
    vergidairesi: '',
    vergino: '',
    telefon: '',
    renk: '#4788c8',
    adres: ''
  });

  useEffect(() => {
    fetchClient();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchClient = async () => {
    setLoading(true);
    try {
      const res = await clientApi.getById(id);
      const data = res.data || res;
      setClient(data);
      
      // Parse details
      let detailObj = {};
      if (data.detail) {
        try {
          detailObj = JSON.parse(data.detail);
        } catch (e) {
          console.error('Failed to parse client detail json', e);
        }
      }
      
      setFormData({
        name: data.name || '',
        isActive: data.isActive ?? true,
        katsayi: detailObj.katsayi || '1',
        yetkili: detailObj.yetkili || '',
        vergidairesi: detailObj.vergidairesi || '',
        vergino: detailObj.vergino || '',
        telefon: detailObj.telefon || '',
        renk: detailObj.renk || '#4788c8',
        adres: detailObj.adres || ''
      });
      
    } catch (error) {
      console.error(error);
      toast.error('Müşteri bilgileri alınamadı.');
      navigate('/clients');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };

  const handleSubmit = async (e) => {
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
      await clientApi.update(id, {
        name: formData.name.trim(),
        isActive: formData.isActive,
        detail: JSON.stringify(detailObj)
      });
      toast.success('Müşteri başarıyla güncellendi.');
      fetchClient();
    } catch (error) {
      console.error(error);
      toast.error('Güncelleme sırasında bir hata oluştu.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-6 animate-pulse">
        <Loader2 className="animate-spin text-brand-lightBlue" size={48} />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-300">Profil Yükleniyor</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 border-b border-gray-50 pb-12">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/clients')}
            className="w-14 h-14 flex items-center justify-center bg-white rounded-2xl text-gray-400 hover:text-brand-lightBlue transition-all shadow-xl shadow-gray-100 border border-gray-50 group active:scale-90"
          >
            <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
          </button>
          <div>
            <div className="flex items-center gap-3 text-brand-lightBlue font-black text-[10px] uppercase tracking-[0.3em] mb-2">
               <Building2 size={14} /> Müşteri Portföyü
            </div>
            <h2 className="text-4xl font-black text-gray-800 tracking-tight flex items-center gap-4">
              {client.name}
              {formData.isActive && <BadgeCheck size={28} className="text-emerald-500" />}
            </h2>
            <p className="text-sm text-gray-400 font-medium mt-1">Müşteri detay bilgilerini, ticari kayıtlarını ve iletişim verilerini güncelleyin.</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
           <div className={`px-4 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest ${formData.isActive ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
              {formData.isActive ? 'Hesap Aktif' : 'Hesap Pasif'}
           </div>
           <div className="w-10 h-10 rounded-xl shadow-lg" style={{ backgroundColor: formData.renk }}></div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          {/* Temel & Kimlik Bilgileri */}
          <section className="bg-white rounded-[2.5rem] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.05)] border border-gray-50 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1.5 opacity-50" style={{ backgroundColor: formData.renk }}></div>
            <div className="p-10">
              <div className="flex items-center gap-4 mb-10">
                 <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 border border-gray-100">
                    <User size={20} />
                 </div>
                 <h3 className="text-xl font-black text-gray-800 tracking-tight">Kimlik Bilgileri</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="col-span-2 space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Firma Adı / Marka</label>
                  <input required type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full px-8 py-5 bg-gray-50 border-none rounded-[1.5rem] focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" />
                </div>
                
                <div className="space-y-3">
                   <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Sistem Durumu</label>
                   <div className="flex p-1.5 bg-gray-100 rounded-2xl">
                     <button type="button" onClick={() => setFormData(p => ({...p, isActive: true}))} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${formData.isActive ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>AKTİF</button>
                     <button type="button" onClick={() => setFormData(p => ({...p, isActive: false}))} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${!formData.isActive ? 'bg-white text-rose-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>PASİF</button>
                   </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                     <Palette size={12} className="text-gray-300" /> Kurumsal Renk
                  </label>
                  <div className="flex items-center gap-4 bg-gray-50 p-2 rounded-2xl border border-gray-100/50">
                    <input type="color" name="renk" value={formData.renk} onChange={handleInputChange} className="h-10 w-20 rounded-xl border-none p-0 cursor-pointer overflow-hidden bg-transparent" />
                    <span className="text-xs font-mono font-bold text-gray-400 uppercase">{formData.renk}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Ticari Kayıtlar */}
          <section className="bg-white rounded-[2.5rem] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.05)] border border-gray-50 p-10">
            <div className="flex items-center gap-4 mb-10">
               <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 border border-gray-100">
                  <ShieldCheck size={20} />
               </div>
               <h3 className="text-xl font-black text-gray-800 tracking-tight">Ticari Kayıtlar</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                   <Zap size={12} className="text-amber-500" /> Firma Katsayısı
                </label>
                <input required type="number" step="0.1" name="katsayi" value={formData.katsayi} onChange={handleInputChange} className="w-full px-8 py-5 bg-gray-50 border-none rounded-[1.5rem] focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" />
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Firma Yetkilisi</label>
                <input type="text" name="yetkili" value={formData.yetkili} onChange={handleInputChange} className="w-full px-8 py-5 bg-gray-50 border-none rounded-[1.5rem] focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" />
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Vergi Dairesi</label>
                <input type="text" name="vergidairesi" value={formData.vergidairesi} onChange={handleInputChange} className="w-full px-8 py-5 bg-gray-50 border-none rounded-[1.5rem] focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" />
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                   <Hash size={12} className="text-gray-300" /> Vergi Numarası
                </label>
                <input type="text" name="vergino" value={formData.vergino} onChange={handleInputChange} className="w-full px-8 py-5 bg-gray-50 border-none rounded-[1.5rem] focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" />
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-10">
           {/* İletişim & Adres */}
           <section className="bg-brand-dark rounded-[2.5rem] shadow-2xl p-10 text-white relative overflow-hidden group">
             <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand-lightBlue/10 rounded-full blur-[100px] group-hover:bg-brand-lightBlue/20 transition-all duration-1000"></div>
             
             <div className="relative">
                <div className="flex items-center gap-4 mb-10">
                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-brand-lightBlue border border-white/5">
                      <MapPin size={20} />
                  </div>
                  <h3 className="text-xl font-black tracking-tight">İletişim</h3>
                </div>

                <div className="space-y-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1 flex items-center gap-2">
                       <Phone size={12} /> Telefon Hattı
                    </label>
                    <input type="text" name="telefon" value={formData.telefon} onChange={handleInputChange} className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-4 focus:ring-brand-lightBlue/20 text-base font-bold text-white transition-all outline-none" />
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Firma Açık Adresi</label>
                    <textarea name="adres" value={formData.adres} onChange={handleInputChange} rows={6} className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-4 focus:ring-brand-lightBlue/20 text-sm font-bold text-white transition-all outline-none resize-none"></textarea>
                  </div>
                </div>

                <div className="mt-12 pt-8 border-t border-white/5">
                   <div className="flex items-center gap-3 text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">
                      <div className="w-1.5 h-1.5 rounded-full bg-brand-lightBlue"></div>
                      Veriler SSL ile Korunmaktadır
                   </div>
                </div>
             </div>
           </section>

           {/* Action Card */}
           <section className="bg-gray-50 rounded-[2.5rem] p-10 border border-gray-100 space-y-6">
              <button 
                type="submit" 
                disabled={saving}
                className="w-full py-5 bg-brand-lightBlue hover:bg-blue-600 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-[1.5rem] transition-all shadow-2xl shadow-blue-100 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-4 group/btn"
              >
                {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} className="group-hover/btn:rotate-12 transition-transform" />}
                {saving ? 'GÜNCELLENİYOR...' : 'DEĞİŞİKLİKLERİ KAYDET'}
              </button>
              
              <p className="text-[10px] text-center font-bold text-gray-300 uppercase tracking-widest leading-relaxed">
                TÜM DEĞİŞİKLİKLER EKİP ARKADAŞLARINIZ TARAFINDAN ANLIK OLARAK GÖRÜLEBİLİR.
              </p>
           </section>
        </div>
      </form>
    </div>
  );
}
