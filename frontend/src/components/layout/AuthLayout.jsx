import { Trophy } from "lucide-react";

function AuthLayout({ children, title, subtitle }) {
    return (
        <div className="min-h-screen bg-brand-navy text-white">
            <div className="grid min-h-screen lg:grid-cols-2">

                {/* Left branding section */}
                <div className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between p-12">

                    <div className="absolute inset-0 bg-linear-to-br from-blue-950 via-brand-navy to-brand-navy" />

                    <div className="relative z-10">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-brand-blue p-3">
                                <Trophy size={25} />
                            </div>

                            <h1 className="text-2xl font-extrabold">
                                Krikbuzz
                                <span className="text-brand-gold">Live</span>
                            </h1>
                        </div>
                    </div>

                    <div className="relative z-10 max-w-lg">
                        <p className="mb-4 font-semibold uppercase tracking-[0.25em] text-brand-gold">
                            Feel the Cricket. Live!
                        </p>

                        <h2 className="text-5xl font-extrabold leading-tight">
                            Every ball.
                            <br />
                            Every moment.
                            <br />
                            Every emotion.
                        </h2>

                        <p className="mt-6 text-lg leading-8 text-slate-400">
                            Experience live cricket scores, ball-by-ball
                            commentary, predictions and AI-powered
                            match insights.
                        </p>
                    </div>

                    <p className="relative z-10 text-sm text-slate-500">
                        © {new Date().getFullYear()} Krikbuzz Live
                    </p>
                </div>

                {/* Right form section */}
                <div className="flex items-center justify-center px-6 py-12 sm:px-10">
                    <div className="w-full max-w-md">

                        <div className="mb-8 lg:hidden">
                            <h1 className="text-3xl font-extrabold">
                                Krikbuzz
                                <span className="text-brand-gold">Live</span>
                            </h1>
                        </div>

                        <h2 className="text-3xl font-bold">
                            {title}
                        </h2>

                        <p className="mt-2 text-slate-400">
                            {subtitle}
                        </p>

                        <div className="mt-8">
                            {children}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default AuthLayout;