import { Link } from "react-router-dom";
import {
    ArrowLeft,
    UserRound,
    Mail,
    ShieldCheck,
    CalendarDays,
    LogOut
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";

function Profile() {
    const { user, logout } = useAuth();

    if (!user) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-brand-navy text-slate-400">
                Loading profile...
            </div>
        );
    }

    const details = [
        {
            label: "Full Name",
            value: user.name || "Not available",
            icon: UserRound
        },
        {
            label: "Email Address",
            value: user.email || "Not available",
            icon: Mail
        },
        {
            label: "Account Role",
            value: user.role || "fan",
            icon: ShieldCheck
        },
        {
            label: "Account ID",
            value: user._id || user.id || "Not available",
            icon: CalendarDays
        }
    ];

    return (
        <div className="min-h-screen bg-brand-navy text-white">
            <header className="border-b border-slate-800 bg-brand-card">
                <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4">
                    <Link
                        to="/"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                    >
                        <ArrowLeft size={20} />
                    </Link>

                    <h1 className="text-lg font-bold">My Profile</h1>
                </div>
            </header>

            <main className="mx-auto max-w-3xl px-4 py-10">
                <section className="rounded-2xl border border-slate-800 bg-brand-card p-6 sm:p-8">
                    <div className="flex flex-col items-center text-center">
                        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-600/20">
                            <UserRound className="h-12 w-12 text-brand-blue" />
                        </div>

                        <h2 className="mt-4 text-2xl font-bold">
                            {user.name}
                        </h2>

                        <p className="mt-1 text-sm text-slate-400">
                            {user.email}
                        </p>

                        <span className="mt-3 rounded-full bg-blue-500/10 px-4 py-1 text-xs font-semibold capitalize text-blue-400">
                            {user.role || "fan"}
                        </span>
                    </div>

                    <div className="my-8 border-t border-slate-800" />

                    <h3 className="mb-5 text-lg font-semibold">
                        Account Information
                    </h3>

                    <div className="space-y-4">
                        {details.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.label}
                                    className="flex items-start gap-4 rounded-xl bg-slate-900 p-4"
                                >
                                    <Icon className="mt-1 h-5 w-5 shrink-0 text-brand-blue" />

                                    <div className="min-w-0">
                                        <p className="text-xs text-slate-500">
                                            {item.label}
                                        </p>

                                        <p className="mt-1 break-all text-sm font-medium text-slate-200">
                                            {item.value}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <button
                        onClick={logout}
                        className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-red-500/10 px-5 py-3 font-semibold text-red-400 transition hover:bg-red-500/20"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </section>
            </main>
        </div>
    );
}

export default Profile;