export enum Role {
  USER = 'user',
  STAFF = 'staff',
  ADMIN = 'admin',
  DEVELOPER = 'developer',
  EXECUTIVE = 'executive',
}

export enum RoomStatus {
  AVAILABLE = 'available',
  UNAVAILABLE = 'unavailable',
  MAINTENANCE = 'maintenance',
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  organization: string;
  phone: string;
  email: string;
  password?: string; // Should be handled securely in a real app
  role: Role;
  isVerified: boolean;
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  amenities: string[];
  imageUrls: string[];
  status: RoomStatus;
}

export interface Equipment {
  id: string;
  name: string;
  quantity: number;
}

export interface Announcement {
  id: string;
  title: string;
  content: string; // Can contain basic HTML
  date: string; // ISO String
  imageUrl?: string; // Optional Base64 image URL
}

export enum BookingStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

export interface Booking {
  id: string;
  userId: string;
  roomId: string;
  title: string;
  start: string; // ISO String
  end: string; // ISO String
  status: BookingStatus;
  rejectionReason?: string;
  recurrenceId?: string;
  equipment?: { id: string; name: string; quantity: number }[];
}

export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

// Context API Types
export interface AppState {
  isAuthenticated: boolean;
  user: User | null; // For backward compatibility
  currentUser: User | null; // Current authenticated user from API
  users: User[];
  rooms: Room[];
  bookings: Booking[];
  equipments: Equipment[];
  announcements: Announcement[];
  theme: 'light' | 'dark';
  language: 'th' | 'en';
  orgLogo: string | null;
  notifications: Notification[];
}

export type AppAction =
  | { type: 'INITIALIZE_STATE' }
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'SET_CURRENT_USER'; payload: User | null }
  | { type: 'SET_AUTHENTICATED'; payload: boolean }
  | { type: 'REGISTER'; payload: User }
  | { type: 'VERIFY_USER'; payload: string } // Payload is userId
  | { type: 'ADD_BOOKING'; payload: Booking }
  | { type: 'ADD_MULTIPLE_BOOKINGS'; payload: Booking[] }
  | { type: 'UPDATE_BOOKING_STATUS'; payload: { bookingId: string; status: BookingStatus; reason?: string } }
  | { type: 'UPDATE_MULTIPLE_BOOKING_STATUSES'; payload: { bookingIds: string[]; status: BookingStatus; reason?: string } }
  | { type: 'ADD_ROOM'; payload: Room }
  | { type: 'UPDATE_ROOM'; payload: Room }
  | { type: 'DELETE_ROOM'; payload: string }
  | { type: 'ADD_EQUIPMENT'; payload: Equipment }
  | { type: 'UPDATE_EQUIPMENT'; payload: Equipment }
  | { type: 'DELETE_EQUIPMENT'; payload: string }
  | { type: 'ADD_ANNOUNCEMENT'; payload: Announcement }
  | { type: 'UPDATE_ANNOUNCEMENT'; payload: Announcement }
  | { type: 'DELETE_ANNOUNCEMENT'; payload: string }
  | { type: 'UPDATE_USER_ROLE'; payload: { userId: string; role: Role } }
  | { type: 'UPDATE_USER_PROFILE'; payload: { userId: string; firstName: string; lastName: string; organization: string; phone: string; } }
  | { type: 'SET_THEME'; payload: 'light' | 'dark' }
  | { type: 'SET_LANGUAGE'; payload: 'th' | 'en' }
  | { type: 'SET_LOGO'; payload: string | null }
  | { type: 'UPDATE_PASSWORD'; payload: { userId: string; newPassword: string } }
  | { type: 'ADD_NOTIFICATION'; payload: Omit<Notification, 'id'> }
  | { type: 'REMOVE_NOTIFICATION'; payload: string };