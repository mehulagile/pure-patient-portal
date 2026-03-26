import { create } from 'zustand';
import { LocalStorageKeys } from '@/utils/constants';

export type UserData = {
  id: string;
  name: string;
  email: string;
  accessToken: string;
  [key: string]: any;
};

export type AuthStore = {
  isLoading: boolean;
  isLoggedIn: boolean;
  userData: UserData | null;
  actions: {
    loaderChange: (status: boolean) => void;
    authSuccess: (userData: UserData) => void;
    authFail: () => void;
    logout: () => void;
  };
};

const getInitialState = () => {
  try {
    const storedUser = localStorage.getItem(LocalStorageKeys.user);
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      return {
        userData,
        isLoggedIn: true,
      };
    }
  } catch (error) {
    console.error('Failed to parse user data from localStorage', error);
  }
  return {
    userData: null,
    isLoggedIn: false,
  };
};

const initialState = getInitialState();

export const useAuthStore = create<AuthStore>((set) => ({
  isLoading: false,
  ...initialState,

  actions: {
    loaderChange: (status) => set({ isLoading: status }),
    authSuccess: (userData) => {
      localStorage.setItem(LocalStorageKeys.accessToken, JSON.stringify(userData.accessToken));
      localStorage.setItem(LocalStorageKeys.user, JSON.stringify(userData));
      set({ userData, isLoggedIn: true });
    },
    authFail: () => {
      localStorage.removeItem(LocalStorageKeys.accessToken);
      localStorage.removeItem(LocalStorageKeys.user);
      set({ userData: null, isLoggedIn: false });
    },
    logout: () => {
      localStorage.removeItem(LocalStorageKeys.accessToken);
      localStorage.removeItem(LocalStorageKeys.user);
      set({ userData: null, isLoggedIn: false });
    },
  },
}));
