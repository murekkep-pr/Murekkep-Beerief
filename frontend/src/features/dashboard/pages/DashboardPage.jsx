import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FileText, Clock, CheckCircle, Users, Loader2, ArrowRight, TrendingUp, AlertCircle, Sparkles, Zap, Target } from 'lucide-react';
import { dashboardApi } from '../api/dashboardApi';

const STATUS_LABELS = {
  Active: 'Devam Ediyor',
  Completed: 'Tamamlandı',
  PendingApproval: 'Onay Bekliyor',
};

const STATUS_STYLE_MAP = {
  Active: 'bg-blue-50 text-blue-600 border-blue-100 ring-4 ring-blue-50/50',
  Completed: 'bg-emerald-50 text-emerald-600 border-emerald-100 ring-4 ring-emerald-50/50',
  PendingApproval: 'bg-orange-50 text-orange-600 border-orange-100 ring-4 ring-orange-50/50',
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const role = user?.role;

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    dashboardApi
      .getStats()
      .then(setStats)
      .catch(() => setError('İstatistikler yüklenemedi.'))
      .finally(() => setLoading(false));
  }, []);

  const statCards = stats
    ? [
        { 
          title: 'Aktif Briefler', 
          value: stats.activeBriefCount, 
          icon: <Zap size={24} />, 
          color: 'text-blue-500', 
          bg: 'bg-blue-50',
          gradient: 'from-blue-500 to-indigo-500' 
        },
        { 
          title: 'Tamamlanan', 
          value: stats.completedBriefCount, 
          icon: <CheckCircle size={24} />, 
          color: 'text-emerald-500', 
          bg: 'bg-emerald-50',
          gradient: 'from-emerald-400 to-teal-500' 
        },
        { 
          title: 'Revize Bekleyen', 
          value: stats.pendingRevisionCount, 
          icon: <Clock size={24} />, 
          color: 'text-orange-500', 
          bg: 'bg-orange-50',
          gradient: 'from-orange-400 to-amber-500' 
        },
        ...(role === 'Admin' || role === 'ClientManager'
          ? [{ 
              title: 'Toplam Müşteri', 
              value: stats.totalClientCount, 
              icon: <Users size={24} />, 
              color: 'text-rose-500', 
              bg: 'bg-rose-50',
              gradient: 'from-rose-400 to-pink-500' 
            }]
          : []),
      ]
    : [];

  return (
    <div className="space-y-12 pb-12 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-gray-50 pb-10">
        <div>
          <div className="flex items-center gap-2 text-brand-lightBlue font-black text-[10px] uppercase tracking-[0.3em] mb-3">
            <Sparkles size={14} /> Hoş Geldin, {user?.name?.split(' ')[0]}
          </div>
          <h2 className="text-4xl font-black text-gray-800 tracking-tight">
            {role === 'Admin' ? 'Ajans Kontrol Paneli' : role === 'ClientManager' ? 'Müşteri Yönetimi' : 'Kişisel Çalışma Masam'}
          </h2>
          <p className="text-sm text-gray-400 font-medium mt-1">Süreçlerin genel durumunu ve en son aktiviteleri takip edin.</p>
        </div>
        {(role === 'Admin' || role === 'ClientManager') && (
          <Link
            to="/briefs/new"
            className="group flex items-center gap-3 px-8 py-4 bg-brand-dark text-white rounded-[1.25rem] hover:bg-gray-800 transition-all shadow-2xl shadow-gray-200 active:scale-95"
          >
            <div className="w-6 h-6 bg-white/10 rounded-lg flex items-center justify-center group-hover:rotate-90 transition-transform duration-500">
               <Zap size={18} />
            </div>
            <span className="text-xs font-black uppercase tracking-widest">Yeni Brief Başlat</span>
          </Link>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-40 gap-6">
          <div className="relative">
            <Loader2 className="animate-spin text-brand-lightBlue" size={48} />
            <div className="absolute inset-0 bg-brand-lightBlue/10 rounded-full blur-xl animate-pulse"></div>
          </div>
          <p className="text-[11px] font-black uppercase tracking-[0.3em] text-gray-300 animate-pulse">Panoramik Veriler Hazırlanıyor</p>
        </div>
      ) : error ? (
        <div className="relative group overflow-hidden bg-rose-50/50 border border-rose-100 rounded-[2.5rem] p-10 animate-in zoom-in-95 duration-500">
           <div className="absolute -right-20 -top-20 w-64 h-64 bg-rose-100/50 rounded-full blur-3xl group-hover:bg-rose-200/50 transition-colors duration-1000"></div>
           <div className="relative flex items-center gap-8">
              <div className="w-20 h-20 rounded-[2rem] bg-white shadow-xl shadow-rose-100 flex items-center justify-center text-rose-500">
                 <AlertCircle size={40} />
              </div>
              <div>
                 <h3 className="text-xl font-black text-gray-800 tracking-tight">İstatistikler Yüklenemedi</h3>
                 <p className="text-rose-600 font-medium mt-1">{error}</p>
                 <button onClick={() => window.location.reload()} className="mt-4 text-[10px] font-black uppercase tracking-widest text-rose-500 hover:text-rose-700 transition-colors">Yeniden Dene</button>
              </div>
           </div>
        </div>
      ) : (
        <>
          {/* İstatistik Kartları - PREMIUM GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {statCards.map((stat, idx) => (
              <div 
                key={idx} 
                className="group relative bg-white border border-gray-50 p-8 rounded-[2.5rem] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.03)] hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.08)] transition-all duration-500 animate-in slide-in-from-bottom-4"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div className="flex items-start justify-between mb-8">
                   <div className={`w-14 h-14 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-500`}>
                     {stat.icon}
                   </div>
                </div>
                <div>
                  <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest leading-none mb-2">{stat.title}</p>
                  <h3 className="text-4xl font-black text-gray-800 tracking-tighter tabular-nums">{stat.value}</h3>
                </div>
                <div className={`absolute bottom-0 left-8 right-8 h-1.5 rounded-t-full bg-gradient-to-r ${stat.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
              </div>
            ))}
          </div>

          {/* Son Aktif Briefler - PREMIUM TABLE */}
          <div className="bg-white rounded-[3rem] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.05)] border border-gray-50 overflow-hidden animate-in slide-in-from-bottom-8 duration-700">
            <div className="px-10 py-10 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 text-brand-lightBlue font-black text-[10px] uppercase tracking-[0.3em] mb-2">
                   <Target size={14} /> Mevcut Akış
                </div>
                <h3 className="text-2xl font-black text-gray-800 tracking-tight">Son Hareketler</h3>
                <p className="text-sm text-gray-400 font-medium">Sistemdeki en güncel brief güncellemeleri</p>
              </div>
              <Link to="/briefs" className="group flex items-center gap-3 px-6 py-3 bg-gray-50 text-brand-dark rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-brand-dark hover:text-white transition-all">
                Tüm Arşivi İncele <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/30 text-gray-400 text-[10px] font-black uppercase tracking-[0.2em]">
                    <th className="px-10 py-6">Brief Kodu</th>
                    <th className="px-10 py-6">Proje & Marka</th>
                    <th className="px-10 py-6">Süreç Durumu</th>
                    <th className="px-10 py-6 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50/50">
                  {stats?.recentBriefs?.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-10 py-32 text-center">
                        <div className="flex flex-col items-center gap-6 text-gray-200">
                           <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center border border-gray-100">
                              <FileText size={48} strokeWidth={1} />
                           </div>
                           <p className="text-xs font-black uppercase tracking-[0.3em]">Henüz bir brief kaydı bulunmuyor</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    stats?.recentBriefs?.map((brief) => (
                      <tr 
                        key={brief.id} 
                        className="group hover:bg-brand-lightBlue/[0.03] transition-all cursor-pointer"
                        onClick={() => navigate(`/briefs/${brief.id}`)}
                      >
                        <td className="px-10 py-8">
                          <span className="font-black text-brand-lightBlue text-base tracking-tight group-hover:scale-105 inline-block transition-transform">
                            #{brief.code}
                          </span>
                        </td>
                        <td className="px-10 py-8">
                          <div className="space-y-0.5">
                            <p className="text-lg font-black text-gray-800 tracking-tight leading-tight">{brief.name}</p>
                            <p className="text-xs font-bold text-gray-400 flex items-center gap-2">
                               <div className="w-2 h-2 rounded-full bg-brand-lightBlue/20"></div> {brief.clientName}
                            </p>
                          </div>
                        </td>
                        <td className="px-10 py-8">
                          <span className={`inline-flex px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${STATUS_STYLE_MAP[brief.status] || 'bg-gray-50 text-gray-500 border-gray-100'}`}>
                            {STATUS_LABELS[brief.status] || brief.status}
                          </span>
                        </td>
                        <td className="px-10 py-8 text-right">
                          <button className="w-12 h-12 flex items-center justify-center bg-white text-gray-200 group-hover:text-brand-dark group-hover:shadow-lg rounded-2xl transition-all border border-transparent group-hover:border-gray-100">
                            <ArrowRight size={22} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Table Footer Decoration */}
            <div className="px-10 py-8 bg-gray-50/30 border-t border-gray-50/50 flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Canlı Akış Aktif</span>
               </div>
               <p className="text-[10px] font-black text-gray-200 uppercase tracking-widest">Mürekkep Dashboard v2.0</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
