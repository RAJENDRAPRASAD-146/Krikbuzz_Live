
import http from "http";
import dotenv from "dotenv";

import app from "./app.js";
import connectDB from "./db/index.js";
import { seedDemoMatch } from "./seeds/demoMatch.js";
import { initializeWebSocketServer } from "./services/websocket.service.js";

dotenv.config({
    path: "./.env",
});

const PORT = process.env.PORT || 3000;

console.log("PORT:", PORT);

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        data: "Successfully working",
    });
});

connectDB()
    .then(async () => {
        await seedDemoMatch();

        // Create a shared HTTP server for Express and WebSocket
        const httpServer = http.createServer(app);

        // Initialize WebSocket server
        initializeWebSocketServer(httpServer);

        // Start HTTP and WebSocket server
        httpServer.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`WebSocket server running at ws://localhost:${PORT}/ws`);
        });
    })
    .catch((error) => {
        console.error("Server startup failed:", error);
        process.exit(1);
    });
