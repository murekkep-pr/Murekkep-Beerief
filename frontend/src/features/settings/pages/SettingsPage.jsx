import { useState, useEffect } from 'react';
import { Save, Key, User, Phone, Calendar, Upload, Shield, Camera, Fingerprint, Lock, CheckCircle2, ChevronRight, Loader2 } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { updateUserAvatar } from '@/features/auth/authSlice';
import { userApi } from '@/features/users/api/userApi';
import { authApi } from '@/features/auth/api/authApi';
import { toast } from 'react-toastify';

export default function SettingsPage() {
  const [profile, setProfile] = useState({
    name: '',
    phoneNumber: '',
    birthDate: '',
    avatarUrl: ''
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await userApi.getMe();
      setProfile({
        name: data.name || '',
        phoneNumber: data.phoneNumber || '',
        birthDate: data.birthDate ? data.birthDate.split('T')[0] : '',
        avatarUrl: data.avatarUrl || ''
      });
    } catch (error) {
      toast.error('Profil bilgileri yüklenemedi.');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await userApi.updateMe(profile);
      toast.success('Profil bilgileriniz güncellendi.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Güncelleme başarısız oldu.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Yeni şifreler eşleşmiyor.');
      return;
    }
    setSavingPassword(true);
    try {
      await authApi.changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      toast.success('Şifreniz başarıyla değiştirildi.');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Şifre değiştirme başarısız oldu.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-12 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="border-b border-gray-50 pb-12">
        <div className="flex items-center gap-2 text-brand-lightBlue font-black text-[10px] uppercase tracking-[0.3em] mb-3">
           <Shield size={14} /> Güvenlik ve Tercihler
        </div>
        <h2 className="text-4xl font-black text-gray-800 tracking-tight">Hesap Ayarları</h2>
        <p className="text-sm text-gray-400 font-medium mt-1">Kişisel bilgilerinizi yönetin, sistem tercihlerinizi ve güvenliğinizi yapılandırın.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          {/* Profile Section */}
          <section className="bg-white rounded-[3rem] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.05)] border border-gray-50 overflow-hidden animate-in slide-in-from-bottom-8 duration-500">
            <div className="p-10">
              <div className="flex items-center gap-4 mb-10">
                 <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 border border-gray-100">
                    <User size={20} />
                 </div>
                 <h3 className="text-xl font-black text-gray-800 tracking-tight">Profil Detayları</h3>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-10">
                {/* Avatar Selection */}
                <div className="flex flex-col md:flex-row items-center gap-10 pb-10 border-b border-gray-50">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-[2rem] overflow-hidden bg-gray-50 flex items-center justify-center border border-gray-100 shadow-inner group-hover:scale-105 transition-transform duration-500">
                      {profile.avatarUrl ? (
                        <img 
                          src={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5022'}/${profile.avatarUrl}`} 
                          alt="Avatar" 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-3xl font-black text-gray-300 uppercase">{profile.name.charAt(0) || '?'}</span>
                      )}
                      
                      <label htmlFor="avatar-upload" className="absolute inset-0 bg-brand-dark/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm">
                         <Camera className="text-white" size={32} />
                      </label>
                    </div>
                    
                    <input 
                      type="file" 
                      id="avatar-upload" 
                      className="hidden" 
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const formData = new FormData();
                        formData.append('file', file);
                        try {
                          const res = await userApi.uploadAvatar(formData);
                          setProfile(prev => ({ ...prev, avatarUrl: res.avatarUrl }));
                          dispatch(updateUserAvatar(res.avatarUrl));
                          toast.success('Profil fotoğrafı güncellendi.');
                        } catch (err) {
                          toast.error('Fotoğraf yüklenemedi.');
                        }
                      }}
                    />
                  </div>
                  <div className="text-center md:text-left">
                    <h4 className="font-black text-gray-800 tracking-tight">Kurumsal Kimlik</h4>
                    <p className="text-sm text-gray-400 font-medium mt-1 max-w-[300px]">Markanızı ve kişisel kimliğinizi yansıtan yüksek kaliteli bir görsel kullanın.</p>
                    <label htmlFor="avatar-upload" className="mt-4 inline-flex items-center gap-2 text-xs font-black text-brand-lightBlue uppercase tracking-widest hover:text-blue-600 transition-colors cursor-pointer">
                      Görseli Değiştir <ChevronRight size={14} />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="col-span-2 space-y-3">
                    <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                       <Fingerprint size={12} className="text-gray-300" /> Tam Ad Soyad
                    </label>
                    <input 
                      type="text" 
                      value={profile.name}
                      onChange={e => setProfile({...profile, name: e.target.value})}
                      className="w-full px-8 py-5 bg-gray-50 border-none rounded-[1.5rem] focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" 
                      required
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">İletişim Numarası</label>
                    <div className="relative">
                       <Phone className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                       <input 
                        type="tel" 
                        value={profile.phoneNumber}
                        onChange={e => setProfile({...profile, phoneNumber: e.target.value})}
                        placeholder="05xx xxx xx xx"
                        className="w-full pl-14 pr-8 py-5 bg-gray-50 border-none rounded-[1.5rem] focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" 
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Doğum Tarihi</label>
                    <div className="relative">
                       <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                       <input 
                        type="date" 
                        value={profile.birthDate}
                        onChange={e => setProfile({...profile, birthDate: e.target.value})}
                        className="w-full pl-14 pr-8 py-5 bg-gray-50 border-none rounded-[1.5rem] focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none cursor-pointer" 
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6">
                  <button 
                    type="submit"
                    disabled={loading}
                    className="w-full md:w-auto px-12 py-5 bg-brand-dark hover:bg-gray-800 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-[1.5rem] transition-all shadow-2xl shadow-gray-200 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-4 group"
                  >
                    {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} className="group-hover:rotate-12 transition-transform" />}
                    KAYDET VE GÜNCELLE
                  </button>
                </div>
              </form>
            </div>
          </section>

          {/* Security Section */}
          <section className="bg-white rounded-[3rem] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.05)] border border-gray-50 overflow-hidden">
            <div className="p-10">
              <div className="flex items-center gap-4 mb-10">
                 <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 border border-gray-100">
                    <Lock size={20} />
                 </div>
                 <h3 className="text-xl font-black text-gray-800 tracking-tight">Güvenlik Yapılandırması</h3>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-8">
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Mevcut Erişim Şifresi</label>
                  <div className="relative">
                    <Key size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" />
                    <input 
                      type="password" 
                      value={passwordForm.currentPassword}
                      onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                      className="w-full pl-14 pr-8 py-5 bg-gray-50 border-none rounded-[1.5rem] focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" 
                      required
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Yeni Şifre</label>
                    <input 
                      type="password" 
                      value={passwordForm.newPassword}
                      onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                      className="w-full px-8 py-5 bg-gray-50 border-none rounded-[1.5rem] focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" 
                      required
                      placeholder="Min. 6 karakter"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Yeni Şifre (Tekrar)</label>
                    <input 
                      type="password" 
                      value={passwordForm.confirmPassword}
                      onChange={e => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                      className="w-full px-8 py-5 bg-gray-50 border-none rounded-[1.5rem] focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" 
                      required
                      placeholder="Tekrar girin"
                    />
                  </div>
                </div>
                
                <div className="pt-4">
                  <button 
                    type="submit"
                    disabled={savingPassword}
                    className="w-full md:w-auto px-12 py-5 bg-white border-2 border-brand-dark text-brand-dark text-[11px] font-black uppercase tracking-[0.2em] rounded-[1.5rem] hover:bg-brand-dark hover:text-white transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-4 group"
                  >
                    {savingPassword ? <Loader2 size={18} className="animate-spin" /> : <Shield size={18} className="group-hover:scale-110 transition-transform" />}
                    ŞİFREYİ GÜNCELLE
                  </button>
                </div>
              </form>
            </div>
          </section>
        </div>

        <div className="space-y-8">
          {/* Information Card */}
          <section className="bg-brand-dark rounded-[2.5rem] p-10 text-white relative overflow-hidden group">
             <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand-lightBlue/10 rounded-full blur-[100px] group-hover:bg-brand-lightBlue/20 transition-all duration-1000"></div>
             
             <h4 className="text-sm font-black text-brand-lightBlue uppercase tracking-[0.2em] mb-8 flex items-center gap-3">
                <CheckCircle2 size={16} /> Sistem Bilgisi
             </h4>
             
             <ul className="space-y-6">
                {[
                  'Güncel telefon numaranız bildirim ve güvenlik doğrulamaları için temel teşkil eder.',
                  'Şifre değişikliklerinde tüm diğer aktif oturumlarınız sonlandırılacaktır.',
                  'Profil fotoğrafınız, iş süreçlerinde ekip arkadaşlarınız tarafından görünen ana kimliğinizdir.'
                ].map((item, idx) => (
                  <li key={idx} className="flex gap-4 group/item">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-lightBlue mt-2 shrink-0 group-hover/item:scale-150 transition-transform"></div>
                    <p className="text-sm font-medium text-white/50 leading-relaxed group-hover/item:text-white/80 transition-colors">{item}</p>
                  </li>
                ))}
             </ul>

             <div className="mt-16 pt-8 border-t border-white/5 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                   <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Veri Güvenliği</span>
                   <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div> Aktif
                   </span>
                </div>
                <div className="flex items-center justify-between">
                   <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">SSL Sertifikası</span>
                   <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">TLS 1.3</span>
                </div>
             </div>
          </section>

          {/* Activity Log Callout */}
          <section className="bg-gray-50 rounded-[2.5rem] p-10 border border-gray-100">
             <div className="flex items-center gap-4 mb-6">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-gray-400 border border-gray-200/50">
                   <Shield size={18} />
                </div>
                <span className="text-xs font-black text-gray-800 uppercase tracking-widest">Oturum Güvenliği</span>
             </div>
             <p className="text-[11px] font-bold text-gray-400 leading-relaxed uppercase tracking-wider">
                Hesabınıza yapılan tüm erişim denemeleri ve başarılı girişler IP adresi bazlı olarak loglanır ve güvenliğiniz için 90 gün saklanır.
             </p>
          </section>
        </div>
      </div>
    </div>
  );
}
