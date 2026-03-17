import { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, FileText, Users, Building, ClipboardList, 
  BarChart, Settings, LogOut, Bell, BellDot, CheckCheck, 
  AlertCircle, Package, ChevronRight, Menu, X
} from 'lucide-react';
import api from '@/shared/api/axiosInstance';

export default function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  
  const role = user?.role || '';
  const name = user?.name || '';
  const avatarUrl = user?.avatarUrl;

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    const fetchUnread = () =>
      api.get('/notifications/unread-count')
        .then(r => setUnreadCount(r.data))
        .catch(() => {});
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!notifOpen) return;
    api.get('/notifications?pageSize=15')
      .then(r => setNotifications(r.data || []))
      .catch(() => {});
  }, [notifOpen]);

  useEffect(() => {
    const handler = (e) => { 
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false); 
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  const markAllRead = async () => {
    await api.patch('/notifications/read-all').catch(() => {});
    setUnreadCount(0);
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`).catch(() => {});
    setUnreadCount(prev => Math.max(0, prev - 1));
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  const menuGroups = [
    {
      label: 'Ana Menü',
      items: [
        { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={18} />, roles: ['Admin', 'ClientManager', 'Designer', 'Copywriter', 'Coordinator'] },
        { name: 'Görevlerim', path: '/tasks', icon: <ClipboardList size={18} />, roles: ['Admin', 'ClientManager', 'Designer', 'Copywriter', 'Coordinator'] },
      ]
    },
    {
      label: 'Yönetim',
      items: [
        { name: 'Brief Yönetimi', path: '/briefs', icon: <FileText size={18} />, roles: ['Admin', 'Coordinator'] },
        { name: 'Müşteriler', path: '/clients', icon: <Building size={18} />, roles: ['Admin', 'ClientManager', 'Coordinator'] },
        { name: 'Hizmet Kataloğu', path: '/service-items', icon: <Package size={18} />, roles: ['Admin', 'Coordinator'] },
      ]
    },
    {
      label: 'Sistem',
      items: [
        { name: 'Personel Yönetimi', path: '/users', icon: <Users size={18} />, roles: ['Admin'] },
        { name: 'Raporlar', path: '/reports', icon: <BarChart size={18} />, roles: ['Admin', 'Coordinator'] },
        { name: 'Ayarlar', path: '/settings', icon: <Settings size={18} />, roles: ['Admin', 'ClientManager', 'Designer', 'Copywriter', 'Coordinator'] },
      ]
    }
  ];

  const renderNavItems = (items) => {
    return items
      .filter(item => !item.roles || item.roles.includes(user?.role))
      .map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) =>
            `flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 group ${
              isActive 
                ? 'nav-item-active' 
                : 'text-gray-400 hover:bg-white/5 hover:text-white translate-x-0'
            }`
          }
        >
          <div className="flex items-center gap-3">
            <span className="shrink-0 transition-transform duration-300 group-hover:scale-110">
              {item.icon}
            </span>
            <span className="text-sm font-medium">{item.name}</span>
          </div>
          <ChevronRight size={14} className={`transition-transform duration-300 opacity-0 group-hover:opacity-40 group-hover:translate-x-1`} />
        </NavLink>
      ));
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      {/* Sidebar Desktop */}
      <aside className="w-72 glass-sidebar flex flex-col hidden lg:flex shrink-0 z-30">
        <div className="h-24 flex items-center px-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-lightBlue rounded-xl flex items-center justify-center shadow-lg shadow-brand-lightBlue/30">
              <span className="text-white font-black text-xl italic mt-0.5 mr-0.5">M</span>
            </div>
            <h1 className="text-xl font-black tracking-tight text-white uppercase italic">
              Mürekkep<span className="text-brand-lightBlue not-italic">.</span>
            </h1>
          </div>
        </div>
        
        <nav className="flex-1 px-6 py-4 space-y-8 overflow-y-auto custom-sidebar-scroll">
          {menuGroups.map((group, idx) => {
            const visibleItems = renderNavItems(group.items);
            if (visibleItems.length === 0) return null;
            
            return (
              <div key={idx} className="space-y-2 animate-slide-in" style={{ animationDelay: `${idx * 0.1}s` }}>
                <p className="px-4 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">
                  {group.label}
                </p>
                <div className="space-y-1">
                  {visibleItems}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="p-6 mt-auto">
          <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
            <button 
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-400 hover:text-white transition-colors group"
            >
              <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
              <span className="font-semibold">Sistemden Ayrıl</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-brand-dark/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside className={`fixed inset-y-0 left-0 w-72 glass-sidebar flex flex-col z-50 lg:hidden transition-transform duration-300 ease-in-out ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-20 flex items-center justify-between px-6 border-b border-white/5">
          <h1 className="text-xl font-bold text-white tracking-tight italic">MÜREKKEP<span className="text-brand-lightBlue not-italic">.</span></h1>
          <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-gray-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-8 overflow-y-auto custom-sidebar-scroll">
          {menuGroups.map((group, idx) => {
             const items = renderNavItems(group.items);
             if (items.length === 0) return null;
             return (
               <div key={idx} className="space-y-2">
                 <p className="px-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">{group.label}</p>
                 <div className="space-y-1">{items}</div>
               </div>
             );
          })}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden w-full relative">
        {/* Top Header */}
        <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-6 lg:px-10 shrink-0 z-20">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-gray-400 hover:text-brand-dark hover:bg-gray-100 rounded-xl transition-all"
            >
              <Menu size={24} />
            </button>
            <div className="hidden lg:block">
              <h2 className="text-lg font-bold text-gray-800 tracking-tight">Hoşgeldin, {name.split(' ')[0]} 👋</h2>
              <p className="text-xs text-gray-400 font-medium">İşte bugün senin için hazırladığımız özet.</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 lg:gap-6">
            {/* Bildirim Zili */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen(o => !o)}
                className={`p-3 rounded-2xl transition-all duration-300 group ${
                  unreadCount > 0 
                  ? 'bg-red-50 text-red-500' 
                  : 'bg-gray-50 text-gray-400 hover:bg-brand-lightBlue/10 hover:text-brand-lightBlue'
                }`}
              >
                {unreadCount > 0 ? <BellDot size={20} className="animate-bounce" /> : <Bell size={20} />}
                {unreadCount > 0 && (
                  <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-red-500 border-2 border-white"></span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-4 w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden premium-shadow animate-slide-in">
                  <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50 bg-gray-50/50">
                    <span className="text-sm font-bold text-gray-800">Bildirim Kutusu</span>
                    {notifications.some(n => !n.isRead) && (
                      <button onClick={markAllRead} className="text-[10px] font-black uppercase tracking-wider text-brand-lightBlue hover:underline">
                        Tümünü Oku
                      </button>
                    )}
                  </div>

                  <div className="max-h-96 overflow-y-auto divide-y divide-gray-50 custom-sidebar-scroll">
                    {notifications.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12 gap-3 text-gray-300">
                        <AlertCircle size={32} strokeWidth={1.5} />
                        <span className="text-xs font-bold uppercase tracking-widest">Hiç bildirim yok</span>
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n.id}
                          onClick={() => { markRead(n.id); if (n.url) navigate(n.url); }}
                          className={`px-6 py-4 cursor-pointer transition-all duration-300 hover:bg-gray-50 relative group ${!n.isRead ? 'bg-brand-lightBlue/5' : ''}`}
                        >
                          {!n.isRead && <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-lightBlue" />}
                          <p className={`text-sm font-bold leading-tight ${!n.isRead ? 'text-brand-lightBlue' : 'text-gray-700'}`}>{n.title}</p>
                          <p className="text-xs text-gray-500 mt-1 leading-relaxed line-clamp-2">{n.message}</p>
                          <p className="text-[10px] font-medium text-gray-300 mt-2">{new Date(n.createdAt).toLocaleString('tr-TR')}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <div className="h-10 w-px bg-gray-100 hidden sm:block"></div>
            
            <div 
              className="flex items-center gap-3 cursor-pointer group p-1 lg:pl-3 rounded-2xl transition-all duration-300 hover:bg-gray-50" 
              onClick={() => navigate('/settings')}
            >
              <div className="hidden sm:block text-right">
                <p className="text-sm font-bold text-gray-800 leading-none group-hover:text-brand-lightBlue transition-colors">{name}</p>
                <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-tight">{
                  role === 'Admin' ? 'Sistem Yöneticisi' : 
                  role === 'ClientManager' ? 'Müşteri Temsilcisi' : 
                  role === 'Coordinator' ? 'Koordinatör' :
                  role === 'Designer' ? 'Grafiker' :
                  role === 'Copywriter' ? 'Metin Yazarı' : 'Ekip Üyesi'
                }</p>
              </div>
              <div className="w-11 h-11 rounded-xl overflow-hidden shadow-md ring-2 ring-white transition-transform duration-300 group-hover:scale-105 border border-gray-100">
                {avatarUrl ? (
                  <img src={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5022'}/${avatarUrl}`} alt={name} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex items-center justify-center w-full h-full bg-brand-lightBlue text-white font-black text-lg">
                    {name ? name.charAt(0).toUpperCase() : '?'}
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6 lg:p-10 relative custom-sidebar-scroll">
          <div className="max-w-[1600px] mx-auto animate-slide-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
