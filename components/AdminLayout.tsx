import React from 'react';
import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { useAppContext } from './AppContext';
import { Role } from '../types';
import Footer from './Footer';
import Header from './Header';

const SidebarLink: React.FC<{ to: string; icon: JSX.Element; label: string; roles: Role[] }> = ({ to, icon, label, roles }) => {
    const { state } = useAppContext();
    if (!state.user || !roles.includes(state.user.role)) {
        return null;
    }
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                `flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 ${
                    isActive
                        ? 'bg-primary-600 text-white shadow-sm'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700/50 dark:hover:text-white'
                }`
            }
        >
            {React.cloneElement(icon, { className: 'h-5 w-5' })}
            <span className="ml-3">{label}</span>
        </NavLink>
    );
};

const AdminLayout: React.FC = () => {
    const { state, t } = useAppContext();

    if (!state.user || ![Role.ADMIN, Role.DEVELOPER, Role.STAFF, Role.EXECUTIVE].includes(state.user.role)) {
        return <Navigate to="/dashboard" />;
    }

    const navLinks = [
        { to: '/admin/dashboard', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" /></svg>, label: t.admin.dashboard, roles: [Role.ADMIN, Role.STAFF, Role.EXECUTIVE, Role.DEVELOPER] },
        { to: '/admin/bookings', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>, label: t.admin.manageBookings, roles: [Role.ADMIN, Role.STAFF, Role.DEVELOPER] },
        { to: '/admin/users', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" /></svg>, label: t.admin.manageUsers, roles: [Role.ADMIN, Role.DEVELOPER] },
        { to: '/admin/rooms', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 11a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1v-1z" /></svg>, label: t.admin.manageRooms, roles: [Role.ADMIN, Role.DEVELOPER] },
        { to: '/admin/equipments', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd" /></svg>, label: t.admin.manageEquipment, roles: [Role.ADMIN, Role.DEVELOPER] },
        { to: '/admin/announcements', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 3a1 1 0 00-1.447-.894L8.763 6H5a1 1 0 000 2h.53l-1.06 6.36a1 1 0 00.94 1.253h6.114a1 1 0 00.94-1.253L11.47 8h.53a1 1 0 000-2h-3.763l8.684-4.106A1 1 0 0018 3z" clipRule="evenodd" /></svg>, label: t.admin.manageAnnouncements, roles: [Role.ADMIN, Role.DEVELOPER, Role.STAFF] },
        { to: '/admin/reports', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" /><path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" /></svg>, label: t.admin.reports, roles: [Role.ADMIN, Role.EXECUTIVE, Role.DEVELOPER] },
        { to: '/admin/email-preview', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>, label: t.admin.emailTemplates, roles: [Role.ADMIN, Role.DEVELOPER] },
        { to: '/admin/settings', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.532 1.532 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.532 1.532 0 01-.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" /></svg>, label: t.admin.settings, roles: [Role.ADMIN, Role.DEVELOPER] },
    ];
    
    return (
        <div className="flex flex-col min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
            <Header />
            <div className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row gap-8 py-8">
                    <aside className="w-full md:w-64 flex-shrink-0">
                        <div className="sticky top-24 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 px-2">{t.admin.menu}</h2>
                            <nav className="space-y-1">
                               {navLinks.map(link => <SidebarLink key={link.to} {...link} />)}
                            </nav>
                        </div>
                    </aside>
                    <main className="flex-1">
                        <Outlet />
                    </main>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default AdminLayout;