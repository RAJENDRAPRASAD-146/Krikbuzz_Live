import app from "./app.js";

import dotenv from "dotenv";
import connectDB from "./db/index.js";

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
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Server startup failed:", error);
        process.exit(1);
    });