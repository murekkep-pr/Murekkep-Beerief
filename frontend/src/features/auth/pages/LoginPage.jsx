import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../authSlice';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Mail, Lock, LogIn, Sparkles, ShieldCheck, Loader2, ArrowRight } from 'lucide-react';

const schema = yup.object().shape({
  email: yup.string().email('Geçerli bir e-posta giriniz.').required('E-posta zorunludur.'),
  password: yup.string().required('Şifre zorunludur.'),
});

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data) => {
    const resultAction = await dispatch(loginUser(data));
    if (loginUser.fulfilled.match(resultAction)) {
      toast.success('Giriş başarılı, yönlendiriliyorsunuz...');
      navigate('/');
    } else {
      toast.error(resultAction.payload || 'Giriş başarısız. Bilgilerinizi kontrol ediniz.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#fafafa] relative overflow-hidden">
      {/* Background Ornaments */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-lightBlue/5 rounded-full blur-[120px] -mr-64 -mt-64 animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-100/30 rounded-full blur-[100px] -ml-40 -mb-40"></div>

      <div className="w-full max-w-md relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="text-center mb-10">
           <div className="inline-flex items-center justify-center w-20 h-20 bg-brand-dark rounded-[2rem] shadow-2xl shadow-gray-300 mb-6 group hover:scale-105 transition-transform duration-500">
              <Sparkles className="text-white group-hover:rotate-12 transition-transform" size={40} />
           </div>
           <h2 className="text-4xl font-black text-gray-800 tracking-tight mb-2">Mürekkep <span className="text-brand-lightBlue">Breeif</span></h2>
           <p className="text-sm text-gray-400 font-medium uppercase tracking-[0.2em]">Yaratıcı Süreç Yönetimi</p>
        </div>

        <div className="bg-white rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.12)] border border-gray-50 overflow-hidden">
          <div className="p-10 md:p-12">
            <div className="mb-10 text-center">
              <h3 className="text-xl font-black text-gray-800 tracking-tight">Hoş Geldiniz</h3>
              <p className="text-sm text-gray-400 font-medium mt-1">Lütfen hesabınıza giriş yapın.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                   <Mail size={12} className="text-gray-300" /> E-posta Adresi
                </label>
                <div className="relative">
                  <input
                    type="email"
                    {...register('email')}
                    className={`w-full px-8 py-5 bg-gray-50 border-none rounded-[1.5rem] text-base font-bold text-gray-800 placeholder:text-gray-300 focus:ring-4 transition-all outline-none ${
                      errors.email ? 'ring-4 ring-rose-100' : 'focus:ring-brand-lightBlue/10'
                    }`}
                    placeholder="ornek@murekkep.com"
                  />
                  {errors.email && <p className="mt-2 text-[10px] text-rose-500 font-bold tracking-wider uppercase ml-1 animate-in fade-in slide-in-from-left-2">{errors.email.message}</p>}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                     <Lock size={12} className="text-gray-300" /> Erişim Şifresi
                  </label>
                  <Link to="/forgot-password" size={14} className="text-[10px] font-black text-brand-lightBlue uppercase tracking-widest hover:text-blue-600 transition-colors">
                    Şifremi Unuttum
                  </Link>
                </div>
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

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-4 py-5 bg-brand-dark hover:bg-gray-800 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-[1.5rem] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.2)] hover:shadow-[0_25px_60px_-10px_rgba(0,0,0,0.25)] transition-all duration-300 active:scale-95 disabled:opacity-50 group"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <>
                      <LogIn size={18} className="group-hover:translate-x-1 transition-transform" />
                      GİRİŞ YAP VE BAŞLA
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="px-10 py-8 bg-gray-50/50 border-t border-gray-50 flex items-center justify-between">
             <div className="flex items-center gap-3">
                <ShieldCheck size={16} className="text-emerald-500" />
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Güvenli Oturum</span>
             </div>
             <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Mürekkep v2.1</p>
          </div>
        </div>

        <div className="mt-12 text-center">
           <p className="text-sm text-gray-400 font-medium">Hala bir hesabınız yok mu?</p>
           <button className="mt-2 text-[11px] font-black text-brand-dark uppercase tracking-[0.2em] flex items-center gap-2 mx-auto hover:text-brand-lightBlue transition-colors group">
              Yöneticinize Başvurun <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
           </button>
        </div>
      </div>
    </div>
  );
}
