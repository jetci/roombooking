import React from 'react';
import { Routes, Route, Outlet, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import RoomsPage from './pages/RoomsPage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import UserDashboardPage from './pages/UserDashboardPage';
import Login from './components/Login';
import Register from './components/Register';
import { useAppContext } from './components/AppContext';
import VerifyEmailPage from './pages/VerifyEmailPage';
import BookRoomPage from './pages/BookRoomPage';
import MyBookingsPage from './pages/MyBookingsPage';
import ProfilePage from './pages/ProfilePage';
import AppInitializer from './components/AppInitializer';

// Admin Pages
import AdminLayout from './components/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import ManageBookingsPage from './pages/admin/ManageBookingsPage';
import ManageUsersPage from './pages/admin/ManageUsersPage';
import ManageRoomsPage from './pages/admin/ManageRoomsPage';
import ManageEquipmentsPage from './pages/admin/ManageEquipmentsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import ManageAnnouncementsPage from './pages/admin/ManageAnnouncementsPage';
import ReportsPage from './pages/admin/ReportsPage';
import EmailPreviewPage from './pages/admin/EmailPreviewPage';
import { type Notification } from './types';


const NotificationToast: React.FC<{ notification: Notification }> = ({ notification }) => {
    const { dispatch } = useAppContext();
    
    const typeStyles = {
        success: {
            bg: 'bg-green-100 dark:bg-green-900',
            border: 'border-green-400 dark:border-green-600',
            text: 'text-green-800 dark:text-green-200',
            icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
        },
        error: {
            bg: 'bg-red-100 dark:bg-red-900',
            border: 'border-red-400 dark:border-red-600',
            text: 'text-red-800 dark:text-red-200',
            icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
        },
        info: {
            bg: 'bg-blue-100 dark:bg-blue-900',
            border: 'border-blue-400 dark:border-blue-600',
            text: 'text-blue-800 dark:text-blue-200',
            icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
        },
    };

    const styles = typeStyles[notification.type];

    return (
        <div className={`flex items-start p-4 rounded-lg shadow-lg border-l-4 ${styles.bg} ${styles.border} animate-fade-in-right`}>
            <div className={`flex-shrink-0 ${styles.text}`}>{styles.icon}</div>
            <div className="ml-3 w-0 flex-1 pt-0.5">
                <p className={`text-sm font-medium ${styles.text}`}>{notification.message}</p>
            </div>
            <div className="ml-4 flex-shrink-0 flex">
                <button
                    onClick={() => dispatch({ type: 'REMOVE_NOTIFICATION', payload: notification.id })}
                    className={`inline-flex rounded-md p-1.5 ${styles.text} hover:bg-opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2`}
                >
                    <span className="sr-only">Close</span>
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                </button>
            </div>
        </div>
    );
};


const NotificationContainer: React.FC = () => {
    const { state } = useAppContext();
    if (state.notifications.length === 0) return null;

    return (
        <div className="fixed top-5 right-5 z-[100] space-y-3 w-full max-w-sm">
            {state.notifications.map(n => <NotificationToast key={n.id} notification={n} />)}
        </div>
    );
};


const AppLayout: React.FC = () => (
  <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
    <Header />
    <NotificationContainer />
    <div className="flex-grow">
      <Outlet />
    </div>
    <Footer />
  </div>
);

const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
    const { state } = useAppContext();
    return state.isAuthenticated && state.currentUser ? children : <Navigate to="/login" />;
};

const App: React.FC = () => {
    return (
        <AppInitializer>
            <Routes>
                {/* Main application layout for public and user-facing pages */}
                <Route element={<AppLayout />}>
                    {/* Public Routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/verify/:userId" element={<VerifyEmailPage />} />
                    <Route path="/" element={<HomePage />} />
                    <Route path="/rooms" element={<RoomsPage />} />
                    <Route path="/announcements" element={<AnnouncementsPage />} />
                    
                    {/* User Protected Routes */}
                    <Route path="/dashboard" element={<ProtectedRoute><UserDashboardPage /></ProtectedRoute>} />
                    <Route path="/book" element={<ProtectedRoute><BookRoomPage /></ProtectedRoute>} />
                    <Route path="/my-bookings" element={<ProtectedRoute><MyBookingsPage /></ProtectedRoute>} />
                    <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                </Route>

                {/* Admin Section Layout */}
                <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
                    <Route path="dashboard" element={<AdminDashboardPage />} />
                    <Route path="bookings" element={<ManageBookingsPage />} />
                    <Route path="users" element={<ManageUsersPage />} />
                    <Route path="rooms" element={<ManageRoomsPage />} />
                    <Route path="equipments" element={<ManageEquipmentsPage />} />
                    <Route path="announcements" element={<ManageAnnouncementsPage />} />
                    <Route path="reports" element={<ReportsPage />} />
                    <Route path="email-preview" element={<EmailPreviewPage />} />
                    <Route path="settings" element={<AdminSettingsPage />} />
                </Route>
                
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </AppInitializer>
    );
};

export default App;