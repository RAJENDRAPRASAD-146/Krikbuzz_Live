import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/Login";
import Signup from "../pages/Signup";
import Home from "../pages/Home";
import Profile from "../pages/Profile";
import AdminDashboard from "../pages/admin/AdminDashboard";
import CreateMatch from "../pages/admin/CreateMatch";

import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";
import MatchDetails from "../pages/MatchDetails";

function AppRoutes() {
    return (
        <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Authenticated routes */}
            <Route element={<ProtectedRoute />}>
                <Route path="/" element={<Home />} />
                <Route path="/profile" element={<Profile />} />
                <Route
                    path="/matches/:matchId"
                    element={<MatchDetails />}
                />
            </Route>

            {/* Admin-only routes */}
            <Route element={<AdminRoute />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route
                    path="/admin/create-match"
                    element={<CreateMatch />}
                />
            </Route>

            {/* Unknown routes */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default AppRoutes;      