import { useState, useEffect } from 'react';
import { Mail, Shield, MoreVertical, Loader2, Plus, UserCheck, UserX, X, Users as UsersIcon, Phone, Calendar, Lock, CheckCircle, Save, Fingerprint } from 'lucide-react';
import { userApi } from '../api/userApi';
import { toast } from 'react-toastify';

const ROLE_LABELS = {
  Admin: 'Yönetici / Admin',
  ClientManager: 'Müşteri Yönetimi',
  Designer: 'Kreatif / Tasarım',
  Copywriter: 'Metin Yazarı',
  Coordinator: 'Operasyon Koordinatörü'
};

const ROLE_STYLE_MAP = {
  Admin: 'text-rose-600 bg-rose-50 border-rose-100 ring-4 ring-rose-50/50',
  ClientManager: 'text-blue-600 bg-blue-50 border-blue-100 ring-4 ring-blue-50/50',
  Designer: 'text-amber-600 bg-amber-50 border-amber-100 ring-4 ring-amber-50/50',
  Copywriter: 'text-purple-600 bg-purple-50 border-purple-100 ring-4 ring-purple-50/50',
  Coordinator: 'text-brand-lightBlue bg-blue-50 border-blue-100 ring-4 ring-blue-50/50'
};

const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionUserId, setActionUserId] = useState(null);

  // Create Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Designer',
    phoneNumber: '',
    birthDate: ''
  });

  const fetchUsers = () => {
    setLoading(true);
    userApi
      .getAll()
      .then((r) => setUsers(r.data || r))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleActive = async (userId) => {
    setActionUserId(userId);
    try {
      const result = await userApi.toggleActive(userId);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, isActive: result.isActive } : u))
      );
      toast.success('Kullanıcı durumu güncellendi.');
    } catch (err) {
      console.error(err);
      toast.error('Kullanıcı durumu güncellenemedi.');
    } finally {
      setActionUserId(null);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUser.name || !newUser.email || !newUser.password) {
      toast.warn('Lütfen tüm zorunlu alanları doldurun.');
      return;
    }

    setSaving(true);
    try {
      await userApi.create({
        ...newUser,
        birthDate: newUser.birthDate ? new Date(newUser.birthDate).toISOString() : null
      });
      toast.success('Yeni personel başarıyla eklendi.');
      setShowCreateModal(false);
      setNewUser({ name: '', email: '', password: '', role: 'Designer', phoneNumber: '', birthDate: '' });
      fetchUsers();
    } catch (err) {
      console.error(err);
      toast.error('Personel eklenirken bir hata oluştu.');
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
             <UsersIcon size={14} /> Ekip ve Yetki
          </div>
          <h2 className="text-4xl font-black text-gray-800 tracking-tight">Personel Yönetimi</h2>
          <p className="text-sm text-gray-400 font-medium mt-1">Ajans çalışanları, uzmanlık alanları ve sistem yetkileri.</p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="group flex items-center gap-3 px-10 py-5 bg-brand-dark text-white rounded-[1.5rem] hover:bg-gray-800 transition-all shadow-2xl shadow-gray-200 active:scale-95"
        >
          <div className="w-6 h-6 bg-white/10 rounded-lg flex items-center justify-center group-hover:rotate-90 transition-transform duration-500">
             <Plus size={18} />
          </div>
          <span className="text-xs font-black uppercase tracking-widest">Yeni Personel Tanımla</span>
        </button>
      </div>

      <div className="bg-white rounded-[3rem] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.05)] border border-gray-50 overflow-hidden animate-in slide-in-from-bottom-8 duration-700">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-40 gap-6">
            <div className="relative">
              <Loader2 className="animate-spin text-brand-lightBlue" size={48} />
              <div className="absolute inset-0 bg-brand-lightBlue/10 rounded-full blur-xl animate-pulse"></div>
            </div>
            <p className="text-[11px] font-black uppercase tracking-[0.3em] text-gray-300 animate-pulse">Ekip Yapılandırılıyor</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/30 text-gray-400 text-[10px] font-black uppercase tracking-[0.2em]">
                  <th className="px-10 py-8">Personel Kartı</th>
                  <th className="px-10 py-8">İletişim</th>
                  <th className="px-10 py-8">Rol & Yetki</th>
                  <th className="px-10 py-8">Hesap Durumu</th>
                  <th className="px-10 py-8 text-right">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50/50">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-10 py-32 text-center">
                       <div className="flex flex-col items-center gap-6 text-gray-200">
                          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center border border-gray-100">
                             <UsersIcon size={48} strokeWidth={1} />
                          </div>
                          <p className="text-xs font-black uppercase tracking-[0.3em]">Henüz bir personel kaydı bulunmuyor</p>
                       </div>
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id} className="group hover:bg-brand-lightBlue/[0.02] transition-all cursor-pointer">
                      <td className="px-10 py-7">
                        <div className="flex items-center gap-5">
                          <div className="relative">
                            <div className="absolute inset-0 bg-brand-lightBlue border-4 border-white rounded-2xl shadow-lg opacity-0 group-hover:opacity-10 transition-opacity"></div>
                            <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center overflow-hidden border border-gray-100 shadow-inner group-hover:scale-105 transition-transform duration-500">
                              {u.avatarUrl ? (
                                <img src={`${VITE_API_BASE_URL}${u.avatarUrl}`} alt={u.name} className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-gray-300 font-black text-2xl group-hover:text-brand-lightBlue transition-colors">{u.name.charAt(0)}</span>
                              )}
                            </div>
                          </div>
                          <div>
                            <p className="text-lg font-black text-gray-800 tracking-tight group-hover:text-brand-lightBlue transition-colors">{u.name}</p>
                            <p className="text-[10px] font-black text-gray-400 tracking-[0.1em] uppercase mt-1 flex items-center gap-2">
                               <div className={`w-1.5 h-1.5 rounded-full ${u.isActive ? 'bg-emerald-500' : 'bg-rose-500'}`}></div> {u.role}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-7">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-3 text-gray-500 font-bold text-sm">
                            <Mail size={14} className="text-gray-300 group-hover:text-brand-lightBlue transition-colors" />
                            <span>{u.email}</span>
                          </div>
                          {u.phoneNumber && (
                            <div className="flex items-center gap-3 text-gray-400 font-medium text-xs">
                              <Phone size={14} className="text-gray-300" />
                              <span>{u.phoneNumber}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-10 py-7">
                        <span className={`inline-flex px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${ROLE_STYLE_MAP[u.role] || 'text-gray-500 bg-gray-50 border-gray-100'}`}>
                          {ROLE_LABELS[u.role] || u.role}
                        </span>
                      </td>
                      <td className="px-10 py-7">
                        <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[0.75rem] text-[9px] font-black uppercase tracking-widest border ${u.isActive ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${u.isActive ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                          {u.isActive ? 'Aktif Hesap' : 'Pasif Hesap'}
                        </span>
                      </td>
                      <td className="px-10 py-7 text-right">
                        <button
                          onClick={() => handleToggleActive(u.id)}
                          disabled={actionUserId === u.id}
                          className={`w-12 h-12 inline-flex items-center justify-center rounded-2xl transition-all border border-transparent ${u.isActive ? 'text-gray-300 hover:text-rose-500 hover:bg-rose-50 hover:border-rose-100' : 'text-gray-300 hover:text-emerald-500 hover:bg-emerald-50 hover:border-emerald-100'} disabled:opacity-50`}
                          title={u.isActive ? 'Hesabı Dondur' : 'Hesabı Aktifleştir'}
                        >
                          {actionUserId === u.id ? (
                            <Loader2 size={20} className="animate-spin" />
                          ) : u.isActive ? (
                            <UserX size={20} />
                          ) : (
                            <UserCheck size={20} />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
        
        {/* Table Footer */}
        <div className="px-10 py-8 bg-gray-50/30 border-t border-gray-50/50 flex items-center justify-between">
           <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Sistem Güvenli & Şifrelenmiş</span>
           </div>
           <p className="text-[10px] font-black text-gray-200 uppercase tracking-widest">PERSONEL PANELİ v2.0</p>
        </div>
      </div>

      {/* Create User Modal - PREMIUM OVERLAY */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-dark/40 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.3)] w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col border border-gray-100 animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center p-10 pb-6 border-b border-gray-50">
              <div>
                <div className="flex items-center gap-2 text-brand-lightBlue font-black text-[10px] uppercase tracking-[0.3em] mb-2">
                   <Plus size={16} /> Yeni Kayıt
                </div>
                <h3 className="text-3xl font-black text-gray-800 tracking-tight">Yeni Personel Tanımla</h3>
              </div>
              <button 
                onClick={() => setShowCreateModal(false)} 
                className="w-12 h-12 flex items-center justify-center text-gray-300 hover:text-gray-600 hover:bg-gray-50 rounded-2xl transition-all"
              >
                <X size={28} />
              </button>
            </div>
            
            <form onSubmit={handleCreateUser} className="overflow-y-auto flex-1 p-10 pt-6 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="col-span-2 space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Erişim Yetki Grubu <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <Shield size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-lightBlue pointer-events-none" />
                    <select 
                      value={newUser.role} 
                      onChange={e => setNewUser(p => ({...p, role: e.target.value}))} 
                      className="w-full pl-14 pr-10 py-5 bg-gray-50/50 border-none rounded-2xl focus:ring-4 focus:ring-brand-lightBlue/10 text-[10px] font-black uppercase tracking-[0.2em] text-gray-800 transition-all appearance-none cursor-pointer outline-none"
                    >
                      {Object.entries(ROLE_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>{label}</option>
                      ))}
                    </select>
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-gray-300">
                       <MoreVertical size={16} className="rotate-90" />
                    </div>
                  </div>
                </div>

                <div className="col-span-2 space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                     <Fingerprint size={12} className="text-gray-300" /> Tam Ad Soyad <span className="text-rose-500">*</span>
                  </label>
                  <input required type="text" name="name" value={newUser.name} onChange={e => setNewUser(p => ({...p, name: e.target.value}))} className="w-full px-8 py-5 bg-gray-50/50 border-none rounded-2xl focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 placeholder:text-gray-300 transition-all outline-none" placeholder="Örn: Ahmet Yılmaz" />
                </div>
                
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">İş E-Posta Adresi <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" />
                    <input required type="email" value={newUser.email} onChange={e => setNewUser(p => ({...p, email: e.target.value}))} className="w-full pl-14 pr-8 py-5 bg-gray-50/50 border-none rounded-2xl focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" placeholder="ahmet@ajans.com" />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Geçici Erişim Şifresi <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" />
                    <input required type="password" value={newUser.password} onChange={e => setNewUser(p => ({...p, password: e.target.value}))} className="w-full pl-14 pr-8 py-5 bg-gray-50/50 border-none rounded-2xl focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" placeholder="••••••••" />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">İletişim Numarası</label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" />
                    <input type="text" value={newUser.phoneNumber} onChange={e => setNewUser(p => ({...p, phoneNumber: e.target.value}))} className="w-full pl-14 pr-8 py-5 bg-gray-50/50 border-none rounded-2xl focus:ring-4 focus:ring-brand-lightBlue/10 text-base font-bold text-gray-800 transition-all outline-none" placeholder="05XX XXX XX XX" />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Calendar size={12} className="text-gray-300" /> Doğum Tarihi
                  </label>
                  <input type="date" value={newUser.birthDate} onChange={e => setNewUser(p => ({...p, birthDate: e.target.value}))} className="w-full px-8 py-5 bg-gray-50/50 border-none rounded-2xl focus:ring-4 focus:ring-brand-lightBlue/10 text-sm font-bold text-gray-800 transition-all cursor-pointer outline-none" />
                </div>
              </div>

              <div className="mt-12">
                <button type="submit" disabled={saving} className="w-full py-5 bg-brand-dark hover:bg-gray-800 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-[1.5rem] transition-all shadow-2xl shadow-gray-200 active:scale-95 disabled:opacity-30 flex items-center justify-center gap-4 group/btn">
                  {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} className="group-hover/btn:-translate-y-1 transition-transform" />}
                  {saving ? 'KAYDEDİLİYOR...' : 'PERSONELİ SİSTEME EKLE'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
