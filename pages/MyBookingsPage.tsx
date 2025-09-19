import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../components/AppContext';
import { BookingStatus, type Booking } from '../types';
import dayjs from 'dayjs';

const MyBookingsPage: React.FC = () => {
    const { state, dispatch, t } = useAppContext();
    const navigate = useNavigate();

    const statusStyles: { [key in BookingStatus]: string } = {
        [BookingStatus.APPROVED]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border border-green-200 dark:border-green-700',
        [BookingStatus.PENDING]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 border border-yellow-200 dark:border-yellow-700',
        [BookingStatus.REJECTED]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 border border-red-200 dark:border-red-700',
        [BookingStatus.CANCELLED]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-600',
    };

    const userBookings = useMemo(() => {
        if (!state.user) return [];
        return state.bookings
            .filter(b => b.userId === state.user?.id)
            .sort((a, b) => dayjs(b.start).valueOf() - dayjs(a.start).valueOf());
    }, [state.bookings, state.user]);
    
    if (!state.user) return null;

    const handleCancelBooking = (booking: Booking) => {
        if (dayjs().isAfter(dayjs(booking.start))) {
            dispatch({ type: 'ADD_NOTIFICATION', payload: { message: t.notifications.cannotCancelPast, type: 'error' }});
            return;
        }
        if (window.confirm(t.myBookings.alert.confirmCancel)) {
            dispatch({type: 'UPDATE_BOOKING_STATUS', payload: { bookingId: booking.id, status: BookingStatus.CANCELLED }});
        }
    };
    
    const getRoomName = (roomId: string) => state.rooms.find(r => r.id === roomId)?.name || 'Unknown Room';

    return (
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            <div className="bg-white dark:bg-gray-800/50 p-6 sm:p-8 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">{t.myBookings.title}</h1>
                    <button onClick={() => navigate('/book')} className="px-5 py-2.5 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors shadow-sm w-full sm:w-auto">
                        {t.myBookings.bookNewRoom}
                    </button>
                </div>
                
                 {/* Desktop Table View */}
                <div className="overflow-x-auto hidden md:block">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700/50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.myBookings.table.titleAndRoom}</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.myBookings.table.dateTime}</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.myBookings.table.status}</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.myBookings.table.actions}</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {userBookings.length > 0 ? userBookings.map(booking => (
                                <tr key={booking.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900 dark:text-white">{booking.title}</div>
                                        <div className="text-sm text-gray-500 dark:text-gray-400">{getRoomName(booking.roomId)}</div>
                                        {booking.equipment && booking.equipment.length > 0 && (
                                            <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                                + {booking.equipment.map(e => `${e.name} (x${e.quantity})`).join(', ')}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                        {dayjs(booking.start).format('D MMM BBBB, HH:mm')} - {dayjs(booking.end).format('HH:mm')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${statusStyles[booking.status]}`}>
                                            {t.status[booking.status]}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        {booking.status === BookingStatus.PENDING || booking.status === BookingStatus.APPROVED ? (
                                            <button onClick={() => handleCancelBooking(booking)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 font-semibold">{t.myBookings.cancelRequest}</button>
                                        ) : '-'}
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">{t.myBookings.noBookings}</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden space-y-4">
                    {userBookings.length > 0 ? userBookings.map(booking => (
                        <div key={booking.id} className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg border dark:border-gray-700 space-y-3">
                            <div>
                                <h3 className="text-md font-bold text-gray-900 dark:text-white">{booking.title}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{getRoomName(booking.roomId)}</p>
                                {booking.equipment && booking.equipment.length > 0 && (
                                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                        + {booking.equipment.map(e => `${e.name} (x${e.quantity})`).join(', ')}
                                    </p>
                                )}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                {dayjs(booking.start).format('D MMM BBBB, HH:mm')} - {dayjs(booking.end).format('HH:mm')}
                            </p>
                            <div className="flex justify-between items-center">
                                <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${statusStyles[booking.status]}`}>
                                    {t.status[booking.status]}
                                </span>
                                {(booking.status === BookingStatus.PENDING || booking.status === BookingStatus.APPROVED) && (
                                    <button onClick={() => handleCancelBooking(booking)} className="px-3 py-1.5 bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300 text-xs font-semibold rounded-lg hover:bg-red-200 dark:hover:bg-red-900">
                                        {t.myBookings.cancelRequest}
                                    </button>
                                )}
                            </div>
                        </div>
                    )) : (
                        <p className="py-12 text-center text-gray-500 dark:text-gray-400">{t.myBookings.noBookings}</p>
                    )}
                </div>
            </div>
        </main>
    );
};

export default MyBookingsPage;