import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Loader2, Plus } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import Select from 'react-select';
import { briefApi } from '../api/briefApi';
import { clientApi } from '../../clients/api/clientApi';
import { serviceItemApi } from '../../settings/api/settingsApi';
import { userApi } from '../../users/api/userApi';
import { toast } from 'react-toastify';

export default function BriefCreatePage() {
  const navigate = useNavigate();
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Options for react-select
  const [clientOptions, setClientOptions] = useState([]);
  const [serviceOptions, setServiceOptions] = useState([]);
  const [userOptions, setUserOptions] = useState([]);

  const { register, handleSubmit, control, watch, formState: { errors } } = useForm({
    defaultValues: {
      name: '',
      detail: '',
      clientId: null,
      serviceItemId: null,
      startDate: new Date().toISOString().split('T')[0],
      projectTeamUserIds: []
    }
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const [clientsRes, servicesRes, usersRes] = await Promise.all([
          clientApi.getAll().catch(e => ({ data: [] })),
          serviceItemApi.getAll(true).catch(e => []),
          userApi.getTeamEligible().catch(e => [])
        ]);

        const clients = clientsRes?.data || clientsRes?.Data || (Array.isArray(clientsRes) ? clientsRes : []);
        const services = servicesRes?.data || servicesRes?.Data || (Array.isArray(servicesRes) ? servicesRes : []);
        const users = usersRes?.data || usersRes?.Data || (Array.isArray(usersRes) ? usersRes : []);

        setClientOptions(clients.map(c => ({ value: c.id, label: c.name })));
        setServiceOptions(services.map(s => ({ value: s.id, label: s.name })));
        setUserOptions(users.map(u => ({ value: u.id, label: `${u.name} (${u.role})` })));
      } catch (err) {
        console.error('Initial load error:', err);
        toast.error('Gerekli veriler yüklenirken bazı hatalar oluştu.');
      } finally {
        setLoadingInitial(false);
      }
    };

    loadData();
  }, []);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const payload = {
        Name: data.name,
        Detail: data.detail,
        ClientId: data.clientId?.value,
        ServiceItemId: data.serviceItemId?.value || null,
        StartDate: data.startDate,
        // Backend expects List<TeamMemberInput> { UserId, Deadline }
        TeamMembers: data.projectTeamUserIds ? data.projectTeamUserIds.map(x => ({
          UserId: x.value,
          Deadline: data.startDate // Defaulting to start date
        })) : []
      };

      const res = await briefApi.create(payload);
      toast.success('Brief başarıyla oluşturuldu.');
      navigate(`/briefs/${res.id}`); // Oluşan brief'in detayına git
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Brief oluşturulamadı.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-6 animate-in fade-in duration-700">
        <div className="relative">
          <Loader2 className="animate-spin text-brand-lightBlue" size={48} />
          <div className="absolute inset-0 bg-brand-lightBlue/10 rounded-full blur-xl animate-pulse"></div>
        </div>
        <p className="text-[11px] font-black uppercase tracking-[0.3em] text-gray-300 animate-pulse">Sistem Hazırlanıyor</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-8 border-b border-gray-50 pb-12">
        <div className="flex items-start gap-6">
          <button 
            onClick={() => navigate(-1)}
            className="w-14 h-14 flex items-center justify-center bg-white rounded-2xl border border-gray-100 hover:bg-gray-50 text-gray-400 hover:text-brand-dark transition-all shadow-sm active:scale-95 mt-1"
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <div className="flex items-center gap-2 text-brand-lightBlue font-black text-[10px] uppercase tracking-[0.3em] mb-3">
               <Plus size={14} /> Yeni Kayıt
            </div>
            <h2 className="text-4xl font-black text-gray-800 tracking-tight">Yeni Brief Tanımla</h2>
            <p className="text-sm text-gray-400 font-medium mt-1">Müşteri ve proje detaylarını girerek süreci başlatın.</p>
          </div>
        </div>
        <button 
          onClick={handleSubmit(onSubmit)}
          disabled={submitting}
          className="group flex items-center gap-3 px-10 py-5 bg-brand-dark text-white rounded-[1.5rem] hover:bg-gray-800 transition-all shadow-2xl shadow-gray-200 active:scale-95 disabled:opacity-30"
        >
          {submitting ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} className="group-hover:translate-y-[-2px] transition-transform" />}
          <span className="text-xs font-black uppercase tracking-widest">{submitting ? 'Kaydediliyor' : 'Briefi Yayınla'}</span>
        </button>
      </div>

      <form className="relative group/form">
        <div className="absolute -inset-4 bg-gradient-to-b from-blue-50/50 to-transparent rounded-[3rem] blur-2xl opacity-50 group-hover/form:opacity-100 transition duration-1000"></div>
        <div className="relative bg-white rounded-[2.5rem] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.06)] border border-gray-50 overflow-hidden">
          <div className="p-10 md:p-14 space-y-12">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="md:col-span-2 space-y-4">
                 <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    Proje Başlığı <span className="text-rose-500">*</span>
                 </label>
                 <input 
                   type="text" 
                   {...register('name', { required: 'Proje adı zorunludur' })}
                   className={`w-full px-8 py-5 bg-gray-50/50 border-none rounded-2xl text-base font-bold text-gray-800 placeholder:text-gray-300 focus:ring-4 transition-all outline-none ${errors.name ? 'ring-4 ring-rose-100' : 'focus:ring-brand-lightBlue/10'}`}
                   placeholder="Örn: 2024 Yaz Kampanyası Kreatif Süreci" 
                 />
                 {errors.name && <p className="text-[10px] text-rose-500 font-bold uppercase tracking-wider ml-1">{errors.name.message}</p>}
              </div>

              <div className="space-y-4">
                 <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    Müşteri Seçimi <span className="text-rose-500">*</span>
                 </label>
                 <Controller
                   name="clientId"
                   control={control}
                   rules={{ required: 'Müşteri seçimi zorunludur' }}
                   render={({ field }) => (
                     <Select 
                       {...field}
                       options={clientOptions}
                       placeholder="Müşteri Ara / Seç..."
                       classNamePrefix="premium-select"
                       className={errors.clientId ? 'premium-select--error' : ''}
                       styles={{
                         control: (base) => ({
                           ...base,
                           borderRadius: '1.25rem',
                           padding: '0.6rem 0.5rem',
                           border: 'none',
                           backgroundColor: '#f9fafb',
                           boxShadow: 'none',
                           '&:hover': { border: 'none' }
                         }),
                         placeholder: (base) => ({ ...base, color: '#d1d5db', fontWeight: 'bold', fontSize: '14px' }),
                         singleValue: (base) => ({ ...base, fontWeight: 'bold', fontSize: '14px', color: '#1f2937' })
                       }}
                     />
                   )}
                 />
                 {errors.clientId && <p className="text-[10px] text-rose-500 font-bold uppercase tracking-wider ml-1">{errors.clientId.message}</p>}
              </div>

              <div className="space-y-4">
                 <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    Hizmet Tipi <span className="text-gray-300 font-medium lowercase">(isteğe bağlı)</span>
                 </label>
                 <Controller
                   name="serviceItemId"
                   control={control}
                   render={({ field }) => (
                     <Select 
                       {...field}
                       options={serviceOptions}
                       isClearable
                       placeholder="Hizmet Kalemi Seç..."
                       classNamePrefix="premium-select"
                       styles={{
                         control: (base) => ({
                           ...base,
                           borderRadius: '1.25rem',
                           padding: '0.6rem 0.5rem',
                           border: 'none',
                           backgroundColor: '#f9fafb',
                           boxShadow: 'none',
                         }),
                         placeholder: (base) => ({ ...base, color: '#d1d5db', fontWeight: 'bold', fontSize: '14px' }),
                         singleValue: (base) => ({ ...base, fontWeight: 'bold', fontSize: '14px', color: '#1f2937' })
                       }}
                     />
                   )}
                 />
              </div>
              
              <div className="space-y-4">
                 <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    Başlangıç Tarihi
                 </label>
                 <div className="relative">
                   <input 
                     type="date"
                     {...register('startDate', { required: 'Tarih zorunludur' })}
                     className="w-full px-8 py-5 bg-gray-50/50 border-none rounded-2xl text-sm font-bold text-gray-800 focus:ring-4 focus:ring-brand-lightBlue/10 transition-all outline-none appearance-none"
                   />
                 </div>
              </div>

              <div className="md:col-span-2 space-y-4">
                 <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    Proje Ekibi <span className="text-rose-500">*</span>
                 </label>
                 <Controller
                   name="projectTeamUserIds"
                   control={control}
                   rules={{ required: 'En az 1 kişi seçmelisiniz' }}
                   render={({ field }) => (
                     <Select 
                       {...field}
                       isMulti
                       options={userOptions}
                       placeholder="Brief üzerinde çalışacak kişileri seçin..."
                       classNamePrefix="premium-select"
                       styles={{
                         control: (base) => ({
                           ...base,
                           borderRadius: '1.5rem',
                           padding: '0.8rem 0.5rem',
                           border: 'none',
                           backgroundColor: '#f9fafb',
                           boxShadow: 'none',
                         }),
                         multiValue: (base) => ({
                           ...base,
                           backgroundColor: '#1f2937',
                           borderRadius: '0.75rem',
                           padding: '2px 8px'
                         }),
                         multiValueLabel: (base) => ({ ...base, color: 'white', fontWeight: 'bold', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }),
                         multiValueRemove: (base) => ({ ...base, color: 'white', '&:hover': { backgroundColor: 'transparent', color: '#f43f5e' } }),
                         placeholder: (base) => ({ ...base, color: '#d1d5db', fontWeight: 'bold', fontSize: '14px' }),
                       }}
                     />
                   )}
                 />
                 {errors.projectTeamUserIds && <p className="text-[10px] text-rose-500 font-bold uppercase tracking-wider ml-1">{errors.projectTeamUserIds.message}</p>}
              </div>

              <div className="md:col-span-2 space-y-4">
                 <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    Kapsam ve Detaylı Brief
                 </label>
                 <textarea 
                   {...register('detail')}
                   className="w-full px-8 py-6 bg-gray-50/50 border-none rounded-[2rem] text-base font-bold text-gray-800 placeholder:text-gray-300 focus:ring-4 focus:ring-brand-lightBlue/10 transition-all outline-none h-48 resize-none shadow-inner"
                   placeholder="Projenin amacını, hedef kitlesini ve istenen çıktıları buraya detaylandırın..."
                 ></textarea>
              </div>
            </div>
          </div>
          
          <div className="px-10 py-8 bg-gray-50/50 border-t border-gray-50 flex items-center justify-between">
             <div className="flex items-center gap-3 text-gray-400">
                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                <span className="text-[10px] font-black uppercase tracking-widest">Tüm zorunlu alanlar işaretlendi</span>
             </div>
             <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Mürekkep v2.0</p>
          </div>
        </div>
      </form>
    </div>
  );
}
