import { useState, useEffect, useCallback } from 'react';
import { authApi, usersApi, roomsApi, equipmentsApi, bookingsApi } from '../services/api';
import { useAppContext } from '../components/AppContext';
import type { User, Room, Equipment, Booking } from '../types';

// Generic API hook for loading states
export function useApiState<T>() {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async (apiCall: () => Promise<any>) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall();
      if (response.success) {
        setData(response.data);
        return response.data;
      } else {
        setError(response.error || 'An error occurred');
        return null;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, execute, setData, setError };
}

// Auth hooks
export function useAuth() {
  const { state, dispatch } = useAppContext();
  const { loading, error, execute } = useApiState<{ user: User; token: string }>();

  const login = useCallback(async (email: string, password: string) => {
    const result = await execute(() => authApi.login({ email, password }));
    if (result) {
      dispatch({ type: 'SET_CURRENT_USER', payload: result.user });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });
      return true;
    }
    return false;
  }, [execute, dispatch]);

  const register = useCallback(async (userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    organization: string;
    phone: string;
  }) => {
    const result = await execute(() => authApi.register(userData));
    if (result) {
      dispatch({ type: 'SET_CURRENT_USER', payload: result.user });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });
      return true;
    }
    return false;
  }, [execute, dispatch]);

  const logout = useCallback(() => {
    authApi.logout();
    dispatch({ type: 'LOGOUT' });
  }, [dispatch]);

  const getCurrentUser = useCallback(async () => {
    const result = await execute(() => authApi.getCurrentUser());
    if (result) {
      dispatch({ type: 'SET_CURRENT_USER', payload: result });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });
      return result;
    } else {
      dispatch({ type: 'SET_AUTHENTICATED', payload: false });
    }
    return null;
  }, [execute, dispatch]);

  return {
    user: state.currentUser,
    isAuthenticated: state.isAuthenticated,
    login,
    register,
    logout,
    getCurrentUser,
    loading,
    error,
  };
}

// Users hooks
export function useUsers() {
  const { state, dispatch } = useAppContext();
  const { loading, error, execute } = useApiState<User[]>();

  const fetchUsers = useCallback(async () => {
    const result = await execute(() => usersApi.getAll());
    if (result) {
      // Update context with fetched users
      result.forEach((user: User) => {
        dispatch({ type: 'REGISTER', payload: user });
      });
    }
    return result;
  }, [execute, dispatch]);

  const updateUser = useCallback(async (id: string, userData: Partial<User>) => {
    const result = await execute(() => usersApi.update(id, userData));
    if (result) {
      dispatch({ type: 'UPDATE_USER_PROFILE', payload: {
        userId: id,
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        organization: userData.organization || '',
        phone: userData.phone || '',
      }});
    }
    return result;
  }, [execute, dispatch]);

  const deleteUser = useCallback(async (id: string) => {
    const result = await execute(() => usersApi.delete(id));
    if (result) {
      // Note: We don't have a DELETE_USER action in the current context
      // This would need to be added to the reducer
    }
    return result;
  }, [execute]);

  return {
    users: state.users,
    fetchUsers,
    updateUser,
    deleteUser,
    loading,
    error,
  };
}

// Rooms hooks
export function useRooms() {
  const { state, dispatch } = useAppContext();
  const { loading, error, execute } = useApiState<Room[]>();

  const fetchRooms = useCallback(async () => {
    const result = await execute(() => roomsApi.getAll());
    if (result) {
      // Clear existing rooms and add fetched ones
      result.forEach((room: Room) => {
        dispatch({ type: 'ADD_ROOM', payload: room });
      });
    }
    return result;
  }, [execute, dispatch]);

  const createRoom = useCallback(async (roomData: {
    name: string;
    capacity: number;
    amenities: string[];
    imageUrls: string[];
  }) => {
    const result = await execute(() => roomsApi.create(roomData));
    if (result) {
      dispatch({ type: 'ADD_ROOM', payload: result });
    }
    return result;
  }, [execute, dispatch]);

  const updateRoom = useCallback(async (id: string, roomData: Partial<Room>) => {
    const result = await execute(() => roomsApi.update(id, roomData));
    if (result) {
      dispatch({ type: 'UPDATE_ROOM', payload: result });
    }
    return result;
  }, [execute, dispatch]);

  const deleteRoom = useCallback(async (id: string) => {
    const result = await execute(() => roomsApi.delete(id));
    if (result) {
      dispatch({ type: 'DELETE_ROOM', payload: id });
    }
    return result;
  }, [execute, dispatch]);

  return {
    rooms: state.rooms,
    fetchRooms,
    createRoom,
    updateRoom,
    deleteRoom,
    loading,
    error,
  };
}

