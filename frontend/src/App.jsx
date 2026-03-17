import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { Loader2 } from 'lucide-react';
import { router } from './app/router';
import { fetchCurrentUser } from './features/auth/authSlice';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  const dispatch = useDispatch();
  const { user, isAuthenticated, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch]);

  useEffect(() => {
    // OneSignal Başlatma
    window.OneSignal = window.OneSignal || [];
    window.OneSignal.push(() => {
      window.OneSignal.init({
        appId: "YOUR_ONESIGNAL_APP_ID", // TODO: Kullanıcıdan alınacak
        allowLocalhostAsSecureOrigin: true,
      });
    });
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      window.OneSignal.push(() => {
        window.OneSignal.login(user.id.toString());
      });
    } else {
      window.OneSignal.push(() => {
        window.OneSignal.logout();
      });
    }
  }, [isAuthenticated, user]);

  if (loading && !user) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-gray-50">
        <Loader2 className="animate-spin text-brand-lightBlue mb-4" size={48} />
        <p className="text-gray-500 font-medium animate-pulse text-sm">Oturum kontrol ediliyor...</p>
      </div>
    );
  }

  return (
    <>
      <RouterProvider router={router} />
      <ToastContainer 
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </>
  );
}

export default App;
