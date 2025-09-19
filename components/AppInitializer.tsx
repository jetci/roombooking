import React, { useEffect, useState } from 'react';
import { useAuth, useRooms, useEquipments } from '../hooks/useApi';
import { TokenManager } from '../services/api';

interface AppInitializerProps {
  children: React.ReactNode;
}

const AppInitializer: React.FC<AppInitializerProps> = ({ children }) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const { getCurrentUser } = useAuth();
  const { fetchRooms } = useRooms();
  const { fetchEquipments } = useEquipments();

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Check if user is already logged in
        const token = TokenManager.getToken();
        if (token) {
          // Try to get current user info
          await getCurrentUser();
        }

        // Load initial data (rooms and equipments are public)
        await Promise.all([
          fetchRooms(),
          fetchEquipments(),
        ]);

      } catch (error) {
        console.error('Failed to initialize app:', error);
        // If token is invalid, remove it
        TokenManager.removeToken();
      } finally {
        setIsInitialized(true);
      }
    };

    initializeApp();
  }, [getCurrentUser, fetchRooms, fetchEquipments]);

  // Show loading screen while initializing
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default AppInitializer;