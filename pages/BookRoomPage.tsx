

import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../components/AppContext';
import { type Room, type Booking, BookingStatus, RoomStatus } from '../types';
import { v4 as uuidv4 } from 'uuid';
import dayjs, { type Dayjs } from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
// FIX: Removed direct import of 'lang' to use context-based translations.

dayjs.extend(isBetween);

type BookingMode = 'single' | 'recurring';
type ReviewItem = {
    key: string; // use uuid for stable key in react list
    date: Dayjs;
    start: string;
    end: string;
};

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
);

const BookRoomPage: React.FC = () => {
    // FIX: Get translation function 't' from context.
    const { state, dispatch, t } = useAppContext();
    const navigate = useNavigate();

    // Step and Flow Management
    const [step, setStep] = useState(1);
    const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs().startOf('day'));
    const [bookingMode, setBookingMode] = useState<BookingMode>('single');
    const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

    // Booking Details State
    const [startTime, setStartTime] = useState<string>('');
    const [endTime, setEndTime] = useState<string>('');
    const [title, setTitle] = useState('');
    
    // Recurring Booking State
    const [selectedDates, setSelectedDates] = useState<Dayjs[]>([]);
    const [reviewItems, setReviewItems] = useState<ReviewItem[]>([]);
    
    useEffect(() => {
        if (!state.user) {
            navigate('/login');
        }
    }, [state.user, navigate]);

    // --- State Resets on Flow Change ---
    const resetBookingDetails = () => {
        setSelectedRoom(null);
        setStartTime('');
        setEndTime('');
        setTitle('');
        setSelectedDates([]);
        setReviewItems([]);
    };
    
    // --- Step Navigation ---
    const nextStep = () => setStep(s => s + 1);
    const prevStep = () => setStep(s => s - 1);
    const goToStep = (s: number) => {
        // When going back, reset subsequent state
        if (s < 2) resetBookingDetails();
        setStep(s);
    };

    // --- Memoized Availability Calculations ---
    const roomAvailability = useMemo(() => {
        if (!selectedDate) return new Map<string, boolean>();
        
        const availabilityMap = new Map<string, boolean>();
        state.rooms.forEach(room => {
            const { availableStartTimes } = getAvailableTimesForDate(selectedDate, room, state.bookings);
            availabilityMap.set(room.id, availableStartTimes.length > 0);
        });
        return availabilityMap;
    }, [selectedDate, state.rooms, state.bookings]);

    const singleBookingTimes = useMemo(() => {
        if (step < 3 || bookingMode !== 'single' || !selectedRoom) return { availableStartTimes: [], availableEndTimes: new Map() };
        return getAvailableTimesForDate(selectedDate, selectedRoom, state.bookings);
    }, [step, bookingMode, selectedDate, selectedRoom, state.bookings]);
    
    const recurringTimeSlots = useMemo(() => {
        const allSlots: Dayjs[] = [];
        const baseDate = dayjs().startOf('day');
        for (let i = 8; i <= 17; i++) {
            allSlots.push(baseDate.hour(i).minute(0));
            allSlots.push(baseDate.hour(i).minute(30));
        }
        
        const endTimesMap = new Map<string, Dayjs[]>();
        allSlots.forEach(startSlot => {
            const maxEndTime = baseDate.hour(18).minute(0);
            const validEndTimes: Dayjs[] = [];
            let potentialEndTime = startSlot.add(30, 'minutes');
            while (potentialEndTime.isBefore(maxEndTime) || potentialEndTime.isSame(maxEndTime)) {
                validEndTimes.push(potentialEndTime);
                potentialEndTime = potentialEndTime.add(30, 'minutes');
            }
            endTimesMap.set(startSlot.format('HH:mm'), validEndTimes);
        });
        return { availableStartTimes: allSlots, availableEndTimes: endTimesMap };
    }, []);

    // --- Submission Logic ---
    const handleSubmit = () => {
        if (!selectedRoom || !title || !state.user) return;

        if (bookingMode === 'single') {
            const startDateTime = dayjs(`${selectedDate.format('YYYY-MM-DD')}T${startTime}`);
            const endDateTime = dayjs(`${selectedDate.format('YYYY-MM-DD')}T${endTime}`);
            const newBooking: Booking = {
                id: uuidv4(),
                userId: state.user.id,
                roomId: selectedRoom.id,
                title,
                start: startDateTime.toISOString(),
                end: endDateTime.toISOString(),
                status: state.user.role === 'admin' ? BookingStatus.APPROVED : BookingStatus.PENDING,
            };
            dispatch({ type: 'ADD_BOOKING', payload: newBooking });
            dispatch({ type: 'ADD_NOTIFICATION', payload: { message: t.notifications.bookingSubmitted, type: 'success' } });
            navigate('/my-bookings');

        } else { // Recurring
            const newBookings: Booking[] = reviewItems.map(item => {
                const startDateTime = item.date.hour(parseInt(item.start.split(':')[0])).minute(parseInt(item.start.split(':')[1]));
                const endDateTime = item.date.hour(parseInt(item.end.split(':')[0])).minute(parseInt(item.end.split(':')[1]));
                return {
                    id: uuidv4(),
                    userId: state.user!.id,
                    roomId: selectedRoom!.id,
                    title,
                    start: startDateTime.toISOString(),
                    end: endDateTime.toISOString(),
                    status: state.user!.role === 'admin' ? BookingStatus.APPROVED : BookingStatus.PENDING,
                };
            });
            dispatch({ type: 'ADD_MULTIPLE_BOOKINGS', payload: newBookings });
            navigate('/my-bookings');
        }
    };
    
    // --- Render Steps ---
    const renderStepContent = () => {
        switch (step) {
            case 1: // Select Date
                return (
                    <div>
                        <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">{t.bookRoomPage.step1_date}</h2>
                         <div className="flex flex-col sm:flex-row gap-8 items-center">
                            <div className="w-full sm:max-w-sm">
                                <CalendarPicker selectedDate={selectedDate} onDateSelect={setSelectedDate} />
                            </div>
                             <div className="flex-grow flex flex-col justify-center items-center sm:items-start text-center sm:text-left">
                                 <p className="text-lg font-medium text-gray-700 dark:text-gray-300">{t.bookRoomPage.selectedDate}</p>
                                 <p className="text-4xl font-bold text-primary-600 dark:text-primary-400 my-2">{selectedDate.format('D MMMM BBBB')}</p>
                                <button onClick={nextStep} className="mt-6 px-8 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 w-full sm:w-auto text-lg shadow-lg hover:shadow-primary-500/30 transition-all">
                                     {t.general.next}
                                 </button>
                             </div>
                         </div>
                     </div>
                 );
            case 2: // Select Mode & Room
                return (
                    <div>
                        <h2 className="text-2xl font-bold mb-1 text-gray-800 dark:text-white">{t.bookRoomPage.step2_mode_room}</h2>
                        <p className="text-gray-500 dark:text-gray-400 mb-4">{selectedDate.format('D MMMM BBBB')}</p>
                        <button onClick={() => goToStep(1)} className="text-sm text-primary-600 hover:underline mb-4">&larr; {t.bookRoomPage.changeDate}</button>
                        
                        <div className="flex items-center space-x-2 p-1 bg-gray-200 dark:bg-gray-700 rounded-lg my-4 max-w-xs">
                            <button onClick={() => setBookingMode('single')} className={`flex-1 px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${bookingMode === 'single' ? 'bg-white dark:bg-gray-800 shadow' : ''}`}>{t.bookRoomPage.singleMode}</button>
                            <button onClick={() => setBookingMode('recurring')} className={`flex-1 px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${bookingMode === 'recurring' ? 'bg-white dark:bg-gray-800 shadow' : ''}`}>{t.bookRoomPage.recurringMode}</button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                           {state.rooms.map(room => {
                               const isGenerallyAvailable = room.status === RoomStatus.AVAILABLE;
                               const isAvailableOnDate = roomAvailability.get(room.id) ?? false;
                               const isBookable = isGenerallyAvailable && isAvailableOnDate;
                               return (
                                   <button key={room.id} onClick={() => { 
                                       setSelectedRoom(room); 
                                       if (bookingMode === 'recurring') setSelectedDates([selectedDate]);
                                       nextStep(); 
                                   }}
                                       className={`p-4 border rounded-xl text-left transition-all duration-200 relative ${!isBookable ? 'bg-gray-100 dark:bg-gray-800 opacity-60 cursor-not-allowed' : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-primary-500 hover:shadow-lg'}`}
                                       disabled={!isBookable}>
                                       <h3 className="font-bold text-lg text-gray-800 dark:text-white">{room.name}</h3>
                                       <p className="text-sm text-gray-500 dark:text-gray-400">{t.roomsPage.capacity}: {room.capacity}</p>
                                       {!isGenerallyAvailable && <p className="text-sm text-red-500 font-semibold mt-1">{t.roomStatus[room.status]}</p>}
                                       {isGenerallyAvailable && !isAvailableOnDate && <p className="text-sm text-red-500 font-semibold mt-1">{t.bookRoomPage.roomIsFull}</p>}
                                   </button>
                               )
                           })}
                        </div>
                    </div>
                );
            case 3:
                if (bookingMode === 'single') { // Single - Select Time
                    const { availableStartTimes, availableEndTimes } = singleBookingTimes;
                    const endTimesForSelectedStart = availableEndTimes.get(startTime) || [];

                    return (
                        <div>
                             <h2 className="text-2xl font-bold mb-1 text-gray-800 dark:text-white">{t.bookRoomPage.step3_time}</h2>
                             <p className="text-gray-500 dark:text-gray-400 mb-4">{selectedRoom?.name}</p>
                             <button onClick={() => goToStep(2)} className="text-sm text-primary-600 hover:underline mb-4">&larr; {t.bookRoomPage.changeRoom}</button>
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                 <div>
                                    <label htmlFor="startTime" className="block text-sm font-medium mb-1">{t.bookRoomPage.startTime}</label>
                                     <select id="startTime" value={startTime} onChange={e => { setStartTime(e.target.value); setEndTime(''); }} className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600">
                                         <option value="" disabled>-- {t.general.select} --</option>
                                         {availableStartTimes.map(time => <option key={time.toISOString()} value={time.format('HH:mm')}>{time.format('HH:mm')}</option>)}
                                     </select>
                                 </div>
                                 <div>
                                    <label htmlFor="endTime" className="block text-sm font-medium mb-1">{t.bookRoomPage.endTime}</label>
                                     <select id="endTime" value={endTime} onChange={e => setEndTime(e.target.value)} disabled={!startTime} className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 disabled:opacity-50">
                                         <option value="" disabled>-- {t.general.select} --</option>
                                         {endTimesForSelectedStart.map(time => <option key={time.toISOString()} value={time.format('HH:mm')}>{time.format('HH:mm')}</option>)}
                                     </select>
                                 </div>
                             </div>
                             {availableStartTimes.length === 0 && <p className="col-span-full text-center text-gray-500 dark:text-gray-400 py-4">{t.bookRoomPage.noSlots}</p>}
                              <div className="flex justify-between items-center mt-8">
                                <button onClick={prevStep} className="px-6 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600">{t.general.back}</button>
                                <button onClick={nextStep} disabled={!startTime || !endTime} className="px-8 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 disabled:bg-gray-400">
                                     {t.general.next}
                                 </button>
                             </div>
                         </div>
                    );
                } else { // Recurring - Select Dates
                    const { availableStartTimes: defaultStartTimes, availableEndTimes: defaultEndTimes } = recurringTimeSlots;
                    const endTimesForDefaultStart = defaultEndTimes.get(startTime) || [];

                    const handleDateToggle = (date: Dayjs) => {
                        setSelectedDates(prev => {
                            const exists = prev.some(d => d.isSame(date, 'day'));
                            if (exists) {
                                return prev.filter(d => !d.isSame(date, 'day'));
                            } else {
                                return [...prev, date].sort((a,b) => a.valueOf() - b.valueOf());
                            }
                        });
                    };

                    const handleAutoSelectWeekly = () => {
                        if (selectedDates.length === 0) {
                            dispatch({ type: 'ADD_NOTIFICATION', payload: { message: t.notifications.selectStartDate, type: 'info' } });
                            return;
                        }
                        const firstDate = selectedDates[0];
                        const datesToAdd = [];
                        for (let i = 1; i < 4; i++) {
                            datesToAdd.push(firstDate.add(i, 'week'));
                        }
                        const allDates = [...selectedDates, ...datesToAdd];
                        const uniqueDates = Array.from(new Set(allDates.map(d => d.format('YYYY-MM-DD')))).map(ds => dayjs(ds));
                        setSelectedDates(uniqueDates.sort((a,b) => a.valueOf() - b.valueOf()));
                    };

                    return (
                        <div>
                            <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">{t.bookRoomPage.step3_dates}</h2>
                            <button onClick={() => goToStep(2)} className="text-sm text-primary-600 hover:underline mb-4">&larr; {t.bookRoomPage.changeRoom}</button>
                            
                            <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700/50 mb-6 space-y-4">
                                <h3 className="font-semibold">{t.bookRoomPage.recurringSteps.setDefaultTime}</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-1">{t.bookRoomPage.startTime}</label>
                                        <select value={startTime} onChange={e => { setStartTime(e.target.value); setEndTime(''); }} className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600">
                                            <option value="" disabled>-- {t.general.select} --</option>
                                            {defaultStartTimes.map(time => <option key={time.toISOString()} value={time.format('HH:mm')}>{time.format('HH:mm')}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">{t.bookRoomPage.endTime}</label>
                                        <select value={endTime} onChange={e => setEndTime(e.target.value)} disabled={!startTime} className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 disabled:opacity-50">
                                            <option value="" disabled>-- {t.general.select} --</option>
                                            {endTimesForDefaultStart.map(time => <option key={time.toISOString()} value={time.format('HH:mm')}>{time.format('HH:mm')}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex flex-col sm:flex-row gap-8">
                                <div className="w-full sm:max-w-sm">
                                    <MultiDateCalendar selectedDates={selectedDates} onDateToggle={handleDateToggle} room={selectedRoom!} defaultStartTime={startTime} defaultEndTime={endTime} />
                                </div>
                                <div className="flex-grow">
                                    <h3 className="font-semibold">{t.bookRoomPage.recurringSteps.selectedDays} ({selectedDates.length})</h3>
                                    <div className="mt-2 space-y-1 max-h-48 overflow-y-auto bg-gray-50 dark:bg-gray-700/50 p-2 rounded-md">
                                        {selectedDates.map(d => <div key={d.toString()}>{d.format('dddd, D MMMM BBBB')}</div>)}
                                    </div>
                                    <button onClick={handleAutoSelectWeekly} disabled={!startTime || !endTime} className="mt-4 w-full text-sm p-2 bg-primary-100 text-primary-800 dark:bg-primary-900/50 dark:text-primary-300 rounded-lg hover:bg-primary-200 disabled:opacity-50">
                                        {t.bookRoomPage.recurringSteps.autoSelect}
                                    </button>
                                     <div className="flex justify-between items-center mt-8">
                                        <button onClick={prevStep} className="px-6 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600">{t.general.back}</button>
                                        <button onClick={() => {
                                            setReviewItems(selectedDates.map(date => ({ key: uuidv4(), date, start: startTime, end: endTime })));
                                            nextStep();
                                        }} disabled={selectedDates.length === 0 || !startTime || !endTime} className="px-8 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 disabled:bg-gray-400">
                                            {t.general.next}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                }
            case 4:
                if (bookingMode === 'single') { // Single - Confirm
                    return (
                        <div>
                             <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">{t.bookRoomPage.step4_details}</h2>
                             <div className="space-y-4 p-6 bg-gray-50 dark:bg-gray-700/50 rounded-xl border dark:border-gray-600">
                                <div className="space-y-2">
                                    <p className="text-lg"><strong>{t.ai.room}:</strong> {selectedRoom?.name}</p>
                                     <p className="text-lg"><strong>{t.bookRoomPage.date}:</strong> {selectedDate.format('dddd, D MMMM YYYY')}</p>
                                     <p className="text-lg"><strong>{t.bookRoomPage.time}:</strong> {startTime} - {endTime}</p>
                                </div>
                                <div className="pt-4">
                                    <input type="text" value={title} onChange={e => setTitle(e.target.value)} required placeholder={`${t.bookingModal.meetingTitle}...`}
                                        className="block w-full text-lg p-4 rounded-xl border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-800 dark:border-gray-600"/>
                                </div>
                             </div>
                             <div className="flex justify-between items-center mt-8">
                                <button onClick={prevStep} className="px-6 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600">{t.general.back}</button>
                                <button onClick={handleSubmit} disabled={!title} className="px-6 py-2.5 bg-primary-600 text-white font-semibold rounded-lg disabled:bg-gray-400 hover:bg-primary-700 transition-colors">{t.bookRoomPage.submitRequest}</button>
                             </div>
                         </div>
                    );
                } else { // Recurring - Review
                    return <ReviewAndEditTable reviewItems={reviewItems} setReviewItems={setReviewItems} room={selectedRoom!} onBack={prevStep} onNext={nextStep} />;
                }
            case 5: // Recurring - Confirm
                return (
                    <div>
                         <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">{t.bookRoomPage.step5_confirm}</h2>
                         <div className="space-y-4 p-6 bg-gray-50 dark:bg-gray-700/50 rounded-xl border dark:border-gray-600">
                             <p className="text-lg"><strong>{t.ai.room}:</strong> {selectedRoom?.name}</p>
                             <p className="text-lg"><strong>{t.bookRoomPage.recurringSteps.selectedDays}:</strong> {reviewItems.length} {t.general.days}</p>
                             <div className="pt-4">
                                 <input type="text" value={title} onChange={e => setTitle(e.target.value)} required placeholder={`${t.bookingModal.meetingTitle}...`}
                                     className="block w-full text-lg p-4 rounded-xl border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-800 dark:border-gray-600"/>
                             </div>
                         </div>
                         <div className="flex justify-between items-center mt-8">
                            <button onClick={prevStep} className="px-6 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600">{t.general.back}</button>
                            <button onClick={handleSubmit} disabled={!title || reviewItems.length === 0} className="px-6 py-2.5 bg-primary-600 text-white font-semibold rounded-lg disabled:bg-gray-400 hover:bg-primary-700 transition-colors">{t.bookRoomPage.submitRequest}</button>
                         </div>
                    </div>
                );
            default: return null;
        }
    };
    
    if (!state.user) return null;

    return (
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            <div className="bg-white dark:bg-gray-800/50 p-6 sm:p-8 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-8 tracking-tight">{t.bookRoomPage.title}</h1>
                <div>
                    {renderStepContent()}
                </div>
            </div>
        </main>
    );
};

// --- Helper Components for BookRoomPage ---

const CalendarPicker: React.FC<{ selectedDate: Dayjs; onDateSelect: (date: Dayjs) => void; }> = ({ selectedDate, onDateSelect }) => {
    const [calendarMonth, setCalendarMonth] = useState(selectedDate.startOf('month'));
    const today = dayjs().startOf('day');
    const days = useMemo(() => {
        const startOfMonth = calendarMonth.startOf('month');
        const endOfMonth = calendarMonth.endOf('month');
        const startDate = startOfMonth.startOf('week');
        const endDate = endOfMonth.endOf('week');
        const daysArray = [];
        let day = startDate;
        while (day.isSameOrBefore(endDate, 'day')) {
            daysArray.push(day);
            day = day.add(1, 'day');
        }
        return daysArray;
    }, [calendarMonth]);

    return (
        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <div className="flex justify-between items-center mb-4">
                <button onClick={() => setCalendarMonth(m => m.subtract(1, 'month'))} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Previous month">&lt;</button>
                <h3 className="text-lg font-semibold">{calendarMonth.format('MMMM BBBB')}</h3>
                <button onClick={() => setCalendarMonth(m => m.add(1, 'month'))} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Next month">&gt;</button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs text-gray-500 dark:text-gray-400 mb-2">
                {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map(d => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1 justify-items-center">
                {days.map(d => {
                    const isCurrentMonth = d.isSame(calendarMonth, 'month');
                    const isSelected = d.isSame(selectedDate, 'day');
                    const isToday = d.isSame(today, 'day');
                    const isPast = d.isBefore(today, 'day');

                    const buttonClasses = `w-10 h-10 rounded-full flex items-center justify-center text-sm transition-colors ${isPast ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed' : 'hover:bg-gray-200 dark:hover:bg-gray-700'} ${!isCurrentMonth && !isPast ? 'text-gray-400 dark:text-gray-500' : ''} ${isToday && !isSelected ? 'border-2 border-primary-500' : ''} ${isSelected ? 'bg-primary-600 text-white hover:bg-primary-700' : ''}`;
                    return <button key={d.toString()} onClick={() => !isPast && onDateSelect(d)} disabled={isPast} className={buttonClasses}>{d.format('D')}</button>;
                })}
            </div>
        </div>
    );
};

const MultiDateCalendar: React.FC<{ selectedDates: Dayjs[], onDateToggle: (date: Dayjs) => void, room: Room, defaultStartTime: string, defaultEndTime: string }> = ({ selectedDates, onDateToggle, room, defaultStartTime, defaultEndTime }) => {
    const { state } = useAppContext();
    const [calendarMonth, setCalendarMonth] = useState(dayjs().startOf('month'));
    const today = dayjs().startOf('day');

    const dayInfo = useMemo(() => {
        if (!defaultStartTime || !defaultEndTime) return new Map();

        const info = new Map<string, { isConflicting: boolean }>();
        const startOfMonth = calendarMonth.startOf('month');
        const endOfMonth = calendarMonth.endOf('month');
        let day = startOfMonth.startOf('week');
        while (day.isSameOrBefore(endOfMonth.endOf('week'))) {
            const dateKey = day.format('YYYY-MM-DD');
            const startDateTime = day.hour(parseInt(defaultStartTime.split(':')[0])).minute(parseInt(defaultStartTime.split(':')[1]));
            const endDateTime = day.hour(parseInt(defaultEndTime.split(':')[0])).minute(parseInt(defaultEndTime.split(':')[1]));

            const isConflicting = state.bookings.some(b => 
                b.roomId === room.id &&
                (b.status === BookingStatus.APPROVED || b.status === BookingStatus.PENDING) &&
                startDateTime.isBefore(dayjs(b.end)) &&
                endDateTime.isAfter(dayjs(b.start))
            );
            info.set(dateKey, { isConflicting });
            day = day.add(1, 'day');
        }
        return info;
    }, [calendarMonth, state.bookings, room, defaultStartTime, defaultEndTime]);

    const days = useMemo(() => {
        const daysArray = [];
        let day = calendarMonth.startOf('month').startOf('week');
        const endDate = calendarMonth.endOf('month').endOf('week');
        while (day.isSameOrBefore(endDate)) {
            daysArray.push(day);
            day = day.add(1, 'day');
        }
        return daysArray;
    }, [calendarMonth]);
    
    return (
        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <div className="flex justify-between items-center mb-4">
                <button onClick={() => setCalendarMonth(m => m.subtract(1, 'month'))} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">&lt;</button>
                <h3 className="text-lg font-semibold">{calendarMonth.format('MMMM BBBB')}</h3>
                <button onClick={() => setCalendarMonth(m => m.add(1, 'month'))} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">&gt;</button>
            </div>
             <div className="grid grid-cols-7 gap-1 text-center text-xs text-gray-500 dark:text-gray-400 mb-2">
                {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map(d => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1 justify-items-center">
                {days.map(d => {
                    const dateInfo = dayInfo.get(d.format('YYYY-MM-DD'));
                    const isSelected = selectedDates.some(sd => sd.isSame(d, 'day'));
                    const isPast = d.isBefore(today);
                    const isConflicting = dateInfo?.isConflicting || false;
                    const isDisabled = isPast || isConflicting;
                    const buttonClasses = `w-10 h-10 rounded-full flex items-center justify-center text-sm transition-colors relative ${isSelected ? 'bg-primary-600 text-white hover:bg-primary-700' : ''} ${isDisabled ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed bg-gray-200 dark:bg-gray-700/50 line-through' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`;
                    return <button key={d.toString()} onClick={() => !isDisabled && onDateToggle(d)} disabled={isDisabled} className={buttonClasses}>{d.format('D')}</button>;
                })}
            </div>
        </div>
    );
};

const ReviewAndEditTable: React.FC<{
    reviewItems: ReviewItem[],
    setReviewItems: React.Dispatch<React.SetStateAction<ReviewItem[]>>,
    room: Room,
    onBack: () => void,
    onNext: () => void,
}> = ({ reviewItems, setReviewItems, room, onBack, onNext }) => {
    
    const { state, t } = useAppContext();
    
    const handleItemChange = (key: string, field: 'start' | 'end', value: string) => {
        setReviewItems(prev => prev.map(item => {
            if (item.key === key) {
                const updatedItem = { ...item, [field]: value };
                // If start time changes, reset end time if it's no longer valid
                if (field === 'start') {
                     const { availableEndTimes } = getAvailableTimesForDate(item.date, room, state.bookings);
                     const endTimesForNewStart = availableEndTimes.get(value) || [];
                     if (!endTimesForNewStart.some(et => et.format('HH:mm') === updatedItem.end)) {
                         updatedItem.end = '';
                     }
                }
                return updatedItem;
            }
            return item;
        }));
    };

    const handleItemDelete = (key: string) => {
        setReviewItems(prev => prev.filter(item => item.key !== key));
    };

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">{t.bookRoomPage.step4_review}</h2>
            <button onClick={onBack} className="text-sm text-primary-600 hover:underline mb-4">&larr; {t.bookRoomPage.recurringSteps.backToDateSelect}</button>
            <div className="space-y-4 p-6 bg-gray-50 dark:bg-gray-700/50 rounded-xl border dark:border-gray-600">
                <div className="overflow-x-auto">
                     <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-100 dark:bg-gray-700">
                            <tr>
                                <th className="px-4 py-2 text-left text-xs font-medium uppercase">{t.bookRoomPage.date}</th>
                                <th className="px-4 py-2 text-left text-xs font-medium uppercase">{t.bookRoomPage.startTime}</th>
                                <th className="px-4 py-2 text-left text-xs font-medium uppercase">{t.bookRoomPage.endTime}</th>
                                <th className="px-4 py-2 text-left text-xs font-medium uppercase"></th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                           {reviewItems.map(item => {
                                const { availableStartTimes, availableEndTimes } = getAvailableTimesForDate(item.date, room, state.bookings);
                                const endTimesForSelectedStart = availableEndTimes.get(item.start) || [];
                               return (
                                <tr key={item.key}>
                                    <td className="px-4 py-2 text-sm">{item.date.format('D MMM YYYY')}</td>
                                    <td className="px-4 py-2">
                                        <select value={item.start} onChange={e => handleItemChange(item.key, 'start', e.target.value)} className="w-full p-1 text-sm border rounded-md dark:bg-gray-900 dark:border-gray-600">
                                            {availableStartTimes.map(time => <option key={time.toISOString()} value={time.format('HH:mm')}>{time.format('HH:mm')}</option>)}
                                        </select>
                                    </td>
                                    <td className="px-4 py-2">
                                         <select value={item.end} onChange={e => handleItemChange(item.key, 'end', e.target.value)} disabled={!item.start} className="w-full p-1 text-sm border rounded-md dark:bg-gray-900 dark:border-gray-600 disabled:opacity-50">
                                            <option value="" disabled>-- {t.general.select} --</option>
                                            {endTimesForSelectedStart.map(time => <option key={time.toISOString()} value={time.format('HH:mm')}>{time.format('HH:mm')}</option>)}
                                        </select>
                                    </td>
                                    <td className="px-4 py-2 text-right">
                                        <button onClick={() => handleItemDelete(item.key)} className="text-red-500 hover:text-red-700"><TrashIcon /></button>
                                    </td>
                                </tr>
                               )
                           })}
                        </tbody>
                    </table>
                </div>
            </div>
             <div className="flex justify-between items-center mt-8">
                <button onClick={onBack} className="px-6 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600">{t.general.back}</button>
                <button onClick={onNext} disabled={reviewItems.length === 0 || reviewItems.some(i => !i.start || !i.end)} className="px-8 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 disabled:bg-gray-400">
                    {t.general.next}
                </button>
            </div>
        </div>
    );
};

// Helper function needs to be outside component to be used by the table helper
const getAvailableTimesForDate = (date: Dayjs, room: Room, bookings: Booking[]) => {
    const roomBookings = bookings.filter(b => 
        b.roomId === room.id && 
        dayjs(b.start).isSame(date, 'day') &&
        (b.status === BookingStatus.APPROVED || b.status === BookingStatus.PENDING))
        .sort((a,b) => dayjs(a.start).valueOf() - dayjs(b.start).valueOf());

    const allSlots: Dayjs[] = [];
    for (let i = 8; i <= 17; i++) {
        allSlots.push(date.hour(i).minute(0));
        allSlots.push(date.hour(i).minute(30));
    }

    const availableStartTimes = allSlots.filter(slot => {
        if (date.isSame(dayjs(), 'day') && slot.isBefore(dayjs())) return false;
        const isBooked = roomBookings.some(b => slot.isBetween(dayjs(b.start), dayjs(b.end), 'minute', '[)'));
        return !isBooked;
    });
    
    const availableEndTimes = new Map<string, Dayjs[]>();
    availableStartTimes.forEach(startSlot => {
        const nextBooking = roomBookings.find(b => dayjs(b.start).isAfter(startSlot));
        const maxEndTime = nextBooking ? dayjs(nextBooking.start) : date.hour(18).minute(0);
        
        const validEndTimes = [];
        let potentialEndTime = startSlot.add(30, 'minutes');
        while(potentialEndTime.isBefore(maxEndTime) || potentialEndTime.isSame(maxEndTime)) {
            validEndTimes.push(potentialEndTime);
            potentialEndTime = potentialEndTime.add(30, 'minutes');
        }
        availableEndTimes.set(startSlot.format('HH:mm'), validEndTimes);
    });

    return { availableStartTimes, availableEndTimes };
};


export default BookRoomPage;
