import { useEffect } from "react";
import { getCurrentUser } from "../../api/auth";
import { useAuthStore } from "../../store/auth.store";

function AuthBootstrap() {
  const token = useAuthStore((state) => state.token);
  const setUser = useAuthStore((state) => state.setUser);
  const setLoading = useAuthStore((state) => state.setLoading);
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    getCurrentUser()
      .then((response) => {
        if (response.success) {
          setUser(response.data);
        } else {
          logout();
        }
      })
      .catch((error) => {
        console.error("Authentication verification failed:", error);
        logout();
      });
  }, [token, setUser, setLoading, logout]);

  return null;
}

export default AuthBootstrap;