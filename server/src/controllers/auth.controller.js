
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const signup = asyncHandler(async (req, res) => {

    // 1. Extract validated data
    const { name, email, password } = req.body;

    // 2. Check whether user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new ApiError(409, "Email is already registered");
    }

    // 3. Create new user
    // Never accept role directly from req.body
    const user = await User.create({
        name,
        email,
        password,
        role: "fan",
    });

    // 4. Generate JWT
    const token = user.generateAccessToken();

    // 5. Return response
    return res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: {
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        },
    });
});
