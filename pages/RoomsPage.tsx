import React from 'react';
import { useAppContext } from '../components/AppContext';
import { RoomStatus } from '../types';

const CapacityIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1.5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
        <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
    </svg>
);

const AmenityIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-primary-500" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
    </svg>
);

const RoomsPage: React.FC = () => {
    const { state, t } = useAppContext();

    const roomStatusStyles: { [key in RoomStatus]: string } = {
        [RoomStatus.AVAILABLE]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border border-green-200 dark:border-green-700',
        [RoomStatus.UNAVAILABLE]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-600',
        [RoomStatus.MAINTENANCE]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 border border-yellow-200 dark:border-yellow-700',
    };

    return (
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white sm:text-5xl tracking-tight">{t.roomsPage.title}</h1>
                <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-500 dark:text-gray-400">
                    {t.roomsPage.subtitle}
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {state.rooms.map(room => (
                    <div key={room.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden border border-gray-200 dark:border-gray-700 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                        <div className="w-full h-56 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                            {room.imageUrls && room.imageUrls.length > 0 ? (
                                <img src={room.imageUrls[0]} alt={room.name} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-gray-500">{t.general.noImage}</span>
                            )}
                        </div>
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-2">
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{room.name}</h2>
                                <span className={`capitalize px-2.5 py-1 text-xs font-semibold rounded-full ${roomStatusStyles[room.status]}`}>
                                    {t.roomStatus[room.status]}
                                </span>
                            </div>
                            <div className="mt-4 flex items-center text-gray-600 dark:text-gray-400">
                                <CapacityIcon />
                                <span className="text-sm">{t.roomsPage.capacity}: {room.capacity}</span>
                            </div>
                            <div className="mt-6">
                                <h3 className="font-semibold text-gray-700 dark:text-gray-300">{t.roomsPage.amenities}:</h3>
                                <ul className="mt-3 space-y-2 text-gray-600 dark:text-gray-400">
                                    {room.amenities.map(amenity => (
                                        <li key={amenity} className="flex items-center text-sm">
                                           <AmenityIcon />
                                           <span>{amenity}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </main>
    );
};

export default RoomsPage;