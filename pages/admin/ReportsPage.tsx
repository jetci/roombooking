import React, { useMemo, useState } from 'react';
import { useAppContext } from '../../components/AppContext';
import dayjs from 'dayjs';
import { BookingStatus } from '../../types';

const ChartCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{title}</h2>
        <div>{children}</div>
    </div>
);

const BarChart: React.FC<{ data: { label: string; value: number }[] }> = ({ data }) => {
    const maxValue = Math.max(...data.map(d => d.value), 0);
    if (data.length === 0) {
        return <p className="text-center text-gray-500 dark:text-gray-400">No data available for this period.</p>;
    }
    return (
        <div className="space-y-4">
            {data.map(item => (
                <div key={item.label} className="flex items-center">
                    <div className="w-32 text-sm text-gray-600 dark:text-gray-400 truncate" title={item.label}>{item.label}</div>
                    <div className="flex-grow bg-gray-200 dark:bg-gray-700 rounded-full h-6">
                        <div
                            className="bg-primary-600 h-6 rounded-full flex items-center justify-end pr-2 text-white text-xs font-bold"
                            style={{ width: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%`, minWidth: '20px' }}
                        >
                            {item.value}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};


const ReportsPage: React.FC = () => {
    const { state, t } = useAppContext();
    const [timeRange, setTimeRange] = useState<'all' | '30d' | '7d'>('30d');

    const filteredBookings = useMemo(() => {
        if (timeRange === 'all') return state.bookings;
        const days = timeRange === '30d' ? 30 : 7;
        const cutoff = dayjs().subtract(days, 'day');
        return state.bookings.filter(b => dayjs(b.start).isAfter(cutoff));
    }, [state.bookings, timeRange]);

    const roomUsageData = useMemo(() => {
        const usage = new Map<string, number>();
        filteredBookings.forEach(booking => {
            if (booking.status === BookingStatus.APPROVED) {
                usage.set(booking.roomId, (usage.get(booking.roomId) || 0) + 1);
            }
        });
        return Array.from(usage.entries())
            .map(([roomId, value]) => ({
                label: state.rooms.find(r => r.id === roomId)?.name || 'Unknown',
                value
            }))
            .sort((a, b) => b.value - a.value);
    }, [filteredBookings, state.rooms]);
    
    const peakTimeData = useMemo(() => {
        const usage = new Array(24).fill(0);
        filteredBookings.forEach(booking => {
            if (booking.status === BookingStatus.APPROVED) {
                const startHour = dayjs(booking.start).hour();
                usage[startHour]++;
            }
        });
        return usage
            .map((value, hour) => ({ label: `${hour.toString().padStart(2, '0')}:00`, value }))
            .filter(item => item.value > 0)
            .sort((a, b) => b.value - a.value);
    }, [filteredBookings]);

    return (
        <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t.admin.reports}</h1>
                    <div className="flex items-center space-x-1 p-1 bg-gray-200 dark:bg-gray-700 rounded-lg">
                        <button onClick={() => setTimeRange('7d')} className={`px-3 py-1 text-sm rounded-md transition-colors ${timeRange === '7d' ? 'bg-white dark:bg-gray-800 shadow' : 'text-gray-600 dark:text-gray-300'}`}>7 Days</button>
                        <button onClick={() => setTimeRange('30d')} className={`px-3 py-1 text-sm rounded-md transition-colors ${timeRange === '30d' ? 'bg-white dark:bg-gray-800 shadow' : 'text-gray-600 dark:text-gray-300'}`}>30 Days</button>
                        <button onClick={() => setTimeRange('all')} className={`px-3 py-1 text-sm rounded-md transition-colors ${timeRange === 'all' ? 'bg-white dark:bg-gray-800 shadow' : 'text-gray-600 dark:text-gray-300'}`}>All Time</button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartCard title="Room Usage">
                    <BarChart data={roomUsageData} />
                </ChartCard>
                <ChartCard title="Peak Booking Times">
                     <BarChart data={peakTimeData} />
                </ChartCard>
            </div>
        </div>
    );
};

export default ReportsPage;
