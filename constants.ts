
import type { Room, Role, Equipment } from './types';
import { v4 as uuidv4 } from 'uuid';
import { RoomStatus } from './types';

export const APP_NAME = "ระบบจองห้องประชุม อบต.เวียง";

export const ROLES: Role[] = [
    'user',
    'staff',
    'admin',
    'developer',
    'executive',
] as Role[];

export const INITIAL_ROOMS: Room[] = [
  { id: uuidv4(), name: 'ห้องประชุม A', capacity: 12, amenities: ['โปรเจคเตอร์', 'ไวท์บอร์ด', 'วิดีโอคอนเฟอเรนซ์'], imageUrls: ['https://images.unsplash.com/photo-1556761175-5973dc0f32e7?q=80&w=2832&auto=format&fit=crop'], status: RoomStatus.AVAILABLE },
  { id: uuidv4(), name: 'ห้องประชุม B', capacity: 6, amenities: ['ไวท์บอร์ด', 'ทีวี'], imageUrls: ['https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2671&auto=format&fit=crop'], status: RoomStatus.AVAILABLE },
  { id: uuidv4(), name: 'ห้องทำงานส่วนตัว 1', capacity: 1, amenities: ['โต๊ะทำงาน', 'ปลั๊กไฟ'], imageUrls: ['https://images.unsplash.com/photo-1587019158091-1a103c4dd177?q=80&w=2671&auto=format&fit=crop'], status: RoomStatus.AVAILABLE },
  { id: uuidv4(), name: 'พื้นที่ประชุมเล็ก C', capacity: 4, amenities: ['ทีวี', 'ไวท์บอร์ด'], imageUrls: ['https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=2670&auto=format&fit=crop'], status: RoomStatus.AVAILABLE },
  { id: uuidv4(), name: 'ห้องผู้บริหาร', capacity: 8, amenities: ['โปรเจคเตอร์', 'วิดีโอคอนเฟอเรนซ์', 'เครื่องชงกาแฟ'], imageUrls: ['https://images.unsplash.com/photo-1600508774634-4e54626eda82?q=80&w=2670&auto=format&fit=crop'], status: RoomStatus.AVAILABLE },
];

export const INITIAL_EQUIPMENTS: Equipment[] = [
    { id: uuidv4(), name: 'โปรเจคเตอร์พกพา', quantity: 5 },
    { id: uuidv4(), name: 'ลำโพงสำหรับประชุม', quantity: 3 },
    { id: uuidv4(), name: 'ชุดสาย HDMI', quantity: 10 },
    { id: uuidv4(), name: 'เลเซอร์พอยเตอร์', quantity: 10 },
];