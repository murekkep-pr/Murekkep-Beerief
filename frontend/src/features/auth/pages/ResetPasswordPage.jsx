import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authApi } from '../api/authApi';
import { Lock, CheckCircle2, Sparkles, Loader2, ShieldCheck, ArrowRight, KeyRound } from 'lucide-react';

const schema = yup.object().shape({
  password: yup.string()
    .required('Yeni şifre zorunludur.')
    .min(6, 'Şifre en az 6 karakter olmalıdır.'),
  confirmPassword: yup.string()
    .required('Şifre tekrarı zorunludur.')
    .oneOf([yup.ref('password'), null], 'Şifreler eşleşmiyor.')
});

export default function ResetPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const token = searchParams.get('token');
  const email = searchParams.get('email');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data) => {
    if (!token || !email) {
      toast.error('Geçersiz şifre sıfırlama bağlantısı.');
      return;
    }

    try {
      setLoading(true);
      await authApi.resetPassword(email, token, data.password);
      toast.success('Şifreniz başarıyla güncellendi! Giriş yapabilirsiniz.');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Şifre sıfırlama başarısız.');
    } finally {
      setLoading(false);
    }
  };

  if (!token || !email) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#fafafa] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-rose-100/10 rounded-full blur-[120px] -mr-64 -mt-64"></div>
        <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-700">
          <div className="bg-white rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.12)] border border-gray-50 p-12 text-center space-y-8">
            <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-inner border border-rose-100">
               <ShieldCheck size={40} />
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl font-black text-gray-800 tracking-tight">Geçersiz Bağlantı</h3>
              <p className="text-sm text-gray-400 font-medium leading-relaxed">
                Şifre sıfırlama bağlantısı eksik, geçersiz veya süresi dolmuş olabilir.
              </p>
            </div>
            <Link 
              to="/login" 
              className="w-full flex items-center justify-center gap-2 py-5 bg-brand-dark text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-[1.5rem] shadow-lg hover:shadow-xl transition-all active:scale-95 group"
            >
              GİRİŞ SAYFASINA DÖN <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#fafafa] relative overflow-hidden">
      {/* Background Ornaments */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-lightBlue/5 rounded-full blur-[120px] -mr-64 -mt-64"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-100/30 rounded-full blur-[100px] -ml-40 -mb-40 animate-pulse"></div>

      <div className="w-full max-w-md relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="text-center mb-10">
           <div className="inline-flex items-center justify-center w-20 h-20 bg-brand-dark rounded-[2rem] shadow-2xl shadow-gray-300 mb-6 group hover:scale-105 transition-transform duration-500">
              <Sparkles className="text-white group-hover:rotate-12 transition-transform" size={40} />
           </div>
           <h2 className="text-4xl font-black text-gray-800 tracking-tight mb-2">Mürekkep <span className="text-brand-lightBlue">Breeif</span></h2>
           <p className="text-sm text-gray-400 font-medium uppercase tracking-[0.2em]">Güvenli Şifre Yenileme</p>
        </div>

        <div className="bg-white rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.12)] border border-gray-50 overflow-hidden">
          <div className="p-10 md:p-12">
            <div className="mb-10 text-center">
              <h3 className="text-xl font-black text-gray-800 tracking-tight">Yeni Şifre Belirle</h3>
              <p className="text-sm text-gray-400 font-medium mt-1">Lütfen güçlü ve benzersiz bir şifre seçin.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                   <KeyRound size={12} className="text-gray-300" /> Yeni Şifre
                </label>
                <div className="relative">
                  <input
                    type="password"
                    {...register('password')}
                    className={`w-full px-8 py-5 bg-gray-50 border-none rounded-[1.5rem] text-base font-bold text-gray-800 placeholder:text-gray-300 focus:ring-4 transition-all outline-none ${
                      errors.password ? 'ring-4 ring-rose-100' : 'focus:ring-brand-lightBlue/10'
                    }`}
                    placeholder="••••••••"
                  />
                  {errors.password && <p className="mt-2 text-[10px] text-rose-500 font-bold tracking-wider uppercase ml-1 animate-in fade-in slide-in-from-left-2">{errors.password.message}</p>}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                   <Lock size={12} className="text-gray-300" /> Şifre Tekrarı
                </label>
                <div className="relative">
                  <input
                    type="password"
                    {...register('confirmPassword')}
                    className={`w-full px-8 py-5 bg-gray-50 border-none rounded-[1.5rem] text-base font-bold text-gray-800 placeholder:text-gray-300 focus:ring-4 transition-all outline-none ${
                      errors.confirmPassword ? 'ring-4 ring-rose-100' : 'focus:ring-brand-lightBlue/10'
                    }`}
                    placeholder="••••••••"
                  />
                  {errors.confirmPassword && <p className="mt-2 text-[10px] text-rose-500 font-bold tracking-wider uppercase ml-1 animate-in fade-in slide-in-from-left-2">{errors.confirmPassword.message}</p>}
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-4 py-5 bg-brand-dark hover:bg-gray-800 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-[1.5rem] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.2)] transition-all active:scale-95 disabled:opacity-50 group"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <>
                      <CheckCircle2 size={18} className="group-hover:scale-110 transition-transform" />
                      ŞİFREYİ GÜNCELLE
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="px-10 py-8 bg-gray-50/50 border-t border-gray-50 flex items-center justify-between">
             <div className="flex items-center gap-3">
                <ShieldCheck size={16} className="text-emerald-500" />
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Kriptolanmış Bağlantı</span>
             </div>
             <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Mürekkep v2.1</p>
          </div>
        </div>
      </div>
    </div>
  );
}
