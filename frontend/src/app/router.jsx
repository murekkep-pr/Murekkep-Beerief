import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '@/shared/layouts/MainLayout';
import AuthLayout from '@/shared/layouts/AuthLayout';
import LoginPage from '@/features/auth/pages/LoginPage';
import ForgotPasswordPage from '@/features/auth/pages/ForgotPasswordPage';
import ResetPasswordPage from '@/features/auth/pages/ResetPasswordPage';
import DashboardPage from '@/features/dashboard/pages/DashboardPage';
import BriefListPage from '@/features/briefs/pages/BriefListPage';
import BriefCreatePage from '@/features/briefs/pages/BriefCreatePage';
import BriefDetailPage from '@/features/briefs/pages/BriefDetailPage';
import TasksPage from '@/features/tasks/pages/TasksPage';
import ClientsPage from '@/features/clients/pages/ClientsPage';
import ClientDetailPage from '@/features/clients/pages/ClientDetailPage';
import UsersPage from '@/features/users/pages/UsersPage';
import ReportsPage from '@/features/reports/pages/ReportsPage';
import SettingsPage from '@/features/settings/pages/SettingsPage';
import ServiceItemsPage from '@/features/briefs/pages/ServiceItemsPage';

// Mock Protected Route - (Daha sonra Redux'tan auth kontrolü yapılacak)
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('accessToken');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: '/briefs',
        element: <BriefListPage />,
      },
      {
        path: '/briefs/new',
        element: <BriefCreatePage />,
      },
      {
        path: '/briefs/:id',
        element: <BriefDetailPage />,
      },
      {
        path: '/tasks',
        element: <TasksPage />,
      },
      {
        path: '/clients',
        element: <ClientsPage />,
      },
      {
        path: '/clients/:id',
        element: <ClientDetailPage />,
      },
      {
        path: '/service-items',
        element: <ServiceItemsPage />,
      },
      {
        path: '/users',
        element: <UsersPage />,
      },
      {
        path: '/reports',
        element: <ReportsPage />,
      },
      {
        path: '/settings',
        element: <SettingsPage />,
      },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/forgot-password',
        element: <ForgotPasswordPage />,
      },
      {
        path: '/reset-password',
        element: <ResetPasswordPage />,
      },
    ],
  },
  {
    path: '*',
    element: <div>404 Sayfa Bulunamadı</div>,
  },
]);
