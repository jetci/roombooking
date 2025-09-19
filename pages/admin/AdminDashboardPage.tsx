import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../../components/AppContext';
import { BookingStatus, Role, type Booking } from '../../types';
import dayjs, { Dayjs } from 'dayjs';

const StatCard: React.FC<{ title: string; value: number | string; icon: JSX.Element; linkTo: string }> = ({ title, value, icon, linkTo }) => {
    const { t } = useAppContext();
    return (
        <Link to={linkTo} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-xl border border-gray-200 dark:border-gray-700 hover:border-primary-400 dark:hover:border-primary-500 transition-all duration-300 flex items-center space-x-4 hover:-translate-y-1">
            <div className="bg-primary-100 dark:bg-gray-700 p-4 rounded-full">
                {icon}
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">{title}</p>
                <p className="mt-1 text-4xl font-semibold text-gray-900 dark:text-white">{value}</p>
            </div>
        </Link>
    );
};

const BookingCalendar: React.FC = () => {
    const { state, t } = useAppContext();
    const [currentMonth, setCurrentMonth] = useState(dayjs());
    
    const statusColors: { [key in BookingStatus]: { bg: string; text: string; dot: string } } = {
        [BookingStatus.APPROVED]: { bg: 'bg-green-50 dark:bg-green-900/40', text: 'text-green-700 dark:text-green-300', dot: 'bg-green-500' },
        [BookingStatus.PENDING]: { bg: 'bg-yellow-50 dark:bg-yellow-900/40', text: 'text-yellow-700 dark:text-yellow-300', dot: 'bg-yellow-500' },
        [BookingStatus.REJECTED]: { bg: 'bg-red-50 dark:bg-red-900/40', text: 'text-red-700 dark:text-red-300', dot: 'bg-red-500' },
        [BookingStatus.CANCELLED]: { bg: 'bg-gray-100 dark:bg-gray-700/40', text: 'text-gray-600 dark:text-gray-400', dot: 'bg-gray-500' },
    };

    const { days, bookingsByDate } = useMemo(() => {
        const startOfMonth = currentMonth.startOf('month');
        const endOfMonth = currentMonth.endOf('month');
        const startDate = startOfMonth.startOf('week');
        const endDate = endOfMonth.endOf('week');
        
        const days = [];
        let day = startDate;
        while(day.isSameOrBefore(endDate)) {
            days.push(day);
            day = day.add(1, 'day');
        }

        const bookingsByDate = new Map<string, Booking[]>();
        state.bookings.forEach(b => {
            const dateKey = dayjs(b.start).format('YYYY-MM-DD');
            const bookings = bookingsByDate.get(dateKey) || [];
            bookings.push(b);
            bookingsByDate.set(dateKey, bookings);
        });

        return { days, bookingsByDate };
    }, [currentMonth, state.bookings]);

    const getRoomName = (roomId: string) => state.rooms.find(r => r.id === roomId)?.name || '...';

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t.admin.bookingCalendar}</h2>
                <div className="flex items-center space-x-2">
                     <button onClick={() => setCurrentMonth(m => m.subtract(1, 'month'))} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">&lt;</button>
                     <span className="font-semibold w-32 text-center">{currentMonth.format('MMMM BBBB')}</span>
                     <button onClick={() => setCurrentMonth(m => m.add(1, 'month'))} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">&gt;</button>
                </div>
            </div>
            <div className="grid grid-cols-7 gap-px border-t border-l border-gray-200 dark:border-gray-700 bg-gray-200 dark:bg-gray-700">
                {t.calendar.daysShort.map(d => (
                    <div key={d} className="text-center text-xs font-semibold py-2 bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400">{d}</div>
                ))}
                 {days.map(day => {
                    const dateKey = day.format('YYYY-MM-DD');
                    const dayBookings = bookingsByDate.get(dateKey) || [];
                    const isCurrentMonth = day.isSame(currentMonth, 'month');
                    const isToday = day.isSame(dayjs(), 'day');

                    return (
                        <div key={dateKey} className={`relative p-2 h-36 flex flex-col bg-white dark:bg-gray-800 ${!isCurrentMonth ? 'bg-gray-50 dark:bg-gray-800/50' : ''}`}>
                           <div className={`text-xs font-semibold ${isToday ? 'bg-primary-600 text-white rounded-full w-6 h-6 flex items-center justify-center' : 'text-gray-700 dark:text-gray-300'}`}>
                                {day.format('D')}
                            </div>
                            <div className="mt-1 space-y-1 overflow-y-auto">
                                {dayBookings.map(booking => (
                                     <Link to="/admin/bookings" key={booking.id} className={`block p-1 rounded-md ${statusColors[booking.status].bg} ${statusColors[booking.status].text}`}>
                                        <div className="flex items-center space-x-1.5">
                                            <div className={`w-1.5 h-1.5 rounded-full ${statusColors[booking.status].dot}`}></div>
                                            <span className="text-xs font-medium truncate">{booking.title} ({getRoomName(booking.roomId)})</span>
                                        </div>
                                     </Link>
                                ))}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    );
};


const AdminDashboardPage: React.FC = () => {
    const { state, t } = useAppContext();

    const stats = {
        totalUsers: state.users.length,
        totalRooms: state.rooms.length,
        pendingBookings: state.bookings.filter(b => b.status === BookingStatus.PENDING).length,
        totalBookings: state.bookings.length,
    };
    
    const { user } = state;
    const welcomeMessage = user?.role === Role.STAFF ? t.admin.dashboardTitleStaff :
                           user?.role === Role.EXECUTIVE ? t.admin.dashboardTitleExecutive :
                           t.admin.dashboardTitleAdmin;


    return (
        <div className="space-y-8">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{welcomeMessage}</h1>
                <p className="mt-1 text-lg text-gray-600 dark:text-gray-400">
                    {t.admin.dashboardSubtitle}
                </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title={t.admin.totalUsers}
                    value={stats.totalUsers}
                    linkTo="/admin/users"
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-600 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
                />
                <StatCard
                    title={t.admin.totalRooms}
                    value={stats.totalRooms}
                    linkTo="/admin/rooms"
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-600 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
                />
                <StatCard
                    title={t.admin.pendingBookings}
                    value={stats.pendingBookings}
                    linkTo="/admin/bookings"
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-600 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                />
                 <StatCard
                    title={t.admin.totalBookings}
                    value={stats.totalBookings}
                    linkTo="/admin/bookings"
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-600 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>}
                />
            </div>

            <BookingCalendar />
        </div>
    );
};

export default AdminDashboardPage;