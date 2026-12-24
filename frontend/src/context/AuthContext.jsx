import { createContext, useEffect, useState } from "react";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore authentication after page refresh.
    useEffect(() => {
        try {
            const storedToken =
                localStorage.getItem("accessToken") ||
                localStorage.getItem("token");

            const storedUser = localStorage.getItem("user");

            if (storedToken && storedUser) {
                setAccessToken(storedToken);
                setUser(JSON.parse(storedUser));
            }
        } catch (error) {
            console.error("Unable to restore authentication:", error);

            localStorage.removeItem("accessToken");
            localStorage.removeItem("token");
            localStorage.removeItem("refreshToken");
            localStorage.removeItem("user");
        } finally {
            setLoading(false);
        }
    }, []);

    // Save authentication after successful login.
    const login = (authData) => {
        const token = authData.accessToken ?? authData.token;

        if (!token || !authData.user) {
            throw new Error("Invalid authentication response");
        }

        localStorage.setItem("accessToken", token);
        localStorage.setItem("user", JSON.stringify(authData.user));

        if (authData.refreshToken) {
            localStorage.setItem("refreshToken", authData.refreshToken);
        }

        setAccessToken(token);
        setUser(authData.user);
    };

    // Clear authentication during logout.
    const logout = () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");

        setAccessToken(null);
        setUser(null);
    };

    const value = {
        user,
        accessToken,
        isAuthenticated: Boolean(accessToken && user),
        loading,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}