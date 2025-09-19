import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../components/AppContext';
import { BookingStatus } from '../types';
import dayjs, { Dayjs } from 'dayjs';

const ThirtyDayView: React.FC<{ onDateSelect: (date: Dayjs) => void; }> = ({ onDateSelect }) => {
    const { state, t } = useAppContext();
    const { days, dailyBookingCounts } = useMemo(() => {
        const today = dayjs().startOf('day');
        const days = Array.from({ length: 30 }, (_, i) => today.add(i, 'day'));
        const dailyBookingCounts = new Map<string, number>();
        state.bookings.forEach(booking => {
            if (booking.status === BookingStatus.APPROVED || booking.status === BookingStatus.PENDING) {
                const bookingDate = dayjs(booking.start).format('YYYY-MM-DD');
                const count = dailyBookingCounts.get(bookingDate) || 0;
                dailyBookingCounts.set(bookingDate, count + 1);
            }
        });
        return { days, dailyBookingCounts };
    }, [state.bookings]);

    return (
        <div className="mt-8">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">{t.userDashboard.thirtyDayOutlook}</h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-4">
                {days.map(day => {
                    const dateKey = day.format('YYYY-MM-DD');
                    const hasBookings = (dailyBookingCounts.get(dateKey) || 0) > 0;
                    const isToday = day.isSame(dayjs(), 'day');
                    return (
                        <button key={dateKey} onClick={() => onDateSelect(day)}
                            className={`p-4 rounded-xl flex flex-col items-center justify-center transition-all border-2 ${
                                isToday ? 'bg-primary-100 dark:bg-primary-900/50 border-primary-500' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                            } hover:shadow-lg hover:border-primary-400 dark:hover:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900`}>
                            <span className="font-bold text-gray-900 dark:text-white">{day.format('D MMM')}</span>
                            <span className="block text-xs text-gray-500 dark:text-gray-400">{day.format('ddd')}</span>
                            <div className={`mt-2 w-2.5 h-2.5 rounded-full ${hasBookings ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

const UserDashboard: React.FC = () => {
    const { state, t } = useAppContext();
    const navigate = useNavigate();

    const bookingStats = useMemo(() => {
        if (!state.user) return { pending: 0, approved: 0, total: 0 };
        const userBookings = state.bookings.filter(b => b.userId === state.user.id);
        return {
            pending: userBookings.filter(b => b.status === BookingStatus.PENDING).length,
            approved: userBookings.filter(b => b.status === BookingStatus.APPROVED).length,
            total: userBookings.length,
        };
    }, [state.bookings, state.user]);
    
    if (!state.user) return null;

    return (
        <div className="space-y-8">
            <div className="bg-white dark:bg-gray-800/50 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t.userDashboard.title}</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">{t.userDashboard.welcomeBack}, {state.user.firstName}!</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 text-center">
                    <h3 className="text-lg font-medium text-gray-500 dark:text-gray-400">{t.userDashboard.totalBookings}</h3>
                    <p className="mt-2 text-5xl font-bold text-gray-900 dark:text-white">{bookingStats.total}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 text-center">
                    <h3 className="text-lg font-medium text-gray-500 dark:text-gray-400">{t.userDashboard.pendingApproval}</h3>
                    <p className="mt-2 text-5xl font-bold text-yellow-500">{bookingStats.pending}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 text-center">
                    <h3 className="text-lg font-medium text-gray-500 dark:text-gray-400">{t.userDashboard.approvedBookings}</h3>
                    <p className="mt-2 text-5xl font-bold text-green-500">{bookingStats.approved}</p>
                </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                 <div className="flex flex-col sm:flex-row justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t.userDashboard.planNextMeeting}</h2>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">{t.userDashboard.planNextMeetingDesc}</p>
                    </div>
                    <Link to="/book" className="mt-4 sm:mt-0 w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-xl shadow-sm text-white bg-primary-600 hover:bg-primary-700 transition-colors">
                        {t.userDashboard.bookARoom}
                    </Link>
                 </div>
                <ThirtyDayView onDateSelect={(date) => navigate(`/`)} />
                 <p className="text-xs text-center mt-4 text-gray-500 dark:text-gray-400">{t.userDashboard.dateClickNote}</p>
            </div>
        </div>
    );
};

export default UserDashboard;