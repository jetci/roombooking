import React, { useState } from 'react';
import { useAppContext } from '../../components/AppContext';
import { type Announcement } from '../../types';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';

const initialAnnouncementState: Omit<Announcement, 'id' | 'date'> = { 
    title: '', 
    content: '',
    imageUrl: '',
};

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange }) => {
    const handleExecCommand = (command: string) => {
        document.execCommand(command, false);
        const editor = document.getElementById('rich-text-editor');
        if (editor) {
            onChange(editor.innerHTML);
        }
    };
    
    const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
        onChange(e.currentTarget.innerHTML);
    };

    const buttonClass = "px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 font-serif";

    return (
        <div>
            <div className="flex items-center space-x-2 border-t border-x dark:border-gray-600 rounded-t-md p-2 bg-gray-50 dark:bg-gray-900">
                <button type="button" onClick={() => handleExecCommand('bold')} className={`${buttonClass} font-bold`}>B</button>
                <button type="button" onClick={() => handleExecCommand('italic')} className={`${buttonClass} italic`}>I</button>
                <button type="button" onClick={() => handleExecCommand('insertUnorderedList')} className={buttonClass}>• List</button>
            </div>
            <div
                id="rich-text-editor"
                contentEditable
                onInput={handleInput}
                dangerouslySetInnerHTML={{ __html: value }}
                className="w-full p-2 border dark:border-gray-600 rounded-b-md min-h-[150px] dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
        </div>
    );
};


interface AnnouncementModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (announcement: Announcement) => void;
    announcementToEdit: Announcement | null;
}

const AnnouncementModal: React.FC<AnnouncementModalProps> = ({ isOpen, onClose, onSave, announcementToEdit }) => {
    const { t } = useAppContext();
    const [announcement, setAnnouncement] = useState(announcementToEdit || initialAnnouncementState);

    React.useEffect(() => {
        setAnnouncement(announcementToEdit || initialAnnouncementState);
    }, [announcementToEdit, isOpen]);

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setAnnouncement(prev => ({ ...prev, [name]: value }));
    };

    const handleContentChange = (content: string) => {
        setAnnouncement(prev => ({ ...prev, content }));
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAnnouncement(prev => ({ ...prev, imageUrl: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        setAnnouncement(prev => ({...prev, imageUrl: undefined }));
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalAnnouncement: Announcement = {
            ...announcement,
            id: announcementToEdit?.id || uuidv4(),
            date: announcementToEdit?.date || dayjs().toISOString(),
        };
        onSave(finalAnnouncement);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-8 w-full max-w-2xl m-4 max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-4">{announcementToEdit ? t.admin.editAnnouncementModal : t.admin.addNewAnnouncementModal}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium">{t.admin.announcementTitle}</label>
                        <input name="title" type="text" value={announcement.title} onChange={handleFormChange} required className="mt-1 w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">{t.admin.announcementContent}</label>
                        <RichTextEditor value={announcement.content} onChange={handleContentChange} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">{t.admin.attachImage}</label>
                        {announcement.imageUrl && (
                            <div className="mt-2 relative group w-fit">
                                <img src={announcement.imageUrl} alt="Preview" className="max-h-40 rounded-md border dark:border-gray-600" />
                                <button type="button" onClick={handleRemoveImage} className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5 w-6 h-6 flex items-center justify-center text-lg leading-none opacity-0 group-hover:opacity-100 transition-opacity">
                                    &times;
                                </button>
                            </div>
                        )}
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="mt-2 block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-primary-900/40 dark:file:text-primary-300 dark:hover:file:bg-primary-900/60" />
                    </div>
                    <div className="flex justify-end space-x-3 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">{t.general.cancel}</button>
                        <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700">{t.general.save}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const ManageAnnouncementsPage: React.FC = () => {
    const { state, dispatch, t } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [announcementToEdit, setAnnouncementToEdit] = useState<Announcement | null>(null);

    const sortedAnnouncements = [...state.announcements].sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf());

    const handleOpenModal = (announcement: Announcement | null = null) => {
        setAnnouncementToEdit(announcement);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setAnnouncementToEdit(null);
        setIsModalOpen(false);
    };

    const handleSaveAnnouncement = (announcement: Announcement) => {
        if (announcementToEdit) {
            dispatch({ type: 'UPDATE_ANNOUNCEMENT', payload: announcement });
        } else {
            dispatch({ type: 'ADD_ANNOUNCEMENT', payload: announcement });
        }
    };

    const handleDeleteAnnouncement = (announcementId: string) => {
        if (window.confirm(t.admin.alert.confirmDeleteAnnouncement)) {
            dispatch({ type: 'DELETE_ANNOUNCEMENT', payload: announcementId });
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t.announcementsPage.manageTitle}</h1>
                <button onClick={() => handleOpenModal()} className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700">{t.admin.addNewAnnouncementModal}</button>
            </div>

            {/* Desktop Table View */}
            <div className="overflow-x-auto hidden md:block">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">{t.admin.announcementTitle}</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">{t.bookRoomPage.date}</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">{t.general.actions}</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {sortedAnnouncements.map(announcement => (
                            <tr key={announcement.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{announcement.title}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{dayjs(announcement.date).format('D MMMM BBBB')}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                    <button onClick={() => handleOpenModal(announcement)} className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300">{t.general.edit}</button>
                                    <button onClick={() => handleDeleteAnnouncement(announcement.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300">{t.general.delete}</button>
                                </td>
                            </tr>
                        ))}
                         {sortedAnnouncements.length === 0 && (
                            <tr>
                                <td colSpan={3} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">{t.announcementsPage.noAnnouncements}</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
                {sortedAnnouncements.length > 0 ? sortedAnnouncements.map(announcement => (
                     <div key={announcement.id} className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg border dark:border-gray-700 space-y-3">
                        <div>
                            <h3 className="text-md font-bold text-gray-900 dark:text-white">{announcement.title}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{dayjs(announcement.date).format('D MMMM BBBB')}</p>
                        </div>
                        <div className="flex justify-end items-center space-x-4 border-t dark:border-gray-700 pt-3 mt-3">
                            <button onClick={() => handleOpenModal(announcement)} className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300 font-semibold text-sm">{t.general.edit}</button>
                            <button onClick={() => handleDeleteAnnouncement(announcement.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 font-semibold text-sm">{t.general.delete}</button>
                        </div>
                     </div>
                )) : (
                    <p className="py-12 text-center text-gray-500 dark:text-gray-400">{t.announcementsPage.noAnnouncements}</p>
                 )}
            </div>

            <AnnouncementModal 
                isOpen={isModalOpen} 
                onClose={handleCloseModal} 
                onSave={handleSaveAnnouncement} 
                announcementToEdit={announcementToEdit} 
            />
        </div>
    );
};

export default ManageAnnouncementsPage;
