import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";

try {
    await connectDB();
    app.listen(() => {
        console.log("Server is running on port 3000");
    });
} catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
}