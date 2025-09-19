import type { User, Room, Booking, Equipment, Announcement } from './types';
import { INITIAL_ROOMS, INITIAL_EQUIPMENTS } from './constants';
import { Role, BookingStatus } from './types';
import { v4 as uuidv4 } from 'uuid';

const USERS_KEY = 'booking_app_users';
const ROOMS_KEY = 'booking_app_rooms';
const BOOKINGS_KEY = 'booking_app_bookings';
const EQUIPMENTS_KEY = 'booking_app_equipments';
const ANNOUNCEMENTS_KEY = 'booking_app_announcements';
const THEME_KEY = 'booking_app_theme';
const LOGO_KEY = 'booking_app_logo';
const LANG_KEY = 'booking_app_language';


// Language Utilities
export const getStoredLang = (): 'th' | 'en' => {
  const lang = localStorage.getItem(LANG_KEY);
  return lang === 'en' ? 'en' : 'th';
};

export const saveStoredLang = (lang: 'th' | 'en'): void => {
  localStorage.setItem(LANG_KEY, lang);
};


// User Utilities
export const getStoredUsers = (): User[] => {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
};

export const saveStoredUsers = (users: User[]): void => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// Room Utilities
export const getStoredRooms = (): Room[] => {
  const rooms = localStorage.getItem(ROOMS_KEY);
  if (!rooms) {
    saveStoredRooms(INITIAL_ROOMS);
    return INITIAL_ROOMS;
  }
  return JSON.parse(rooms);
};

export const saveStoredRooms = (rooms: Room[]): void => {
  localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
};

// Booking Utilities
export const getStoredBookings = (): Booking[] => {
  const bookings = localStorage.getItem(BOOKINGS_KEY);
  return bookings ? JSON.parse(bookings) : [];
};

export const saveStoredBookings = (bookings: Booking[]): void => {
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
};

// Equipment Utilities
export const getStoredEquipments = (): Equipment[] => {
  const equipments = localStorage.getItem(EQUIPMENTS_KEY);
  if (!equipments) {
    saveStoredEquipments(INITIAL_EQUIPMENTS);
    return INITIAL_EQUIPMENTS;
  }
  return JSON.parse(equipments);
};

export const saveStoredEquipments = (equipments: Equipment[]): void => {
  localStorage.setItem(EQUIPMENTS_KEY, JSON.stringify(equipments));
};

// Announcement Utilities
export const getStoredAnnouncements = (): Announcement[] => {
  const announcements = localStorage.getItem(ANNOUNCEMENTS_KEY);
  return announcements ? JSON.parse(announcements) : [];
};

export const saveStoredAnnouncements = (announcements: Announcement[]): void => {
  localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(announcements));
};


// Theme Utilities
export const getStoredTheme = (): 'light' | 'dark' => {
    const theme = localStorage.getItem(THEME_KEY);
    return theme === 'dark' ? 'dark' : 'light';
}

export const saveStoredTheme = (theme: 'light' | 'dark'): void => {
    localStorage.setItem(THEME_KEY, theme);
}

// Logo Utilities
export const getStoredLogo = (): string | null => {
    return localStorage.getItem(LOGO_KEY);
};

export const saveStoredLogo = (logoBase64: string): void => {
    localStorage.setItem(LOGO_KEY, logoBase64);
};

export const removeStoredLogo = (): void => {
    localStorage.removeItem(LOGO_KEY);
};


// Seeding initial data
export const seedInitialData = (): void => {
    const users = getStoredUsers();
    if (users.length === 0) {
        const initialUsers: User[] = [
            { id: uuidv4(), firstName: 'Admin', lastName: 'User', organization: 'Default Org', phone: '0812345678', email: 'admin@example.com', password: 'password', role: Role.ADMIN, isVerified: true },
            { id: uuidv4(), firstName: 'Staff', lastName: 'User', organization: 'Default Org', phone: '0812345679', email: 'staff@example.com', password: 'password', role: Role.STAFF, isVerified: true },
            { id: uuidv4(), firstName: 'Regular', lastName: 'User', organization: 'Default Org', phone: '0812345681', email: 'user@example.com', password: 'password', role: Role.USER, isVerified: true },
            { id: uuidv4(), firstName: 'Developer', lastName: 'Account', organization: 'System', phone: 'N/A', email: 'jetci.jm@gmail.com', password: 'g0KEk,^],k;yo', role: Role.DEVELOPER, isVerified: true },
        ];
        saveStoredUsers(initialUsers);
    }

    getStoredRooms(); // This will initialize rooms if they don't exist
    getStoredEquipments(); // This will initialize equipment if it doesn't exist

    // Seed initial announcements
    const announcements = getStoredAnnouncements();
    if (announcements.length === 0) {
        const initialAnnouncements: Announcement[] = [
            { id: uuidv4(), title: 'New Executive Suite Available', content: 'We are pleased to announce the opening of our new <b>Executive Suite</b>, equipped with state-of-the-art video conferencing and a coffee machine. Available for booking now!', date: '2024-07-20T10:00:00.000Z', imageUrl: 'https://images.unsplash.com/photo-1600508774634-4e54626eda82?q=80&w=2670&auto=format&fit=crop' },
            { id: uuidv4(), title: 'System Maintenance Scheduled', content: 'Please be aware that the booking system will be down for scheduled maintenance on <ul><li>Sunday from 2:00 AM to 4:00 AM.</li></ul>', date: '2024-07-18T10:00:00.000Z' },
            { id: uuidv4(), title: 'Booking Policy Update', content: 'Effective August 1st, all meeting rooms must be booked at least <i>24 hours</i> in advance. Same-day bookings will require admin approval.', date: '2024-07-15T10:00:00.000Z' },
        ];
        saveStoredAnnouncements(initialAnnouncements);
    }
    
    // Add a sample pending booking if none exist
    const bookings = getStoredBookings();
    if (bookings.length === 0) {
        const allUsers = getStoredUsers();
        const allRooms = getStoredRooms();
        const regularUser = allUsers.find(u => u.email === 'user@example.com');
        const firstRoom = allRooms.length > 0 ? allRooms[0] : null;

        if (regularUser && firstRoom) {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            
            tomorrow.setHours(10, 0, 0, 0);
            const startTime = tomorrow.toISOString();

            tomorrow.setHours(11, 0, 0, 0);
            const endTime = tomorrow.toISOString();

            const exampleBooking: Booking = {
                id: uuidv4(),
                userId: regularUser.id,
                roomId: firstRoom.id,
                title: 'Project Kick-off (Sample)',
                start: startTime,
                end: endTime,
                status: BookingStatus.PENDING,
            };
            saveStoredBookings([exampleBooking]);
        }
    }
};