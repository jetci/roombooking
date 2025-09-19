import React, { useState, useEffect } from 'react';
import { useAppContext } from '../components/AppContext';

const ProfilePage: React.FC = () => {
    const { state, dispatch, t } = useAppContext();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        organization: '',
        phone: '',
    });

    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');
    
    useEffect(() => {
        if (state.user) {
            setFormData({
                firstName: state.user.firstName,
                lastName: state.user.lastName,
                organization: state.user.organization,
                phone: state.user.phone,
            });
        }
    }, [state.user, isEditing]);

    if (!state.user) return null;

    const handlePasswordChange = (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError('');

        if (state.user.password !== oldPassword) {
            setPasswordError(t.profile.error.oldPasswordIncorrect);
            return;
        }
        if (newPassword.length < 8) {
            setPasswordError(t.profile.error.newPasswordLength);
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError(t.profile.error.newPasswordsMismatch);
            return;
        }

        dispatch({ type: 'UPDATE_PASSWORD', payload: { userId: state.user.id, newPassword }});
        dispatch({ type: 'ADD_NOTIFICATION', payload: { message: t.notifications.passwordUpdated, type: 'success' } });
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
    };
    
    const handleProfileFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSaveChanges = (e: React.FormEvent) => {
        e.preventDefault();
        dispatch({
            type: 'UPDATE_USER_PROFILE',
            payload: { userId: state.user!.id, ...formData }
        });
        dispatch({ type: 'ADD_NOTIFICATION', payload: { message: t.notifications.profileUpdated, type: 'success' } });
        setIsEditing(false);
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        // formData will be reset by useEffect
    };

    return (
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-8 tracking-tight">{t.profile.title}</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold">{t.profile.accountInfo}</h2>
                            {!isEditing && (
                                <button onClick={() => setIsEditing(true)} className="text-sm font-semibold text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300">
                                    {t.profile.editProfile}
                                </button>
                            )}
                        </div>
                        
                        {isEditing ? (
                            <form onSubmit={handleSaveChanges} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-300">{t.auth.firstNamePlaceholder}</label>
                                        <input name="firstName" type="text" value={formData.firstName} onChange={handleProfileFormChange} required className="mt-1 w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                                    </div>
                                     <div>
                                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-300">{t.auth.lastNamePlaceholder}</label>
                                        <input name="lastName" type="text" value={formData.lastName} onChange={handleProfileFormChange} required className="mt-1 w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 dark:text-gray-300">{t.profile.organization}</label>
                                    <input name="organization" type="text" value={formData.organization} onChange={handleProfileFormChange} required className="mt-1 w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 dark:text-gray-300">{t.profile.phone}</label>
                                    <input name="phone" type="tel" value={formData.phone} onChange={handleProfileFormChange} required className="mt-1 w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                                </div>
                                <div className="space-y-3 text-gray-700 dark:text-gray-300 border-t dark:border-gray-600 pt-4 mt-4">
                                    <p><strong>{t.profile.email}:</strong> {state.user.email}</p>
                                    <p><strong>{t.profile.role}:</strong> <span className="capitalize bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200 px-2 py-1 text-xs font-medium rounded-full">{state.user.role}</span></p>
                                </div>
                                <div className="flex space-x-2 pt-2">
                                    <button type="submit" className="px-5 py-2.5 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors">{t.profile.saveChanges}</button>
                                    <button type="button" onClick={handleCancelEdit} className="px-5 py-2.5 bg-gray-100 text-gray-800 font-semibold rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600">{t.general.cancel}</button>
                                </div>
                            </form>
                        ) : (
                            <div className="space-y-3 text-gray-700 dark:text-gray-300">
                                <p><strong>{t.profile.name}:</strong> {state.user.firstName} {state.user.lastName}</p>
                                <p><strong>{t.profile.email}:</strong> {state.user.email}</p>
                                <p><strong>{t.profile.organization}:</strong> {state.user.organization}</p>
                                <p><strong>{t.profile.phone}:</strong> {state.user.phone}</p>
                                <p><strong>{t.profile.role}:</strong> <span className="capitalize bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200 px-2.5 py-1 text-xs font-semibold rounded-full">{state.user.role}</span></p>
                            </div>
                        )}
                    </div>
                </div>
                <div className="lg:col-span-2">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                        <h2 className="text-xl font-bold mb-6">{t.profile.changePassword}</h2>
                        <form onSubmit={handlePasswordChange} className="space-y-4">
                             {passwordError && <div className="p-3 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 border border-red-200 dark:border-red-700 rounded-lg">{passwordError}</div>}
                            <div>
                                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300">{t.profile.oldPassword}</label>
                                <input type="password" value={oldPassword} onChange={e => setOldPassword(e.target.value)} required className="mt-1 w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300">{t.profile.newPassword}</label>
                                <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required className="mt-1 w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300">{t.profile.confirmNewPassword}</label>
                                <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className="mt-1 w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                            </div>
                            <div>
                                <button type="submit" className="px-5 py-2.5 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors">{t.profile.updatePassword}</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default ProfilePage;