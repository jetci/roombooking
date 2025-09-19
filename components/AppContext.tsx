import React, { createContext, useReducer, useContext, useEffect, type ReactNode } from 'react';
import type { AppState, AppAction, User, Booking, Room, Equipment, Announcement, Notification } from '../types';
import { BookingStatus, Role } from '../types';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
// FIX: Correctly import 'translations' from the 'lang' module.
import { translations } from '../lang';
import { 
  getStoredUsers, saveStoredUsers, 
  getStoredRooms, saveStoredRooms, 
  getStoredBookings, saveStoredBookings, 
  getStoredEquipments, saveStoredEquipments,
  getStoredAnnouncements, saveStoredAnnouncements,
  seedInitialData, 
  getStoredTheme, saveStoredTheme, 
  getStoredLogo, saveStoredLogo, removeStoredLogo,
  getStoredLang, saveStoredLang
} from '../utils';

dayjs.extend(isBetween);

const initialState: AppState = {
  isAuthenticated: false,
  user: null,
  currentUser: null,
  users: getStoredUsers(),
  rooms: getStoredRooms(),
  bookings: getStoredBookings(),
  equipments: getStoredEquipments(),
  announcements: getStoredAnnouncements(),
  theme: getStoredTheme(),
  language: getStoredLang(),
  orgLogo: getStoredLogo(),
  notifications: [],
};

type AppContextType = {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  t: typeof translations.th; // Provide translations object
};