// Equipment hooks
export function useEquipments() {
  const { state, dispatch } = useAppContext();
  const { loading, error, execute } = useApiState<Equipment[]>();

  const fetchEquipments = useCallback(async () => {
    const result = await execute(() => equipmentsApi.getAll());
    if (result) {
      result.forEach((equipment: Equipment) => {
        dispatch({ type: 'ADD_EQUIPMENT', payload: equipment });
      });
    }
    return result;
  }, [execute, dispatch]);

  const createEquipment = useCallback(async (equipmentData: {
    name: string;
    quantity: number;
  }) => {
    const result = await execute(() => equipmentsApi.create(equipmentData));
    if (result) {
      dispatch({ type: 'ADD_EQUIPMENT', payload: result });
    }
    return result;
  }, [execute, dispatch]);

  const updateEquipment = useCallback(async (id: string, equipmentData: Partial<Equipment>) => {
    const result = await execute(() => equipmentsApi.update(id, equipmentData));
    if (result) {
      dispatch({ type: 'UPDATE_EQUIPMENT', payload: result });
    }
    return result;
  }, [execute, dispatch]);

  const deleteEquipment = useCallback(async (id: string) => {
    const result = await execute(() => equipmentsApi.delete(id));
    if (result) {
      dispatch({ type: 'DELETE_EQUIPMENT', payload: id });
    }
    return result;
  }, [execute, dispatch]);

  return {
    equipments: state.equipments,
    fetchEquipments,
    createEquipment,
    updateEquipment,
    deleteEquipment,
    loading,
    error,
  };
}

// Bookings hooks
export function useBookings() {
  const { state, dispatch } = useAppContext();
  const { loading, error, execute } = useApiState<Booking[]>();

  const fetchBookings = useCallback(async () => {
    const result = await execute(() => bookingsApi.getAll());
    if (result) {
      result.forEach((booking: Booking) => {
        dispatch({ type: 'ADD_BOOKING', payload: booking });
      });
    }
    return result;
  }, [execute, dispatch]);

  const fetchMyBookings = useCallback(async () => {
    const result = await execute(() => bookingsApi.getMyBookings());
    return result;
  }, [execute]);

  const createBooking = useCallback(async (bookingData: {
    roomId: string;
    title: string;
    startTime: string;
    endTime: string;
    equipmentIds?: string[];
  }) => {
    const result = await execute(() => bookingsApi.create(bookingData));
    if (result) {
      dispatch({ type: 'ADD_BOOKING', payload: result });
    }
    return result;
  }, [execute, dispatch]);

  const updateBookingStatus = useCallback(async (
    id: string, 
    status: string, 
    reason?: string
  ) => {
    const result = await execute(() => bookingsApi.updateStatus(id, status, reason));
    if (result) {
      dispatch({ 
        type: 'UPDATE_BOOKING_STATUS', 
        payload: { bookingId: id, status: status as any, reason } 
      });
    }
    return result;
  }, [execute, dispatch]);

  const deleteBooking = useCallback(async (id: string) => {
    const result = await execute(() => bookingsApi.delete(id));
    if (result) {
      // Note: We don't have a DELETE_BOOKING action in the current context
      // This would need to be added to the reducer
    }
    return result;
  }, [execute]);

  return {
    bookings: state.bookings,
    fetchBookings,
    fetchMyBookings,
    createBooking,
    updateBookingStatus,
    deleteBooking,
    loading,
    error,
  };
}