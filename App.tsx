
import React from 'react';
import { useAuth } from './hooks/useAuth';
import LoginPage from './views/LoginPage';
import StudentDashboard from './views/StudentDashboard';
import AdminDashboard from './views/AdminDashboard';
import { UserRole } from './types';

const App: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return <LoginPage />;
  }

  if (user.role === UserRole.STUDENT) {
    return <StudentDashboard />;
  }

  if (user.role === UserRole.ADMIN) {
    return <AdminDashboard />;
  }

  return <LoginPage />;
};

export default App;
