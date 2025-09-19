import React, { useState } from 'react';
import { useAppContext } from '../../components/AppContext';
import { type Equipment } from '../../types';
import { v4 as uuidv4 } from 'uuid';

const ManageEquipmentsPage: React.FC = () => {
    const { state, dispatch, t } = useAppContext();
    const [newItemName, setNewItemName] = useState('');
    const [newItemQuantity, setNewItemQuantity] = useState(1);
    const [editingItem, setEditingItem] = useState<Equipment | null>(null);

    const handleAddItem = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newItemName.trim() || newItemQuantity < 1) return;

        const newEquipment: Equipment = {
            id: uuidv4(),
            name: newItemName.trim(),
            quantity: newItemQuantity,
        };
        dispatch({ type: 'ADD_EQUIPMENT', payload: newEquipment });
        setNewItemName('');
        setNewItemQuantity(1);
    };
    
    const handleUpdateItem = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingItem || !editingItem.name.trim() || editingItem.quantity < 1) return;
        
        dispatch({ type: 'UPDATE_EQUIPMENT', payload: editingItem });
        setEditingItem(null);
    };

    const handleDeleteItem = (itemId: string) => {
        if (window.confirm(t.admin.alert.confirmDeleteEquipment)) {
            dispatch({ type: 'DELETE_EQUIPMENT', payload: itemId });
        }
    };
    
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 space-y-8">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t.admin.manageEquipment}</h1>

            <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border dark:border-gray-700">
                <form onSubmit={editingItem ? handleUpdateItem : handleAddItem} className="space-y-4 md:space-y-0 md:flex md:items-end md:space-x-4">
                    <div className="flex-grow">
                         <label htmlFor="item-name" className="block text-sm font-medium mb-1">{editingItem ? t.admin.updateItemPlaceholder : t.admin.newItemPlaceholder}</label>
                         <input
                            id="item-name"
                            type="text"
                            value={editingItem ? editingItem.name : newItemName}
                            onChange={e => editingItem ? setEditingItem({...editingItem, name: e.target.value}) : setNewItemName(e.target.value)}
                            required
                            className="w-full h-full p-2.5 rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        />
                    </div>
                     <div className="flex-shrink-0 w-full md:w-32">
                         <label htmlFor="item-quantity" className="block text-sm font-medium mb-1">{t.admin.quantity}</label>
                         <input
                            id="item-quantity"
                            type="number"
                            min="1"
                            value={editingItem ? editingItem.quantity : newItemQuantity}
                            onChange={e => editingItem ? setEditingItem({...editingItem, quantity: parseInt(e.target.value, 10) || 1 }) : setNewItemQuantity(parseInt(e.target.value, 10) || 1)}
                            required
                            className="w-full h-full p-2.5 rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        />
                    </div>
                    <div className="flex space-x-2 flex-shrink-0">
                        <button type="submit" className="w-full md:w-auto px-5 py-2.5 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 h-full">{editingItem ? t.admin.updateItem : t.admin.addItem}</button>
                        {editingItem && <button type="button" onClick={() => setEditingItem(null)} className="w-full md:w-auto px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 h-full dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">{t.general.cancel}</button>}
                    </div>
                </form>
            </div>

            <div className="space-y-4">
                {state.equipments.map(item => (
                    <div key={item.id} className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg border dark:border-gray-700 md:flex md:justify-between md:items-center">
                        <div className="mb-3 md:mb-0">
                            <p className="font-semibold text-gray-800 dark:text-white">{item.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">({t.admin.quantity}: {item.quantity})</p>
                        </div>
                        <div className="flex justify-end items-center space-x-4 border-t dark:border-gray-700 pt-3 mt-3 md:border-0 md:pt-0 md:mt-0">
                            <button onClick={() => setEditingItem(item)} className="px-3 py-1.5 text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300 font-semibold text-sm">{t.general.edit}</button>
                            <button onClick={() => handleDeleteItem(item.id)} className="px-3 py-1.5 text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 font-semibold text-sm">{t.general.delete}</button>
                        </div>
                    </div>
                ))}
                 {state.equipments.length === 0 && (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">{t.admin.noEquipments}</p>
                 )}
            </div>
        </div>
    );
};

export default ManageEquipmentsPage;