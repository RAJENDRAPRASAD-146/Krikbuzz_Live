import "dotenv/config";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";

const seedAdmin = async () => {
    try {
        // 1. Read admin credentials from environment variables
        const {
            ADMIN_NAME,
            ADMIN_EMAIL,
            ADMIN_PASSWORD,
            MONGODB_URI
        } = process.env;

        // 2. Validate environment variables
        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || !MONGODB_URI) {
            throw new Error("Required admin or database environment variables are missing");
        }

        if (ADMIN_PASSWORD.length < 12) {
            throw new Error("Admin password must contain at least 12 characters");
        }

        const email = ADMIN_EMAIL.trim().toLowerCase();
        const name = ADMIN_NAME.trim();

        if (!name || !email) {
            throw new Error("Admin name and email cannot be empty");
        }

        // 3. Connect to MongoDB
        await mongoose.connect(MONGODB_URI);

        console.log("MongoDB connected");

        // 4. Check whether an account already exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            if (existingUser.role === "admin") {
                console.log("Admin account already exists. No changes made.");
                return;
            }

            throw new Error(
                "This email belongs to a non-admin account. Refusing to promote it automatically."
            );
        }

        // 5. Create admin account
        // The User model's pre-save hook will hash the password.
        await User.create({
            name,
            email,
            password: ADMIN_PASSWORD,
            role: "admin"
        });

        console.log("Admin account created successfully");
    } catch (error) {
        if (error.code === 11000) {
            throw new Error("An account with this email already exists.");
        }

        throw error;
    }
};

// 6. Execute and close database connection
seedAdmin()
    .catch((error) => {
        console.error("Admin seeding failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });