import React, { useState, useMemo } from 'react';
import { useAppContext } from '../../components/AppContext';
import { BookingStatus, type Booking, type User } from '../../types';
import dayjs from 'dayjs';

const RejectionModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (reason: string) => void;
}> = ({ isOpen, onClose, onSubmit }) => {
    const { t } = useAppContext();
    const [reason, setReason] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (reason.trim()) {
            onSubmit(reason);
            onClose();
            setReason('');
        }
    };
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-8 w-full max-w-md m-4 shadow-2xl">
                <h2 className="text-2xl font-bold mb-4">{t.admin.rejectionReason}</h2>
                <form onSubmit={handleSubmit}>
                    <textarea
                        value={reason}
                        onChange={e => setReason(e.target.value)}
                        placeholder={t.admin.enterRejectionReason}
                        required
                        rows={4}
                        className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
                    />
                    <div className="flex justify-end space-x-3 mt-4">
                        <button type="button" onClick={onClose} className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600">{t.general.cancel}</button>
                        <button type="submit" className="px-5 py-2.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700">{t.admin.submitRejection}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const BulkActionBar: React.FC<{ count: number; onApprove: () => void; onReject: () => void; }> = ({ count, onApprove, onReject }) => {
    const { t } = useAppContext();
    return (
        <div className="bg-primary-50 dark:bg-gray-700/50 p-3 rounded-lg flex justify-between items-center mb-4 border border-primary-200 dark:border-primary-900 shadow-sm">
            <span className="font-semibold text-primary-800 dark:text-primary-200">{t.admin.itemsSelected.replace('{count}', String(count))}</span>
            <div className="space-x-2">
                <button onClick={onApprove} className="px-3 py-1.5 bg-green-500 text-white text-xs font-semibold rounded-lg hover:bg-green-600">{t.admin.approveSelected}</button>
                <button onClick={onReject} className="px-3 py-1.5 bg-red-500 text-white text-xs font-semibold rounded-lg hover:bg-red-600">{t.admin.rejectSelected}</button>
            </div>
        </div>
    );
};

const StatCard: React.FC<{ title: string; value: string | number; icon: JSX.Element }> = ({ title, value, icon }) => (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 flex items-center space-x-4">
        <div className="bg-primary-100 dark:bg-gray-700 p-3 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
    </div>
);


const ManageBookingsPage: React.FC = () => {
    const { state, dispatch, t } = useAppContext();
    const [filterStatus, setFilterStatus] = useState<BookingStatus | 'all'>(BookingStatus.PENDING);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [rejectionHandler, setRejectionHandler] = useState<(reason: string) => void>(() => () => {});
    const [selectedBookingIds, setSelectedBookingIds] = useState<string[]>([]);

    const statusStyles: { [key in BookingStatus]: string } = {
        [BookingStatus.APPROVED]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border border-green-200 dark:border-green-700',
        [BookingStatus.PENDING]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 border border-yellow-200 dark:border-yellow-700',
        [BookingStatus.REJECTED]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 border border-red-200 dark:border-red-700',
        [BookingStatus.CANCELLED]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-600',
    };

    const filteredBookings = useMemo(() => {
        return state.bookings
            .filter(b => filterStatus === 'all' || b.status === filterStatus)
            .sort((a, b) => dayjs(b.start).valueOf() - dayjs(a.start).valueOf());
    }, [state.bookings, filterStatus]);
    
    const pendingBookings = useMemo(() => {
        return filteredBookings.filter(b => b.status === BookingStatus.PENDING);
    }, [filteredBookings]);

    const dashboardStats = useMemo(() => {
        const today = dayjs().startOf('day');
        return {
            pending: state.bookings.filter(b => b.status === BookingStatus.PENDING).length,
            approvedToday: state.bookings.filter(b => b.status === BookingStatus.APPROVED && dayjs(b.start).isSame(today, 'day')).length,
            upcoming: state.bookings.filter(b => b.status === BookingStatus.APPROVED && dayjs(b.start).isAfter(dayjs())).length,
        };
    }, [state.bookings]);


    const handleSelectOne = (bookingId: string) => {
        setSelectedBookingIds(prev =>
            prev.includes(bookingId) ? prev.filter(id => id !== bookingId) : [...prev, bookingId]
        );
    };

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedBookingIds(pendingBookings.map(b => b.id));
        } else {
            setSelectedBookingIds([]);
        }
    };
    
    const handleOpenSingleRejectModal = (booking: Booking) => {
        setRejectionHandler(() => (reason: string) => {
            dispatch({ type: 'UPDATE_BOOKING_STATUS', payload: { bookingId: booking.id, status: BookingStatus.REJECTED, reason } });
        });
        setIsModalOpen(true);
    };

    const handleBulkApprove = () => {
        if (window.confirm(t.admin.alert.confirmBulkApprove.replace('{count}', String(selectedBookingIds.length)))) {
            dispatch({ type: 'UPDATE_MULTIPLE_BOOKING_STATUSES', payload: { bookingIds: selectedBookingIds, status: BookingStatus.APPROVED } });
            dispatch({ type: 'ADD_NOTIFICATION', payload: { message: t.notifications.bulkApprovalSuccess.replace('{count}', String(selectedBookingIds.length)), type: 'success' } });
            setSelectedBookingIds([]);
        }
    };
    
    const handleBulkReject = () => {
        if (window.confirm(t.admin.alert.confirmBulkReject.replace('{count}', String(selectedBookingIds.length)))) {
            setRejectionHandler(() => (reason: string) => {
                dispatch({ type: 'UPDATE_MULTIPLE_BOOKING_STATUSES', payload: { bookingIds: selectedBookingIds, status: BookingStatus.REJECTED, reason }});
                dispatch({ type: 'ADD_NOTIFICATION', payload: { message: t.notifications.bulkRejectionSuccess.replace('{count}', String(selectedBookingIds.length)), type: 'success' } });
                setSelectedBookingIds([]);
            });
            setIsModalOpen(true);
        }
    };

    const getUser = (userId: string): User | undefined => {
        return state.users.find(u => u.id === userId);
    };
    const getRoomName = (roomId: string) => state.rooms.find(r => r.id === roomId)?.name || 'Unknown Room';

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">{t.admin.manageBookings}</h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                <StatCard title={t.admin.totalPending} value={dashboardStats.pending} icon={<svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
                <StatCard title={t.admin.approvedToday} value={dashboardStats.approvedToday} icon={<svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
                <StatCard title={t.admin.upcomingBookings} value={dashboardStats.upcoming} icon={<svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>} />
            </div>

            <div className="mb-4">
                <label htmlFor="status-filter" className="sr-only">{t.admin.filterByStatus}</label>
                <select 
                    id="status-filter"
                    value={filterStatus} 
                    onChange={e => {
                        setFilterStatus(e.target.value as BookingStatus | 'all');
                        setSelectedBookingIds([]);
                    }}
                    className="p-2.5 rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                >
                    <option value="all">{t.admin.allStatuses}</option>
                    <option value={BookingStatus.PENDING}>{t.status.pending}</option>
                    <option value={BookingStatus.APPROVED}>{t.status.approved}</option>
                    <option value={BookingStatus.REJECTED}>{t.status.rejected}</option>
                    <option value={BookingStatus.CANCELLED}>{t.status.cancelled}</option>
                </select>
            </div>
            
            {selectedBookingIds.length > 0 && (
                <BulkActionBar count={selectedBookingIds.length} onApprove={handleBulkApprove} onReject={handleBulkReject} />
            )}

            {/* Desktop Table View */}
            <div className="overflow-x-auto hidden md:block">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                        <tr>
                            {filterStatus === 'pending' && (
                                <th className="px-6 py-4">
                                    <input
                                        type="checkbox"
                                        onChange={handleSelectAll}
                                        checked={pendingBookings.length > 0 && selectedBookingIds.length === pendingBookings.length}
                                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                    />
                                </th>
                            )}
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.myBookings.table.titleAndRoom}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.myBookings.table.dateTime}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.myBookings.table.status}</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.myBookings.table.actions}</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {filteredBookings.length > 0 ? filteredBookings.map(booking => {
                            const user = getUser(booking.userId);
                            return (
                            <tr key={booking.id} className={`${selectedBookingIds.includes(booking.id) ? 'bg-primary-50 dark:bg-primary-900/50' : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'} transition-colors`}>
                                 {filterStatus === 'pending' && (
                                    <td className="px-6 py-4">
                                        <input
                                            type="checkbox"
                                            checked={selectedBookingIds.includes(booking.id)}
                                            onChange={() => handleSelectOne(booking.id)}
                                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                        />
                                    </td>
                                )}
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900 dark:text-white">{booking.title}</div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">{user ? `${user.firstName} ${user.lastName}` : 'Unknown User'} in {getRoomName(booking.roomId)}</div>
                                    {user && <div className="text-xs text-gray-400 dark:text-gray-500">{user.organization} - {user.phone}</div>}
                                    {booking.equipment && booking.equipment.length > 0 && (
                                        <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                            + {booking.equipment.map(e => `${e.name} (x${e.quantity})`).join(', ')}
                                        </div>
                                    )}
                                    {booking.status === BookingStatus.REJECTED && booking.rejectionReason && (
                                        <div className="mt-1 text-xs text-red-600 dark:text-red-400">
                                            <strong>{t.admin.rejectionReason}:</strong> {booking.rejectionReason}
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
                                    {booking.status === BookingStatus.PENDING && (
                                        <div className="flex items-center space-x-4">
                                            <button onClick={() => dispatch({ type: 'UPDATE_BOOKING_STATUS', payload: { bookingId: booking.id, status: BookingStatus.APPROVED } })} className="px-3 py-1.5 bg-green-500 text-white text-xs font-semibold rounded-lg hover:bg-green-600">{t.status.approved}</button>
                                            <button onClick={() => handleOpenSingleRejectModal(booking)} className="px-3 py-1.5 bg-red-500 text-white text-xs font-semibold rounded-lg hover:bg-red-600">{t.status.rejected}</button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        )}) : (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">{t.admin.noBookingsMatch}</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            
            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
                {filteredBookings.length > 0 ? filteredBookings.map(booking => {
                     const user = getUser(booking.userId);
                     return (
                    <div key={booking.id} className={`${selectedBookingIds.includes(booking.id) ? 'bg-primary-50 dark:bg-primary-900/50 border-primary-300' : 'bg-gray-50 dark:bg-gray-800/50 border-transparent'} p-4 rounded-lg border space-y-3`}>
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="text-md font-bold text-gray-900 dark:text-white">{booking.title}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{user ? `${user.firstName} ${user.lastName}` : 'Unknown User'} in {getRoomName(booking.roomId)}</p>
                            </div>
                            {booking.status === BookingStatus.PENDING && (
                                <input
                                    type="checkbox"
                                    checked={selectedBookingIds.includes(booking.id)}
                                    onChange={() => handleSelectOne(booking.id)}
                                    className="h-5 w-5 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                />
                            )}
                        </div>
                         {user && (
                            <div className="text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700/50 p-2 rounded-md">
                                <p><strong>{t.profile.organization}:</strong> {user.organization}</p>
                                <p><strong>{t.profile.phone}:</strong> {user.phone}</p>
                            </div>
                         )}
                        {booking.equipment && booking.equipment.length > 0 && (
                            <div className="text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700/50 p-2 rounded-md">
                                <strong>{t.admin.bookedEquipment}:</strong> {booking.equipment.map(e => `${e.name} (x${e.quantity})`).join(', ')}
                            </div>
                        )}
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                            {dayjs(booking.start).format('D MMM BBBB, HH:mm')} - {dayjs(booking.end).format('HH:mm')}
                        </p>
                         {booking.status === BookingStatus.REJECTED && booking.rejectionReason && (
                            <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/40 p-2 rounded-md">
                                <strong>{t.admin.rejectionReason}:</strong> {booking.rejectionReason}
                            </p>
                        )}
                        <div className="flex justify-between items-center">
                            <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${statusStyles[booking.status]}`}>
                                {t.status[booking.status]}
                            </span>
                             {booking.status === BookingStatus.PENDING && (
                                <div className="flex items-center space-x-2">
                                    <button onClick={() => dispatch({ type: 'UPDATE_BOOKING_STATUS', payload: { bookingId: booking.id, status: BookingStatus.APPROVED } })} className="px-3 py-1.5 bg-green-500 text-white text-xs font-semibold rounded-lg hover:bg-green-600">{t.status.approved}</button>
                                    <button onClick={() => handleOpenSingleRejectModal(booking)} className="px-3 py-1.5 bg-red-500 text-white text-xs font-semibold rounded-lg hover:bg-red-600">{t.status.rejected}</button>
                                </div>
                            )}
                        </div>
                    </div>
                 )}) : (
                    <p className="py-12 text-center text-gray-500 dark:text-gray-400">{t.admin.noBookingsMatch}</p>
                 )}
            </div>

            <RejectionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={(reason) => {
                    rejectionHandler(reason);
                }}
            />
        </div>
    );
};

export default ManageBookingsPage;