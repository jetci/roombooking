import React, { useState } from 'react';
import { useAppContext } from '../../components/AppContext';

const AdminSettingsPage: React.FC = () => {
    const { state, dispatch, t } = useAppContext();
    const [preview, setPreview] = useState<string | null>(state.orgLogo);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) { // 2MB limit
                setError(t.admin.alert.fileTooLarge);
                return;
            }
            if (!file.type.startsWith('image/')) {
                setError(t.admin.alert.invalidFileType);
                return;
            }
            
            setError(null);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        if (preview) {
            dispatch({ type: 'SET_LOGO', payload: preview });
            dispatch({ type: 'ADD_NOTIFICATION', payload: { message: t.notifications.logoUpdated, type: 'success' } });
        }
    };
    
    const handleRemove = () => {
        if (window.confirm(t.admin.alert.confirmRemoveLogo)) {
            dispatch({ type: 'SET_LOGO', payload: null });
            setPreview(null);
            dispatch({ type: 'ADD_NOTIFICATION', payload: { message: t.notifications.logoRemoved, type: 'info' } });
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg space-y-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t.admin.systemSettings}</h1>

            <div className="p-4 border dark:border-gray-700 rounded-lg space-y-4">
                 <h3 className="text-lg font-medium text-gray-900 dark:text-white">{t.admin.orgLogo}</h3>
                 {error && <div className="p-3 bg-red-100 text-red-700 rounded-md">{error}</div>}
                 <div className="flex items-center space-x-4">
                    <div className="w-24 h-24 bg-gray-200 dark:bg-gray-600 rounded-md flex items-center justify-center overflow-hidden">
                        {preview ? (
                            <img src={preview} alt="Logo Preview" className="max-w-full max-h-full object-contain" />
                        ) : (
                            <span className="text-xs text-center text-gray-500 dark:text-gray-400">{t.admin.noLogo}</span>
                        )}
                    </div>
                    <div className="flex-grow">
                         <label htmlFor="logo-upload" className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t.admin.uploadNewLogo}</label>
                         <input id="logo-upload" type="file" accept="image/*" onChange={handleFileChange} className="mt-1 block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-primary-900/40 dark:file:text-primary-300 dark:hover:file:bg-primary-900/60"/>
                    </div>
                 </div>
                 <div className="flex space-x-3">
                    <button onClick={handleSave} disabled={!preview || preview === state.orgLogo} className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed">{t.admin.saveLogo}</button>
                    {state.orgLogo && <button onClick={handleRemove} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">{t.admin.removeLogo}</button>}
                 </div>
            </div>
        </div>
    );
};

export default AdminSettingsPage;