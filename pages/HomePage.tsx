import React, { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../components/AppContext';
import { type Booking, BookingStatus, type Room, RoomStatus } from '../types';
import { v4 as uuidv4 } from 'uuid';
import dayjs, { type Dayjs } from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import AIAssistantModal from '../components/AIAssistantModal';
dayjs.extend(isBetween);

// --- Helper Components ---

interface CreateBookingModalProps {
    isOpen: boolean;
    onClose: () => void;
    room: Room;
    startTime: Dayjs;
    onBookingCreated: () => void;
}

const CreateBookingModal: React.FC<CreateBookingModalProps> = ({ isOpen, onClose, room, startTime, onBookingCreated }) => {
    const { state, dispatch, t } = useAppContext();
    const [title, setTitle] = useState('');
    const [duration, setDuration] = useState(60);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!state.user) {
            dispatch({ type: 'ADD_NOTIFICATION', payload: { message: t.notifications.loginToBook, type: 'error' } });
            return;
        }

        if (room.status !== RoomStatus.AVAILABLE) {
            dispatch({ type: 'ADD_NOTIFICATION', payload: { message: t.general.error.roomUnavailable, type: 'error' } });
            onClose();
            return;
        }

        const newBooking: Booking = {
            id: uuidv4(),
            userId: state.user.id,
            roomId: room.id,
            title,
            start: startTime.toISOString(),
            end: startTime.add(duration, 'minutes').toISOString(),
            status: state.user.role === 'admin' ? BookingStatus.APPROVED : BookingStatus.PENDING,
        };
        dispatch({ type: 'ADD_BOOKING', payload: newBooking });
        onBookingCreated();
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4 transition-opacity">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-8 w-full max-w-md m-4 shadow-2xl transform transition-all">
                <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">{t.bookingModal.bookRoom} {room.name}</h2>
                <p className="mb-6 text-gray-600 dark:text-gray-300">
                    {t.bookingModal.onDate} <span className="font-semibold text-primary-600 dark:text-primary-400">{startTime.format('dddd, D MMMM BBBB')}</span> {t.bookingModal.atTime} <span className="font-semibold text-primary-600 dark:text-primary-400">{startTime.format('HH:mm')}</span>
                </p>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t.bookingModal.meetingTitle}</label>
                        <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} required className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div className="mb-6">
                         <label htmlFor="duration" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t.bookingModal.duration}</label>
                         <select id="duration" value={duration} onChange={e => setDuration(parseInt(e.target.value))} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                            <option value={30}>{t.bookingModal.minutes30}</option>
                            <option value={60}>{t.bookingModal.hour1}</option>
                            <option value={90}>{t.bookingModal.hour1_5}</option>
                            <option value={120}>{t.bookingModal.hour2}</option>
                         </select>
                    </div>
                    <div className="flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 transition-colors">{t.general.cancel}</button>
                        <button type="submit" className="px-5 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors">{t.bookingModal.confirmBooking}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


interface RoomCalendarProps {
    date: Dayjs;
    rooms: Room[];
}

