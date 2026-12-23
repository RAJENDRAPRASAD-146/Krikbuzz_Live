function App() {
    return (
        <div className="min-h-screen bg-brand-navy flex items-center justify-center p-6">
            <div className="w-full max-w-md rounded-2xl border border-blue-500/30 bg-brand-card p-8 shadow-2xl">
                <h1 className="text-3xl font-bold text-white">
                    Krikbuzz<span className="text-brand-gold">Live</span>
                </h1>

                <p className="mt-3 text-gray-400">
                    Feel the Cricket. Live!
                </p>

                <div className="mt-6 rounded-xl bg-brand-blue px-5 py-3 text-center font-semibold text-white">
                    Tailwind CSS is working!
                </div>

                <div className="mt-5 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-brand-green"></span>
                    <span className="text-sm text-green-400">
                        System ready
                    </span>
                </div>
            </div>
        </div>
    );
}

export default App;