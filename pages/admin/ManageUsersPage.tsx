import React from 'react';
import { useAppContext } from '../../components/AppContext';
import { ROLES } from '../../constants';
import { Role } from '../../types';

const ManageUsersPage: React.FC = () => {
    const { state, dispatch, t } = useAppContext();

    const handleRoleChange = (userId: string, role: Role) => {
        if (state.user?.id === userId) {
            dispatch({ type: 'ADD_NOTIFICATION', payload: { message: t.notifications.cannotChangeOwnRole, type: 'error' } });
            return;
        }
        dispatch({ type: 'UPDATE_USER_ROLE', payload: { userId, role } });
    };
    
    // Filter out developers so they are not displayed in the UI
    const usersToDisplay = state.users.filter(user => user.role !== Role.DEVELOPER);

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">{t.admin.manageUsers}</h1>
            
            {/* Desktop Table View */}
            <div className="overflow-x-auto hidden md:block">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.admin.table.name}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.admin.table.organization}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.admin.table.email}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.admin.table.role}</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {usersToDisplay.map(user => (
                            <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{`${user.firstName} ${user.lastName}`}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{user.organization}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{user.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <select 
                                        value={user.role} 
                                        onChange={e => handleRoleChange(user.id, e.target.value as Role)} 
                                        disabled={state.user?.id === user.id}
                                        className="p-2 rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-white focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50 capitalize"
                                    >
                                        {ROLES.filter(r => r !== Role.DEVELOPER).map(role => <option key={role} value={role} className="capitalize">{role}</option>)}
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
                {usersToDisplay.map(user => (
                    <div key={user.id} className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg border dark:border-gray-700 space-y-3">
                         <div>
                            <h3 className="text-md font-bold text-gray-900 dark:text-white">{`${user.firstName} ${user.lastName}`}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{user.organization}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
                        </div>
                        <div>
                            <label htmlFor={`role-${user.id}`} className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">{t.admin.table.role}</label>
                            <select 
                                id={`role-${user.id}`}
                                value={user.role} 
                                onChange={e => handleRoleChange(user.id, e.target.value as Role)} 
                                disabled={state.user?.id === user.id}
                                className="w-full p-2 rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-white focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50 capitalize"
                            >
                                {ROLES.filter(r => r !== Role.DEVELOPER).map(role => <option key={role} value={role} className="capitalize">{role}</option>)}
                            </select>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ManageUsersPage;