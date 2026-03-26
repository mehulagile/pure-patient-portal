// Env variables
export const API_BASE = import.meta.env.VITE_REACT_APP_API_BASE;
export const APP_NAME = import.meta.env.VITE_REACT_APP_NAME;


// Local Storage Variables
export const LocalStorageKeys = {
  user: `user${APP_NAME}`,
  accessToken: `authToken${APP_NAME}`
};