const AppContext = createContext<AppContextType | undefined>(undefined);

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'INITIALIZE_STATE':
      return {
        ...state,
        users: getStoredUsers(),
        rooms: getStoredRooms(),
        bookings: getStoredBookings(),
        equipments: getStoredEquipments(),
        announcements: getStoredAnnouncements(),
      };
    case 'LOGIN':
      return { ...state, isAuthenticated: true, user: action.payload };
    case 'LOGOUT':
      return { ...state, isAuthenticated: false, user: null, currentUser: null };
    case 'SET_CURRENT_USER':
      return { ...state, currentUser: action.payload };
    case 'SET_AUTHENTICATED':
      return { ...state, isAuthenticated: action.payload };
    case 'REGISTER': {
      const updatedUsers = [...state.users, action.payload];
      saveStoredUsers(updatedUsers);
      return { ...state, users: updatedUsers };
    }
    case 'VERIFY_USER': {
        const updatedUsers = state.users.map(u => 
            u.id === action.payload ? { ...u, isVerified: true } : u
        );
        saveStoredUsers(updatedUsers);
        return { ...state, users: updatedUsers };
    }
    case 'ADD_BOOKING': {
      const updatedBookings = [...state.bookings, action.payload];
      saveStoredBookings(updatedBookings);
      return { ...state, bookings: updatedBookings };
    }
    case 'ADD_MULTIPLE_BOOKINGS': {
        const newBookings = action.payload;
        const existingBookings = state.bookings;
        const validNewBookings = [];
        let conflictCount = 0;
        
        // This logic now runs in the reducer, so side-effects need careful handling.
        // We'll dispatch notifications via a global hack due to simplicity.
        const t = translations[state.language];

        for (const newBooking of newBookings) {
            const isConflict = existingBookings.some(b => 
                b.roomId === newBooking.roomId &&
                (b.status === BookingStatus.APPROVED || b.status === BookingStatus.PENDING) &&
                dayjs(newBooking.start).isBefore(dayjs(b.end)) &&
                dayjs(newBooking.end).isAfter(dayjs(b.start))
            );

            if (!isConflict) {
                validNewBookings.push(newBooking);
            } else {
                conflictCount++;
            }
        }

        const updatedBookings = [...existingBookings, ...validNewBookings];
        saveStoredBookings(updatedBookings);
        
        setTimeout(() => {
            const dispatch = (window as any).appDispatch;
            if (dispatch) {
                if (validNewBookings.length === 0) {
                     dispatch({ type: 'ADD_NOTIFICATION', payload: { message: t.notifications.recurringBookingFailed, type: 'error' } });
                } else if (conflictCount > 0) {
                     const message = t.notifications.recurringBookingPartial
                        .replace('{successCount}', String(validNewBookings.length))
                        .replace('{totalCount}', String(newBookings.length));
                     dispatch({ type: 'ADD_NOTIFICATION', payload: { message, type: 'info' } });
                } else {
                    const message = t.notifications.recurringBookingSuccess.replace('{count}', String(validNewBookings.length));
                    dispatch({ type: 'ADD_NOTIFICATION', payload: { message, type: 'success' } });
                }
            }
        }, 0);

        return { ...state, bookings: updatedBookings };
    }
    case 'UPDATE_BOOKING_STATUS': {
      const updatedBookings = state.bookings.map(b => {
        if (b.id === action.payload.bookingId) {
          const updatedBooking: Booking = { ...b, status: action.payload.status };
          if (action.payload.status === BookingStatus.REJECTED) {
            updatedBooking.rejectionReason = action.payload.reason;
          } else {
            // Clear reason if status changes away from rejected
            delete updatedBooking.rejectionReason;
          }
          return updatedBooking;
        }
        return b;
      });
      saveStoredBookings(updatedBookings);
      return { ...state, bookings: updatedBookings };
    }
     case 'UPDATE_MULTIPLE_BOOKING_STATUSES': {
      const { bookingIds, status, reason } = action.payload;
      const updatedBookings = state.bookings.map(b => {
        if (bookingIds.includes(b.id)) {
          const updatedBooking: Booking = { ...b, status };
          if (status === BookingStatus.REJECTED && reason) {
            updatedBooking.rejectionReason = reason;
          } else {
            delete updatedBooking.rejectionReason;
          }
          return updatedBooking;
        }
        return b;
      });
      saveStoredBookings(updatedBookings);
      return { ...state, bookings: updatedBookings };
    }
    case 'ADD_ROOM': {
        const updatedRooms = [...state.rooms, action.payload];
        saveStoredRooms(updatedRooms);
        return { ...state, rooms: updatedRooms };
    }
    case 'UPDATE_ROOM': {
        const updatedRooms = state.rooms.map(r => r.id === action.payload.id ? action.payload : r);
        saveStoredRooms(updatedRooms);
        return { ...state, rooms: updatedRooms };
    }
    case 'DELETE_ROOM': {
        const updatedRooms = state.rooms.filter(r => r.id !== action.payload);
        saveStoredRooms(updatedRooms);
        const updatedBookings = state.bookings.filter(b => b.roomId !== action.payload);
        saveStoredBookings(updatedBookings);
        return { ...state, rooms: updatedRooms, bookings: updatedBookings };
    }
     case 'ADD_EQUIPMENT': {
        const updatedEquipments = [...state.equipments, action.payload];
        saveStoredEquipments(updatedEquipments);
        return { ...state, equipments: updatedEquipments };
    }
    case 'UPDATE_EQUIPMENT': {
        const updatedEquipments = state.equipments.map(e => e.id === action.payload.id ? action.payload : e);
        saveStoredEquipments(updatedEquipments);
        return { ...state, equipments: updatedEquipments };
    }
    case 'DELETE_EQUIPMENT': {
        const updatedEquipments = state.equipments.filter(e => e.id !== action.payload);
        saveStoredEquipments(updatedEquipments);
        return { ...state, equipments: updatedEquipments };
    }
    case 'ADD_ANNOUNCEMENT': {
        const updatedAnnouncements = [...state.announcements, action.payload];
        saveStoredAnnouncements(updatedAnnouncements);
        return { ...state, announcements: updatedAnnouncements };
    }
    case 'UPDATE_ANNOUNCEMENT': {
        const updatedAnnouncements = state.announcements.map(a => a.id === action.payload.id ? action.payload : a);
        saveStoredAnnouncements(updatedAnnouncements);
        return { ...state, announcements: updatedAnnouncements };
    }
    case 'DELETE_ANNOUNCEMENT': {
        const updatedAnnouncements = state.announcements.filter(a => a.id !== action.payload);
        saveStoredAnnouncements(updatedAnnouncements);
        return { ...state, announcements: updatedAnnouncements };
    }
    case 'UPDATE_USER_ROLE': {
        const updatedUsers = state.users.map(u => 
            u.id === action.payload.userId ? { ...u, role: action.payload.role } : u
        );
        saveStoredUsers(updatedUsers);
        return { ...state, users: updatedUsers };
    }
    case 'UPDATE_USER_PROFILE': {
        const { userId, ...profileData } = action.payload;
        const updatedUsers = state.users.map(u =>
            u.id === userId ? { ...u, ...profileData } : u
        );
        saveStoredUsers(updatedUsers);
        const updatedCurrentUser = state.user && state.user.id === userId 
            ? { ...state.user, ...profileData } 
            : state.user;
        return { ...state, users: updatedUsers, user: updatedCurrentUser };
    }
     case 'UPDATE_PASSWORD': {
        const updatedUsers = state.users.map(u =>
            u.id === action.payload.userId ? { ...u, password: action.payload.newPassword } : u
        );
        saveStoredUsers(updatedUsers);
        const updatedCurrentUser = state.user && state.user.id === action.payload.userId 
            ? { ...state.user, password: action.payload.newPassword } 
            : state.user;
        return { ...state, users: updatedUsers, user: updatedCurrentUser };
    }
    case 'SET_THEME':
      saveStoredTheme(action.payload);
      return { ...state, theme: action.payload };
    case 'SET_LANGUAGE':
        saveStoredLang(action.payload);
        return { ...state, language: action.payload };
    case 'SET_LOGO':
      if (action.payload) {
        saveStoredLogo(action.payload);
      } else {
        removeStoredLogo();
      }
      return { ...state, orgLogo: action.payload };
    case 'ADD_NOTIFICATION': {
      const newNotification: Notification = { id: uuidv4(), ...action.payload };
      return { ...state, notifications: [...state.notifications, newNotification] };
    }
    case 'REMOVE_NOTIFICATION': {
      return { ...state, notifications: state.notifications.filter(n => n.id !== action.payload) };
    }
    default:
      return state;
  }
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  
  // Hack to allow dispatching from within reducer side-effects
  useEffect(() => {
    (window as any).appDispatch = dispatch;
  }, [dispatch]);

  useEffect(() => {
    seedInitialData();
    dispatch({ type: 'INITIALIZE_STATE' });
    dispatch({ type: 'SET_THEME', payload: getStoredTheme() });
    dispatch({ type: 'SET_LANGUAGE', payload: getStoredLang() });
  }, []);
  
  useEffect(() => {
    dayjs.locale(state.language);
  }, [state.language]);

  useEffect(() => {
    if (state.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.theme]);

  // Auto-dismiss notifications
  useEffect(() => {
    if (state.notifications.length > 0) {
      const timer = setTimeout(() => {
        dispatch({ type: 'REMOVE_NOTIFICATION', payload: state.notifications[0].id });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [state.notifications]);

  const t = translations[state.language];

  return (
    <AppContext.Provider value={{ state, dispatch, t }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
