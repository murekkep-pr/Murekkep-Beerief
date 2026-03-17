import { useState, useEffect } from 'react';
import { BarChart2, TrendingUp, Users, Filter, Download, Loader2, Building2, UserCheck } from 'lucide-react';
import { reportApi } from '../api/reportApi';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';

export default function ReportsPage() {
  const user = useSelector(s => s.auth.user);
  const userRole = user?.role;
  const isAdminOrMT = userRole === 'Admin' || userRole === 'ClientManager';

  const today = new Date();
  const firstOfYear = new Date(today.getFullYear(), 0, 1).toISOString().split('T')[0];
  const todayStr = today.toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(firstOfYear);
  const [endDate, setEndDate] = useState(todayStr);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchStats = () => {
    setLoading(true);
    reportApi.getStats({ startDate, endDate })
      .then(setStats)
      .catch(err => {
        console.error(err);
        toast.error('Rapor verileri yüklenemedi.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isAdminOrMT) fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleExcelDownload = async () => {
    try {
      const blob = await reportApi.downloadExcel({ startDate, endDate });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Brief_Raporu_${startDate}_${endDate}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('Excel indirilemedi.');
    }
  };

  if (!isAdminOrMT) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-gray-400">
        <BarChart2 size={56} className="text-gray-200" />
        <h2 className="text-xl font-semibold text-gray-500">Erişim Kısıtlı</h2>
        <p className="text-sm text-center max-w-sm">Bu sayfa yalnızca Admin ve Müşteri Temsilcisi (MT) rolüne sahip kullanıcılar tarafından görüntülenebilir.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Raporlar ve İstatistikler</h2>
          <p className="text-sm text-gray-500 mt-1">Ajansın performans verileri, gelir tablosu ve efor analizleri.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
            className="px-3 py-2 border border-gray-200 text-sm rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-lightBlue" />
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
            className="px-3 py-2 border border-gray-200 text-sm rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-lightBlue" />
          <button onClick={fetchStats} className="flex items-center gap-2 px-4 py-2 bg-brand-lightBlue text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition">
            <Filter size={16} /> Filtrele
          </button>
          <button onClick={handleExcelDownload} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition shadow-sm">
            <Download size={16} /> Excel
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-brand-lightBlue" size={40} />
        </div>
      )}

      {!loading && stats && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-brand-lightBlue">
                <BarChart2 size={24} />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Toplam Brief</p>
                <p className="text-2xl font-bold text-gray-800">
                  {stats.clientStats.reduce((s, c) => s + c.briefCount, 0)}
                </p>
              </div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-500">
                <TrendingUp size={24} />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Toplam Revize</p>
                <p className="text-2xl font-bold text-gray-800">
                  {stats.clientStats.reduce((s, c) => s + c.revisionCount, 0)}
                </p>
              </div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-green-500">
                <UserCheck size={24} />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Aktif Personel</p>
                <p className="text-2xl font-bold text-gray-800">{stats.designerWorkloads.length}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Müşteri Bazlı İstatistikler */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
                <Building2 size={18} className="text-brand-lightBlue" />
                <h3 className="font-semibold text-gray-800">Müşteri Bazlı Brief Analizi</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-gray-500 font-semibold border-b border-gray-100 bg-gray-50">
                      <th className="text-left px-5 py-3">Müşteri</th>
                      <th className="text-center px-3 py-3">Brief</th>
                      <th className="text-center px-3 py-3">Revize</th>
                      <th className="text-center px-3 py-3">Saat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.clientStats.length === 0 && (
                      <tr><td colSpan={4} className="text-center text-gray-400 py-6 text-xs">Bu dönemde veri bulunamadı.</td></tr>
                    )}
                    {stats.clientStats.map((c, i) => (
                      <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition">
                        <td className="px-5 py-3 font-medium text-gray-800">{c.clientName}</td>
                        <td className="px-3 py-3 text-center">
                          <span className="font-bold text-brand-lightBlue">{c.briefCount}</span>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span className={`font-semibold ${c.revisionCount > 3 ? 'text-red-500' : 'text-gray-700'}`}>{c.revisionCount}</span>
                        </td>
                        <td className="px-3 py-3 text-center text-gray-600">{c.totalHours.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Personel İş Yükü */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
                <Users size={18} className="text-brand-lightBlue" />
                <h3 className="font-semibold text-gray-800">Personel Efor Dağılımı</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-gray-500 font-semibold border-b border-gray-100 bg-gray-50">
                      <th className="text-left px-5 py-3">Personel</th>
                      <th className="text-left px-3 py-3">Rol</th>
                      <th className="text-center px-3 py-3">Atanan</th>
                      <th className="text-center px-3 py-3">Tamamlanan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.designerWorkloads.length === 0 && (
                      <tr><td colSpan={4} className="text-center text-gray-400 py-6 text-xs">Bu dönemde veri bulunamadı.</td></tr>
                    )}
                    {stats.designerWorkloads.map((d, i) => (
                      <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition">
                        <td className="px-5 py-3 font-medium text-gray-800 flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-brand-lightBlue text-white flex items-center justify-center font-bold text-xs uppercase">
                            {d.userName.charAt(0)}
                          </div>
                          {d.userName}
                        </td>
                        <td className="px-3 py-3">
                          <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-600 font-medium">{d.role}</span>
                        </td>
                        <td className="px-3 py-3 text-center font-bold text-brand-lightBlue">{d.assignedBriefCount}</td>
                        <td className="px-3 py-3 text-center">
                          <span className="text-xs font-semibold px-2 py-0.5 bg-green-100 text-green-700 rounded-full">
                            {d.completedBriefCount} / {d.assignedBriefCount}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Aylık Trend */}
          {stats.monthlyStats.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp size={18} className="text-brand-lightBlue" />
                <h3 className="font-semibold text-gray-800">Aylık Brief Trendi</h3>
              </div>
              <div className="flex items-end gap-4 overflow-x-auto pb-2 min-h-[120px]">
                {stats.monthlyStats.map((m, i) => {
                  const max = Math.max(...stats.monthlyStats.map(x => x.briefCount), 1);
                  const heightPct = Math.max((m.briefCount / max) * 100, 8);
                  return (
                    <div key={i} className="flex flex-col items-center gap-1 min-w-[56px]">
                      <span className="text-xs font-bold text-brand-lightBlue">{m.briefCount}</span>
                      <div
                        className="w-10 bg-brand-lightBlue rounded-t-md transition-all"
                        style={{ height: `${heightPct}px` }}
                        title={`${m.briefCount} brief, ${m.completedCount} tamamlandı`}
                      />
                      <span className="text-[9px] text-gray-500 text-center whitespace-nowrap">{m.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
