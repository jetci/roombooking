import { useContext } from "react";
import { AppContext } from "@/components/AppContext";
import { saveCurrentUser, clearCurrentUser } from "@/utils/storage";

export const useAuth = () => {
  const { state, dispatch } = useContext(AppContext);

  const login = (username: string, password: string) => {
    const user = state.users.find(u => u.username === username && u.password === password);
    if (user) {
      dispatch({ type: "LOGIN", payload: user });
      saveCurrentUser(user);
    }
  };

  const quickLogin = (userId: number) => {
    const user = state.users.find(u => u.id === userId);
    if (user) {
      dispatch({ type: "LOGIN", payload: user });
      saveCurrentUser(user);
    }
  };

  const logout = () => {
    dispatch({ type: "LOGOUT" });
    clearCurrentUser();
  };

  const getCurrentUser = () => state.currentUser;

  return { login, quickLogin, logout, getCurrentUser };
};