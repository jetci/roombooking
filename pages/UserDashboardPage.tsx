import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../components/AppContext';
import { Role } from '../types';
import UserDashboard from './UserDashboard';

const UserDashboardPage: React.FC = () => {
  const { state, t } = useAppContext();
  const navigate = useNavigate();

  useEffect(() => {
    if (!state.isAuthenticated) {
      navigate('/login');
      return;
    }
    
    if (state.user) {
        const isAdmin = state.user.role === Role.ADMIN || state.user.role === Role.DEVELOPER;
        const isStaff = state.user.role === Role.STAFF;
        const isExecutive = state.user.role === Role.EXECUTIVE;

        if (isAdmin || isStaff || isExecutive) {
            navigate('/admin/dashboard', { replace: true });
        }
    }

  }, [state.isAuthenticated, state.user, navigate]);

  if (!state.user || state.user.role !== Role.USER) {
    // Render a loading state or null while redirecting
    return (
        <div className="flex justify-center items-center h-screen">
            <p>{t.general.loading}</p>
        </div>
    );
  }

  // Only render UserDashboard if the user is definitely a 'user'
  return (
    <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <UserDashboard />
    </main>
  );
};

export default UserDashboardPage;