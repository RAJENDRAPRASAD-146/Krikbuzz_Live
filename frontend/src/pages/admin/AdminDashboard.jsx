import { useAuth } from "../../hooks/useAuth";

function AdminDashboard() {
    const { user, logout } = useAuth();

    return (
        <div className="min-h-screen bg-brand-navy p-8 text-white">
            <h1 className="text-3xl font-bold">
                Admin Dashboard
            </h1>

            <p className="mt-3 text-slate-400">
                Welcome, {user?.name}
            </p>

            <button
                onClick={logout}
                className="mt-6 rounded-lg bg-red-600 px-5 py-2 font-semibold"
            >
                Logout
            </button>
        </div>
    );
}

export default AdminDashboard;