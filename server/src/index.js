import app from "./app.js";

import dotenv from "dotenv";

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

app.listen(PORT, () => {
  console.log(`app is listening at ${PORT}`);
});