const RoomCalendar: React.FC<RoomCalendarProps> = ({ date, rooms }) => {
    const { state, dispatch, t } = useAppContext();
    const [modalData, setModalData] = useState<{ room: Room; startTime: Dayjs } | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const timeSlots = useMemo(() => {
        const slots = [];
        for (let i = 8; i < 18; i++) {
            slots.push(date.hour(i).minute(0).second(0));
            // slots.push(date.hour(i).minute(30).second(0)); // Can be added back for 30-min precision
        }
        return slots;
    }, [date]);

    const getBookingForSlot = useCallback((room: Room, slot: Dayjs) => {
        return state.bookings.find(b => 
            b.roomId === room.id &&
            (b.status === BookingStatus.APPROVED || b.status === BookingStatus.PENDING) &&
            dayjs(slot).isBetween(dayjs(b.start), dayjs(b.end), 'minute', '[)')
        );
    }, [state.bookings]);

    const handleSlotClick = (room: Room, startTime: Dayjs) => {
        if (state.isAuthenticated) {
            setModalData({ room, startTime });
        } else {
            dispatch({ type: 'ADD_NOTIFICATION', payload: { message: t.notifications.loginToBook, type: 'error' }});
        }
    };
    
    const handleBookingCreated = () => {
        setRefreshKey(prev => prev + 1);
    };


    return (
        <div className="mt-8 overflow-x-auto" key={refreshKey}>
             <div className="min-w-full border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                <div className="grid grid-cols-[80px_repeat(10,1fr)] md:grid-cols-[150px_repeat(10,1fr)] bg-gray-50 dark:bg-gray-700/50 font-semibold text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider text-center">
                    <div className="sticky left-0 bg-gray-50 dark:bg-gray-700/50 px-3 sm:px-6 py-4 text-left z-10">{t.ai.room}</div>
                    {timeSlots.map(slot => (
                        <div key={slot.toISOString()} className="px-2 py-4 border-l border-gray-200 dark:border-gray-700">
                            {slot.format('HH:mm')}
                        </div>
                    ))}
                </div>
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                    {rooms.map(room => {
                        const isUnavailable = room.status !== RoomStatus.AVAILABLE;
                        return (
                        <div key={room.id} className={`grid grid-cols-[80px_repeat(10,1fr)] md:grid-cols-[150px_repeat(10,1fr)] items-center ${isUnavailable ? 'bg-gray-100 dark:bg-gray-800/60 opacity-60' : 'bg-white dark:bg-gray-800'}`}>
                            <div className="sticky left-0 bg-inherit px-3 sm:px-6 py-4 text-sm font-medium text-gray-900 dark:text-white z-10">
                                {room.name}
                                {isUnavailable && <span className="block text-xs text-red-500">({t.roomStatus[room.status]})</span>}
                            </div>
                            {timeSlots.map(slot => {
                                const booking = getBookingForSlot(room, slot);
                                const isBooked = !!booking;
                                const isPast = slot.isBefore(dayjs());

                                return (
                                    <div key={slot.toISOString()} className="h-full border-l border-gray-200 dark:border-gray-700">
                                        <button
                                            onClick={() => handleSlotClick(room, slot)}
                                            disabled={isBooked || isPast || isUnavailable}
                                            className={`w-full h-16 text-center text-xs transition-colors ${
                                                isBooked
                                                    ? 'bg-red-100 dark:bg-red-900/50 cursor-not-allowed'
                                                    : isPast || isUnavailable
                                                    ? 'bg-gray-50 dark:bg-gray-700/30 cursor-not-allowed'
                                                    : 'bg-green-50 dark:bg-green-900/30 hover:bg-green-200 dark:hover:bg-green-800/50'
                                            }`}
                                            aria-label={`Book ${room.name} at ${slot.format('HH:mm')}`}
                                        >
                                            {isBooked ? <span className="text-red-700 dark:text-red-300 font-semibold">{t.home.booked}</span> : isPast || isUnavailable ? '' : <span className="text-green-700 dark:text-green-300">{t.home.available}</span>}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )})}
                </div>
            </div>
            {modalData && (
                <CreateBookingModal
                    isOpen={!!modalData}
                    onClose={() => setModalData(null)}
                    room={modalData.room}
                    startTime={modalData.startTime}
                    onBookingCreated={handleBookingCreated}
                />
            )}
        </div>
    );
};


interface ThirtyDayViewProps {
    onDateSelect: (date: Dayjs) => void;
}

const ThirtyDayView: React.FC<ThirtyDayViewProps> = ({ onDateSelect }) => {
    const { state, t } = useAppContext();

    const { days, dailyBookingCounts } = useMemo(() => {
        const today = dayjs().startOf('day');
        const days = Array.from({ length: 30 }, (_, i) => today.add(i, 'day'));
        
        const dailyBookingCounts = new Map<string, number>();

        state.bookings.forEach(booking => {
            const bookingDate = dayjs(booking.start).format('YYYY-MM-DD');
            const count = dailyBookingCounts.get(bookingDate) || 0;
            dailyBookingCounts.set(bookingDate, count + 1);
        });

        return { days, dailyBookingCounts };
    }, [state.bookings]);

    return (
        <div className="mt-8">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">{t.home.monthlyView}</h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-4">
                {days.map(day => {
                    const dateKey = day.format('YYYY-MM-DD');
                    const hasBookings = (dailyBookingCounts.get(dateKey) || 0) > 0;
                    const isToday = day.isSame(dayjs(), 'day');

                    return (
                        <button
                            key={dateKey}
                            onClick={() => onDateSelect(day)}
                            className={`p-4 rounded-xl flex flex-col items-center justify-center aspect-w-1 aspect-h-1 transition-all duration-200 ease-in-out border-2 ${
                                isToday
                                    ? 'bg-primary-100 dark:bg-primary-900/50 border-primary-500'
                                    : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                            } hover:shadow-lg hover:border-primary-400 dark:hover:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-950`}
                        >
                            <div className="text-center">
                                <span className="text-sm font-bold text-gray-900 dark:text-white">{day.format('D MMM')}</span>
                                <span className="block text-xs text-gray-500 dark:text-gray-400">{day.format('dddd')}</span>
                            </div>
                            
                            <div className="mt-3 flex items-center space-x-2 text-xs">
                                <span className={`w-2 h-2 rounded-full ${hasBookings ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                                <span className={`${hasBookings ? 'text-green-700 dark:text-green-300' : 'text-gray-600 dark:text-gray-400'}`}>
                                    {hasBookings ? t.userDashboard.dayHasBookings : t.userDashboard.dayNoBookings}
                                </span>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};


// --- Main Page Component ---

const HomePage: React.FC = () => {
    const { state, t } = useAppContext();
    const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
    const [searchTerm, setSearchTerm] = useState('');
    const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
    const [modalData, setModalData] = useState<{ room: Room; startTime: Dayjs } | null>(null);
    const [viewMode, setViewMode] = useState<'daily' | 'monthly'>('monthly');

    const filteredRooms = useMemo(() => {
        return state.rooms.filter(room =>
            room.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [state.rooms, searchTerm]);
    
    const handleAISuggestion = ({ roomId, startTime }: { roomId: string; startTime: Dayjs }) => {
        const room = state.rooms.find(r => r.id === roomId);
        if (room) {
            setModalData({ room, startTime });
            setIsAIAssistantOpen(false); // Close AI modal, open booking modal
        } else {
            alert("AI suggested a room that doesn't exist. Please try again.");
        }
    };
    
    const handleBookingCreated = () => {
       // This function can be used to show a success message if needed
    };

    const handleDateSelectFromMonthly = (date: Dayjs) => {
        setSelectedDate(date);
        setViewMode('daily');
    };

    return (
        <>
            <section id="find-room" className="py-12 sm:py-16">
                <main className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800/50 p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                        <div className="flex flex-col sm:flex-row justify-between items-center text-center mb-8 gap-4">
                            <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white">{t.home.findRoomTitle}</h1>
                             <div>
                                <button
                                    onClick={() => setIsAIAssistantOpen(true)}
                                    className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-xl shadow-sm text-white bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 focus:ring-primary-500 transition-all transform hover:scale-105"
                                >
                                    <svg className="w-5 h-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                                    {t.home.aiAssistant}
                                </button>
                            </div>
                        </div>
                        
                         <div className="mb-6">
                            <div className="border-b border-gray-200 dark:border-gray-700">
                                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                                    <button
                                        onClick={() => setViewMode('monthly')}
                                        className={`${
                                            viewMode === 'monthly'
                                                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'
                                        } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                                    >
                                        {t.home.monthlyView}
                                    </button>
                                     <button
                                        onClick={() => setViewMode('daily')}
                                        className={`${
                                            viewMode === 'daily'
                                                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'
                                        } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                                    >
                                        {t.home.dailyView}
                                    </button>
                                </nav>
                            </div>
                        </div>

                        {viewMode === 'daily' ? (
                            <>
                                <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                                     <div className="flex items-center space-x-2">
                                         <button onClick={() => setSelectedDate(d => d.subtract(1, 'day'))} className="p-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" aria-label="Previous day">&lt;</button>
                                         <div className="p-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-center w-52 font-semibold">
                                           {selectedDate.format('D MMMM BBBB')}
                                         </div>
                                         <button onClick={() => setSelectedDate(d => d.add(1, 'day'))} className="p-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" aria-label="Next day">&gt;</button>
                                     </div>
                                     <input
                                        type="text"
                                        placeholder={t.home.searchPlaceholder}
                                        value={searchTerm}
                                        onChange={e => setSearchTerm(e.target.value)}
                                        className="p-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white w-full sm:w-64"
                                    />
                                </div>
                                
                                <p className="text-lg text-gray-600 dark:text-gray-400 mb-2">
                                    {t.home.showingAvailabilityFor} <span className="font-semibold text-primary-600 dark:text-primary-400">{selectedDate.format('dddd, D MMMM BBBB')}</span>
                                </p>
                                
                                <RoomCalendar date={selectedDate} rooms={filteredRooms} />
                            </>
                        ) : (
                            <ThirtyDayView onDateSelect={handleDateSelectFromMonthly} />
                        )}
                    </div>

                    <AIAssistantModal
                        isOpen={isAIAssistantOpen}
                        onClose={() => setIsAIAssistantOpen(false)}
                        onSuggestionSelect={handleAISuggestion}
                    />

                    {modalData && (
                        <CreateBookingModal
                            isOpen={!!modalData}
                            onClose={() => setModalData(null)}
                            room={modalData.room}
                            startTime={modalData.startTime}
                            onBookingCreated={handleBookingCreated}
                        />
                    )}
                </main>
            </section>
        </>
    );
};

export default HomePage;