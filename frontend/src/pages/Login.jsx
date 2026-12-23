import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../api/auth.api";
import { getApiErrorMessage } from "../api/apiError";
import AuthLayout from "../components/layout/AuthLayout";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await loginUser(formData);

            // Support the backend's { data: {...} } response structure.
            const authData = response.data ?? response;

            const accessToken =
                authData.accessToken ?? authData.token;

            if (!accessToken) {
                throw new Error(
                    "Login succeeded, but the access token was not returned."
                );
            }

            localStorage.setItem("accessToken", accessToken);

            if (authData.refreshToken) {
                localStorage.setItem(
                    "refreshToken",
                    authData.refreshToken
                );
            }

            if (authData.user) {
                localStorage.setItem(
                    "user",
                    JSON.stringify(authData.user)
                );
            }

            navigate("/");
        } catch (err) {
            setError(
                err.response
                    ? getApiErrorMessage(err)
                    : err.message || "Unable to login."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Sign in to continue your cricket experience."
        >
            <form onSubmit={handleSubmit} className="space-y-5">

                <div>
                    <label
                        htmlFor="email"
                        className="mb-2 block text-sm font-medium text-slate-300"
                    >
                        Email address
                    </label>

                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />
                </div>

                <div>
                    <label
                        htmlFor="password"
                        className="mb-2 block text-sm font-medium text-slate-300"
                    >
                        Password
                    </label>

                    <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />
                </div>

                {error && (
                    <p role="alert" className="text-sm text-red-400">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-brand-blue py-3 font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? "Signing in..." : "Sign In"}
                </button>

                <p className="text-center text-sm text-slate-400">
                    Don't have an account?{" "}
                    <Link
                        to="/signup"
                        className="font-semibold text-brand-gold hover:underline"
                    >
                        Create account
                    </Link>
                </p>

            </form>
        </AuthLayout>
    );
}

export default Login;