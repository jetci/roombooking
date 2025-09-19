// API Service Layer for Frontend
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-production-api.com/api' 
  : 'http://localhost:3001/api';

// Types for API responses
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  organization: string;
  phone: string;
}

interface CreateBookingRequest {
  roomId: string;
  title: string;
  startTime: string;
  endTime: string;
  equipmentIds?: string[];
}

interface CreateRoomRequest {
  name: string;
  capacity: number;
  amenities: string[];
  imageUrls: string[];
}

interface CreateEquipmentRequest {
  name: string;
  quantity: number;
}

// Auth token management
class TokenManager {
  private static TOKEN_KEY = 'auth_token';

  static getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  static setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  static removeToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }
}

// Base API client
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const token = TokenManager.getToken();
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, config);
      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || 'An error occurred',
        };
      }

      return {
        success: true,
        data: data.data || data,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// API service instance
const apiClient = new ApiClient(API_BASE_URL);

// Auth API
export const authApi = {
  async login(credentials: LoginRequest) {
    const response = await apiClient.post<{ user: any; token: string }>('/auth/login', credentials);
    if (response.success && response.data) {
      TokenManager.setToken(response.data.token);
    }
    return response;
  },

  async register(userData: RegisterRequest) {
    return apiClient.post<{ user: any; token: string }>('/auth/register', userData);
  },

  async getCurrentUser() {
    return apiClient.get<any>('/auth/me');
  },

  logout() {
    TokenManager.removeToken();
  },
};

// Users API
export const usersApi = {
  async getAll() {
    return apiClient.get<any[]>('/users');
  },

  async getById(id: string) {
    return apiClient.get<any>(`/users/${id}`);
  },

  async update(id: string, userData: Partial<any>) {
    return apiClient.put<any>(`/users/${id}`, userData);
  },

  async delete(id: string) {
    return apiClient.delete<any>(`/users/${id}`);
  },

  async updateProfile(userData: Partial<any>) {
    return apiClient.put<any>('/users/profile', userData);
  },

  async changePassword(passwordData: { currentPassword: string; newPassword: string }) {
    return apiClient.put<any>('/users/change-password', passwordData);
  },
};

// Rooms API
export const roomsApi = {
  async getAll() {
    return apiClient.get<any[]>('/rooms');
  },

  async getById(id: string) {
    return apiClient.get<any>(`/rooms/${id}`);
  },

  async create(roomData: CreateRoomRequest) {
    return apiClient.post<any>('/rooms', roomData);
  },

  async update(id: string, roomData: Partial<CreateRoomRequest>) {
    return apiClient.put<any>(`/rooms/${id}`, roomData);
  },

  async delete(id: string) {
    return apiClient.delete<any>(`/rooms/${id}`);
  },
};

// Equipments API
export const equipmentsApi = {
  async getAll() {
    return apiClient.get<any[]>('/equipments');
  },

  async getById(id: string) {
    return apiClient.get<any>(`/equipments/${id}`);
  },

  async create(equipmentData: CreateEquipmentRequest) {
    return apiClient.post<any>('/equipments', equipmentData);
  },

  async update(id: string, equipmentData: Partial<CreateEquipmentRequest>) {
    return apiClient.put<any>(`/equipments/${id}`, equipmentData);
  },

  async delete(id: string) {
    return apiClient.delete<any>(`/equipments/${id}`);
  },
};

// Bookings API
export const bookingsApi = {
  async getAll() {
    return apiClient.get<any[]>('/bookings');
  },

  async getById(id: string) {
    return apiClient.get<any>(`/bookings/${id}`);
  },

  async create(bookingData: CreateBookingRequest) {
    return apiClient.post<any>('/bookings', bookingData);
  },

  async update(id: string, bookingData: Partial<CreateBookingRequest>) {
    return apiClient.put<any>(`/bookings/${id}`, bookingData);
  },

  async delete(id: string) {
    return apiClient.delete<any>(`/bookings/${id}`);
  },

  async updateStatus(id: string, status: string, reason?: string) {
    return apiClient.put<any>(`/bookings/${id}/status`, { status, reason });
  },

  async getMyBookings() {
    return apiClient.get<any[]>('/bookings/my');
  },
};

// Export token manager for use in components
export { TokenManager };