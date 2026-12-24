import { useAuth } from "../hooks/useAuth";

function Profile() {
    const { user, logout } = useAuth();

    return (
        <div className="min-h-screen bg-brand-navy p-8 text-white">
            <h1 className="text-3xl font-bold">
                My Profile
            </h1>

            <div className="mt-6 space-y-3">
                <p>Name: {user?.name}</p>
                <p>Email: {user?.email}</p>
                <p>Role: {user?.role}</p>
            </div>

            <button
                onClick={logout}
                className="mt-6 rounded-lg bg-red-600 px-5 py-2 font-semibold"
            >
                Logout
            </button>
        </div>
    );
}

export default Profile;