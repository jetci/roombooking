import React from 'react';
import { useAppContext } from '../../components/AppContext';
import dayjs from 'dayjs';

interface EmailTemplateProps {
    title: string;
    children: React.ReactNode;
}
const EmailTemplate: React.FC<EmailTemplateProps> = ({ title, children }) => {
    return (
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
            <div className="bg-gray-100 dark:bg-gray-900/50 p-4 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-800 dark:text-white">{title}</h3>
            </div>
            <div className="p-6 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                {children}
            </div>
        </div>
    );
};

const EmailPreviewPage: React.FC = () => {
    const { state, t } = useAppContext();
    const user = state.user || state.users.find(u => u.email === 'user@example.com') || state.users[0];
    const room = state.rooms[0];
    const booking = state.bookings[0];

    if (!user || !room || !booking) {
        return (
             <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                <p>Loading preview data...</p>
             </div>
        );
    }

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">{t.admin.emailTemplates}</h1>
            <div className="space-y-8">
                <EmailTemplate title="Booking Confirmation (อนุมัติการจอง)">
                    <p>เรียนคุณ {user.firstName},</p>
                    <p className="mt-2">คำขอจองห้องประชุมของคุณสำหรับ <strong>{room.name}</strong> ในวันที่ <strong>{dayjs(booking.start).format('D MMMM BBBB')}</strong> เวลา <strong>{dayjs(booking.start).format('HH:mm')} ถึง {dayjs(booking.end).format('HH:mm')}</strong> ได้รับการอนุมัติเรียบร้อยแล้ว</p>
                    <p className="mt-4">ขอขอบคุณที่ใช้บริการ</p>
                </EmailTemplate>
                
                <EmailTemplate title="Booking Rejection (ปฏิเสธการจอง)">
                     <p>เรียนคุณ {user.firstName},</p>
                    <p className="mt-2">เราเสียใจที่ต้องแจ้งให้ทราบว่าคำขอจองห้องประชุม <strong>{room.name}</strong> ของคุณในวันที่ <strong>{dayjs(booking.start).format('D MMMM BBBB')}</strong> ถูกปฏิเสธ</p>
                    <p className="mt-2"><strong>เหตุผล:</strong> ห้องถูกจองสำหรับกิจกรรมที่มีลำดับความสำคัญสูงกว่าในช่วงเวลาดังกล่าว</p>
                </EmailTemplate>

                <EmailTemplate title="Booking Cancellation (ยกเลิกการจอง)">
                    <p>เรียนคุณ {user.firstName},</p>
                    <p className="mt-2">อีเมลนี้เป็นการยืนยันว่าการจองห้องประชุม <strong>{room.name}</strong> ของคุณในวันที่ <strong>{dayjs(booking.start).format('D MMMM BBBB')}</strong> ได้ถูกยกเลิกตามคำขอเรียบร้อยแล้ว</p>
                </EmailTemplate>
            </div>
        </div>
    );
};

export default EmailPreviewPage;
