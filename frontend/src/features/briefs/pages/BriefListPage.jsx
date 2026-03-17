import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Plus, Search, Filter, Loader2, ChevronLeft, ChevronRight, FileText, ArrowUpDown, Users, Target, Calendar } from 'lucide-react';
import { briefApi } from '../api/briefApi';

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

export default function BriefListPage() {
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const role = user?.role;

  const [briefs, setBriefs] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const pageSize = 20;

  const fetchBriefs = useCallback(() => {
    setLoading(true);
    briefApi
      .getAll({ page, pageSize, search: search || undefined, status: statusFilter || undefined })
      .then((result) => {
        setBriefs(result.data);
        setTotalCount(result.totalCount);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchBriefs();
  }, [fetchBriefs]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="space-y-10 pb-12 animate-in fade-in duration-700">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-gray-50 pb-10">
        <div>
          <div className="flex items-center gap-2 text-brand-lightBlue font-black text-[10px] uppercase tracking-[0.3em] mb-3">
             <Target size={14} /> Operasyon Merkezi
          </div>
          <h2 className="text-4xl font-black text-gray-800 tracking-tight">Proje Arşivi</h2>
          <p className="text-sm text-gray-400 font-medium mt-1">Mürekkep üzerindeki tüm brief ve iş akışları burada listelenir.</p>
        </div>
        {(role === 'Admin' || role === 'ClientManager') && (
          <Link
            to="/briefs/new"
            className="group flex items-center gap-3 px-8 py-4 bg-brand-dark text-white rounded-[1.25rem] hover:bg-gray-800 transition-all shadow-2xl shadow-gray-200 active:scale-95"
          >
            <div className="w-6 h-6 bg-white/10 rounded-lg flex items-center justify-center group-hover:rotate-90 transition-transform duration-500">
               <Plus size={18} />
            </div>
            <span className="text-xs font-black uppercase tracking-widest">Yeni Brief Oluştur</span>
          </Link>
        )}
      </div>

      {/* Filtre ve Arama - PREMIUM GLASS */}
      <div className="relative group/filters">
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-[2rem] blur opacity-50 group-hover/filters:opacity-100 transition duration-1000"></div>
        <div className="relative bg-white/80 backdrop-blur-md p-3 rounded-[1.75rem] shadow-sm border border-white flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="block w-full pl-12 pr-6 py-4 bg-gray-50/50 border-none rounded-2xl text-sm font-bold text-gray-800 placeholder-gray-300 focus:ring-4 focus:ring-brand-lightBlue/10 transition-all outline-none"
              placeholder="Kod, marka veya proje ismi ara..."
            />
          </div>
          <div className="flex gap-2">
            <div className="relative min-w-[200px]">
               <Filter size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
               <select
                 value={statusFilter}
                 onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                 className="w-full pl-12 pr-10 py-4 bg-white border border-gray-50 rounded-2xl text-[11px] font-black uppercase tracking-widest text-gray-600 focus:outline-none focus:ring-4 focus:ring-brand-lightBlue/10 cursor-pointer appearance-none shadow-sm"
               >
                 <option value="">Tüm Süreçler</option>
                 <option value="Active">Devam Ediyor</option>
                 <option value="PendingApproval">Onay Bekliyor</option>
                 <option value="Completed">Tamamlandı</option>
               </select>
               <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-300">
                  <ArrowUpDown size={14} />
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Brief Tablosu */}
      <div className="bg-white rounded-[2.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.05)] border border-gray-50 overflow-hidden min-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-40 gap-6">
            <div className="relative">
              <Loader2 className="animate-spin text-brand-lightBlue" size={48} />
              <div className="absolute inset-0 bg-brand-lightBlue/10 rounded-full blur-xl animate-pulse"></div>
            </div>
            <p className="text-[11px] font-black uppercase tracking-[0.3em] text-gray-300 animate-pulse">Haberler Getiriliyor</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] border-b border-gray-50">
                  <th className="px-10 py-6">Kimlik / Kod</th>
                  <th className="px-10 py-6">Proje & Marka</th>
                  <th className="px-10 py-6">Durum</th>
                  <th className="px-10 py-6">Zamanlama</th>
                  <th className="px-10 py-6">Ekip Gücü</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50/50">
                {briefs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-10 py-24 text-center">
                       <div className="flex flex-col items-center gap-4 text-gray-200">
                          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center border border-gray-100">
                             <FileText size={40} strokeWidth={1} />
                          </div>
                          <p className="text-xs font-black uppercase tracking-[0.2em]">Henüz bir brief kaydı bulunmuyor</p>
                       </div>
                    </td>
                  </tr>
                ) : (
                  briefs.map((brief) => (
                    <tr
                      key={brief.id}
                      onClick={() => navigate(`/briefs/${brief.id}`)}
                      className="group hover:bg-brand-lightBlue/[0.03] transition-all cursor-pointer"
                    >
                      <td className="px-10 py-7">
                        <div className="flex flex-col">
                           <span className="font-black text-brand-lightBlue text-base tracking-tight mb-0.5">#{brief.id}</span>
                           <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{brief.code}</span>
                        </div>
                      </td>
                      <td className="px-10 py-7">
                        <div className="space-y-0.5">
                           <p className="text-lg font-black text-gray-800 tracking-tight group-hover:text-brand-lightBlue transition-colors">{brief.name}</p>
                           <p className="text-xs font-bold text-gray-400 flex items-center gap-2">
                             <div className="w-2 h-2 rounded-full bg-brand-lightBlue/20"></div> {brief.clientName}
                           </p>
                        </div>
                      </td>
                      <td className="px-10 py-7">
                        <span className={`inline-flex px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${STATUS_STYLE_MAP[brief.status] || 'bg-gray-50 text-gray-500 border-gray-100'}`}>
                          {STATUS_LABELS[brief.status] || brief.status}
                        </span>
                      </td>
                      <td className="px-10 py-7">
                        <div className="flex flex-col">
                           <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                              <Calendar size={12} className="text-gray-400" /> {new Date(brief.startDate).toLocaleDateString('tr-TR')}
                           </div>
                           <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest mt-1">Başlangıç Tarihi</span>
                        </div>
                      </td>
                      <td className="px-10 py-7">
                        <div className="flex -space-x-3 group-hover:-space-x-2 transition-all">
                           {Array.from({ length: Math.min(brief.teamMemberCount, 4) }).map((_, i) => (
                             <div key={i} className="w-10 h-10 rounded-2xl bg-white border-2 border-gray-50 flex items-center justify-center text-[11px] font-black text-brand-lightBlue shadow-sm group-hover:shadow-md transition-shadow">
                               {i === 3 && brief.teamMemberCount > 4 ? (
                                  <span className="text-brand-dark">+{brief.teamMemberCount - 3}</span>
                               ) : (
                                  <div className="w-7 h-7 bg-brand-lightBlue/10 rounded-lg flex items-center justify-center">
                                     <Users size={14} />
                                  </div>
                               )}
                             </div>
                           ))}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer - PREMIUM PAGINATION */}
        <div className="px-10 py-8 bg-gray-50/50 border-t border-gray-50 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center border border-gray-100 shadow-sm text-brand-lightBlue">
                <FileText size={20} />
             </div>
             <div>
                <span className="text-xs font-black text-gray-800 uppercase tracking-widest block">
                   Toplam {totalCount} Kayıt
                </span>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                   Sayfa {page} / {totalPages || 1}
                </span>
             </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="w-12 h-12 flex items-center justify-center bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-brand-dark hover:border-brand-dark disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm active:scale-90"
            >
              <ChevronLeft size={20} strokeWidth={3} />
            </button>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                .map((p, idx, arr) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`min-w-[48px] h-12 flex items-center justify-center text-[11px] font-black rounded-2xl transition-all ${
                      p === page 
                        ? 'bg-brand-dark text-white shadow-xl shadow-gray-200' 
                        : 'bg-white text-gray-400 border border-gray-100 hover:border-brand-dark hover:text-brand-dark shadow-sm'
                    }`}
                  >
                    {p < 10 ? `0${p}` : p}
                  </button>
                ))}
            </div>
            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page === totalPages || totalPages === 0}
              className="w-12 h-12 flex items-center justify-center bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-brand-dark hover:border-brand-dark disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm active:scale-90"
            >
              <ChevronRight size={20} strokeWidth={3} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
