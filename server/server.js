import dotenv from "dotenv";
dotenv.config();
const { default: app } = await import("./src/app.js");
const PORT = Number(process.env.PORT || 5000);
app.listen(PORT, () => console.log(`Quiz Management API listening on port ${PORT}`));
