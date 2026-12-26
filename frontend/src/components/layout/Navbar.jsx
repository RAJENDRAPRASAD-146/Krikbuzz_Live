import { Link, useNavigate } from "react-router-dom";
import { Trophy, UserCircle, LogOut, Plus } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <nav className="border-b border-slate-800 bg-brand-navy">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">

                <Link to="/" className="flex items-center gap-2">
                    <Trophy className="text-brand-gold" size={28} />

                    <span className="text-xl font-bold tracking-wide">
                        Krikbuzz
                        <span className="text-brand-blue"> Live</span>
                    </span>
                </Link>

                <div className="flex items-center gap-5">

                    <Link
                        to="/"
                        className="text-sm text-slate-300 hover:text-white"
                    >
                        Matches
                    </Link>

                    <Link
                        to="/profile"
                        className="flex items-center gap-2 text-sm text-slate-300 hover:text-white"
                    >
                        <UserCircle size={18} />
                        {user?.name || "Profile"}
                    </Link>

                    {user?.role === "admin" && (
                        <>
                            <Link
                                to="/admin"
                                className="text-sm text-brand-gold"
                            >
                                Admin
                            </Link>

                            <Link
                                to="/admin/create-match"
                                className="flex items-center gap-2 rounded-lg border border-brand-gold/20 px-3 py-2 text-xs text-brand-gold hover:bg-brand-gold/10"
                            >
                                <Plus size={14} />
                                Create Match
                            </Link>
                        </>
                    )}

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 rounded-lg bg-red-600/10 px-3 py-2 text-sm text-red-400 hover:bg-red-600/20"
                    >
                        <LogOut size={16} />
                        Logout
                    </button>

                </div>
            </div>
        </nav>
    );
}

export default Navbar;