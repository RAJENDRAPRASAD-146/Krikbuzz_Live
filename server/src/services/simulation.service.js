import { SIMULATION_CONFIG } from "../config/simulation.config.js";

// Stores currently active simulations.
// Key: matchId
// Value: simulation state
const activeSimulations = new Map();


// Schedule the next delivery
const scheduleNextDelivery = (matchId, simulation) => {
    if (simulation.status !== "running") return;

    simulation.timer = setTimeout(() => {
        executeDelivery(matchId, simulation);
    }, SIMULATION_CONFIG.DELIVERY_INTERVAL_MS);
};


// Execute one delivery
const executeDelivery = async (matchId, simulation) => {

    // Ensure this simulation is still registered
    if (activeSimulations.get(matchId) !== simulation) return;

    if (simulation.status !== "running") return;

    // Prevent overlapping asynchronous deliveries
    if (simulation.isProcessing) return;

    simulation.timer = null;
    simulation.isProcessing = true;

    try {
        await simulation.runDelivery();
    } catch (error) {
        console.error(
            `Simulation delivery failed for match ${matchId}:`,
            error.message
        );
    } finally {
        simulation.isProcessing = false;

        // Ensure the simulation was not replaced
        if (activeSimulations.get(matchId) !== simulation) return;

        if (simulation.status === "running") {
            scheduleNextDelivery(matchId, simulation);
        }

        // Remove stopped simulations after an in-flight
        // delivery has finished.
        if (simulation.status === "stopped") {
            activeSimulations.delete(matchId);
        }
    }
};


// Start simulation
export const startSimulation = (matchId, runDelivery) => {

    if (activeSimulations.has(matchId)) {
        return false;
    }

    const simulation = {
        status: "running",
        timer: null,
        isProcessing: false,
        runDelivery
    };

    activeSimulations.set(matchId, simulation);

    scheduleNextDelivery(matchId, simulation);

    return true;
};


// Pause simulation
export const pauseSimulation = (matchId) => {
    const simulation = activeSimulations.get(matchId);

    if (!simulation || simulation.status !== "running") {
        return false;
    }

    simulation.status = "paused";

    if (simulation.timer) {
        clearTimeout(simulation.timer);
        simulation.timer = null;
    }

    return true;
};


// Resume simulation
export const resumeSimulation = (matchId) => {
    const simulation = activeSimulations.get(matchId);

    if (!simulation || simulation.status !== "paused") {
        return false;
    }

    simulation.status = "running";

    scheduleNextDelivery(matchId, simulation);

    return true;
};


// Stop simulation
export const stopSimulation = (matchId) => {
    const simulation = activeSimulations.get(matchId);

    if (!simulation) {
        return false;
    }

    simulation.status = "stopped";

    if (simulation.timer) {
        clearTimeout(simulation.timer);
        simulation.timer = null;
    }

    // If a delivery is running, cleanup happens in finally.
    if (!simulation.isProcessing) {
        activeSimulations.delete(matchId);
    }

    return true;
};


// Get simulation status
export const getSimulationStatus = (matchId) => {
    const simulation = activeSimulations.get(matchId);

    return simulation?.status || "stopped";
};

// handle Simulation Status Change
export const handleSimulationStatusChange = ({
    matchId,
    previousStatus,
    newStatus
}) => {
    if (newStatus === "interrupted") {
        return pauseSimulation(matchId);
    }

    if (
        previousStatus === "interrupted" &&
        newStatus === "live"
    ) {
        return resumeSimulation(matchId);
    }

    if (["completed", "abandoned"].includes(newStatus)) {
        return stopSimulation(matchId);
    }

    return false;
};

//Simulation Restart for the Next Innings
export const restartSimulation = (matchId, runDelivery) => {
    const simulation = activeSimulations.get(matchId);

    if (!simulation || simulation.status !== "paused") {
        return false;
    }

    simulation.runDelivery = runDelivery;
    simulation.status = "running";

    scheduleNextDelivery(matchId, simulation);

    return true;
};