import React, { useState } from 'react';
import { useAppContext } from '../../components/AppContext';
import { type Room, RoomStatus } from '../../types';
import { v4 as uuidv4 } from 'uuid';

const initialRoomState: Room = { 
    id: '', 
    name: '', 
    capacity: 1, 
    amenities: [], 
    imageUrls: [],
    status: RoomStatus.AVAILABLE,
};

interface RoomModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (room: Room) => void;
    roomToEdit: Room | null;
}

const RoomModal: React.FC<RoomModalProps> = ({ isOpen, onClose, onSave, roomToEdit }) => {
    const { state, t } = useAppContext();
    const [room, setRoom] = useState<Room>(roomToEdit || initialRoomState);
    const [error, setError] = useState('');

    const standardAmenities = ['Projector', 'Video Conferencing', 'Coffee Machine', 'Desk', 'Outlet', 'Whiteboard', 'TV'];
    const equipmentAmenities = state.equipments.map(e => e.name);
    const allAvailableAmenities = [...new Set([...standardAmenities, ...equipmentAmenities])].sort();
    
    React.useEffect(() => {
        setRoom(roomToEdit || initialRoomState);
        setError('');
    }, [roomToEdit, isOpen]);

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setRoom(prev => ({ ...prev, [name]: name === 'capacity' ? parseInt(value, 10) : value }));
    };
    
    const handleAmenityCheckboxChange = (amenity: string, isChecked: boolean) => {
        setRoom(prev => {
            const currentAmenities = prev.amenities;
            if (isChecked) {
                return { ...prev, amenities: [...new Set([...currentAmenities, amenity])] };
            } else {
                return { ...prev, amenities: currentAmenities.filter(a => a !== amenity) };
            }
        });
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        if (room.imageUrls.length + files.length > 4) {
            setError(t.admin.alert.max4Images);
            return;
        }
        setError('');

        Array.from(files).forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setRoom(prev => ({
                    ...prev,
                    imageUrls: [...prev.imageUrls, reader.result as string]
                }));
            };
            reader.readAsDataURL(file);
        });
    };

    const handleRemoveImage = (indexToRemove: number) => {
        setRoom(prev => ({
            ...prev,
            imageUrls: prev.imageUrls.filter((_, index) => index !== indexToRemove)
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (room.imageUrls.length === 0) {
            setError(t.admin.alert.atLeast1Image);
            return;
        }
        onSave({ ...room, id: room.id || uuidv4() });
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-start sm:items-center pt-8 sm:pt-0 z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-2xl m-4 max-h-[90vh] flex flex-col shadow-2xl">
                <div className="p-8 pb-0">
                    <h2 className="text-2xl font-bold mb-6">{roomToEdit ? t.admin.editRoomModal : t.admin.addNewRoomModal}</h2>
                </div>
                {error && <div className="p-3 mx-8 mb-4 bg-red-100 text-red-800 rounded-lg">{error}</div>}
                <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto px-8 space-y-6">
                    <div>
                        <label className="block text-sm font-medium mb-1">{t.admin.roomName}</label>
                        <input name="name" type="text" value={room.name} onChange={handleFormChange} required className="mt-1 w-full p-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">{t.admin.capacity}</label>
                            <input name="capacity" type="number" value={room.capacity} min="1" onChange={handleFormChange} required className="mt-1 w-full p-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">{t.myBookings.table.status}</label>
                            <select name="status" value={room.status} onChange={handleFormChange} required className="mt-1 w-full p-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 capitalize">
                                {Object.values(RoomStatus).map(s => <option key={s} value={s} className="capitalize">{t.roomStatus[s]}</option>)}
                            </select>
                        </div>
                    </div>
                     <div>
                        <label className="block text-sm font-medium">{t.admin.amenities}</label>
                         <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-4 border dark:border-gray-600 p-4 rounded-lg max-h-48 overflow-y-auto bg-gray-50 dark:bg-gray-700/50">
                            {allAvailableAmenities.map(amenity => (
                                <div key={amenity} className="flex items-center">
                                    <input
                                        id={`amenity-${amenity.replace(/\s+/g, '-')}`}
                                        type="checkbox"
                                        checked={room.amenities.includes(amenity)}
                                        onChange={(e) => handleAmenityCheckboxChange(amenity, e.target.checked)}
                                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                    />
                                    <label htmlFor={`amenity-${amenity.replace(/\s+/g, '-')}`} className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                                        {amenity}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2">{t.admin.images}</label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {room.imageUrls.map((url, index) => (
                                <div key={index} className="relative group aspect-w-1 aspect-h-1">
                                    <img src={url} alt={`Preview ${index + 1}`} className="w-full h-full object-cover rounded-lg" />
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveImage(index)}
                                        className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5 w-6 h-6 flex items-center justify-center text-lg leading-none opacity-0 group-hover:opacity-100 transition-opacity"
                                        aria-label="Remove image"
                                    >
                                        &times;
                                    </button>
                                </div>
                            ))}
                        </div>
                        {room.imageUrls.length < 4 && (
                            <div className="mt-4">
                                <label htmlFor="image-upload" className="sr-only">{t.admin.uploadImages}</label>
                                <input
                                    id="image-upload"
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    className="block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-primary-900/40 dark:file:text-primary-300 dark:hover:file:bg-primary-900/60"
                                />
                            </div>
                        )}
                    </div>
                </form>
                <div className="flex justify-end space-x-3 p-8 pt-6">
                    <button type="button" onClick={onClose} className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 transition-colors">{t.general.cancel}</button>
                    <button type="submit" form="room-form-proxy" onClick={handleSubmit} className="px-5 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors">{t.general.save}</button>
                </div>
            </div>
        </div>
    );
};

const ManageRoomsPage: React.FC = () => {
    const { state, dispatch, t } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [roomToEdit, setRoomToEdit] = useState<Room | null>(null);

    const roomStatusStyles: { [key in RoomStatus]: string } = {
        [RoomStatus.AVAILABLE]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border border-green-200 dark:border-green-700',
        [RoomStatus.UNAVAILABLE]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-600',
        [RoomStatus.MAINTENANCE]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 border border-yellow-200 dark:border-yellow-700',
    };

    const handleOpenModal = (room: Room | null = null) => {
        setRoomToEdit(room);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setRoomToEdit(null);
        setIsModalOpen(false);
    };

    const handleSaveRoom = (room: Room) => {
        if (roomToEdit) {
            dispatch({ type: 'UPDATE_ROOM', payload: room });
        } else {
            dispatch({ type: 'ADD_ROOM', payload: room });
        }
        dispatch({ type: 'ADD_NOTIFICATION', payload: { message: t.notifications.roomSaved, type: 'success' } });
    };

    const handleDeleteRoom = (roomId: string) => {
        if (window.confirm(t.admin.alert.confirmDeleteRoom)) {
            dispatch({ type: 'DELETE_ROOM', payload: roomId });
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t.admin.manageRooms}</h1>
                <button onClick={() => handleOpenModal()} className="px-4 py-2.5 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors">{t.admin.addNewRoomModal}</button>
            </div>

            {/* Desktop Table View */}
            <div className="overflow-x-auto hidden md:block">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.admin.table.name}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.roomsPage.capacity}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.myBookings.table.status}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.roomsPage.amenities}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.general.actions}</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {state.rooms.map(room => (
                            <tr key={room.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{room.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{room.capacity}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm capitalize">
                                    <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${roomStatusStyles[room.status]}`}>
                                        {t.roomStatus[room.status]}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-300 truncate max-w-xs">{room.amenities.join(', ')}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-4">
                                    <button onClick={() => handleOpenModal(room)} className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300 font-semibold">{t.general.edit}</button>
                                    <button onClick={() => handleDeleteRoom(room.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 font-semibold">{t.general.delete}</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
                {state.rooms.map(room => (
                     <div key={room.id} className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg border dark:border-gray-700 space-y-3">
                        <div className="flex justify-between items-start">
                            <h3 className="text-md font-bold text-gray-900 dark:text-white">{room.name}</h3>
                             <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${roomStatusStyles[room.status]}`}>
                                {t.roomStatus[room.status]}
                            </span>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t.roomsPage.capacity}: {room.capacity}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300 truncate">{t.roomsPage.amenities}: {room.amenities.join(', ')}</p>
                        <div className="flex justify-end items-center space-x-4 border-t dark:border-gray-700 pt-3 mt-3">
                            <button onClick={() => handleOpenModal(room)} className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300 font-semibold text-sm">{t.general.edit}</button>
                            <button onClick={() => handleDeleteRoom(room.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 font-semibold text-sm">{t.general.delete}</button>
                        </div>
                     </div>
                ))}
            </div>


            <RoomModal isOpen={isModalOpen} onClose={handleCloseModal} onSave={handleSaveRoom} roomToEdit={roomToEdit} />
        </div>
    );
};

export default ManageRoomsPage;