import app from "./app.js";

import dotenv from "dotenv";
import connectDB from "./db/index.js";
import { seedDemoMatch } from "./seeds/demoMatch.js";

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

// imports

connectDB ()
    .then(async () => {
        await seedDemoMatch();
        
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Server startup failed:", error);
        process.exit(1);
    });