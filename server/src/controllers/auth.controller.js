
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const signup = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    // 1. Check existing user
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new ApiError(409, "Email is already registered");
    }

    // 2. Create user
    const user = await User.create({
        name,
        email,
        password,
        role: "fan",
    });

    // 3. Generate tokens
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // 4. Hash and store refresh token
    user.refreshToken = user.hashRefreshToken(refreshToken);

    await user.save();

    // 5. Return response
    return res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: {
            accessToken,
            refreshToken,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        },
    });
});


const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // 1. Validate input
    if (!email || !password) {
        throw new ApiError(400, "Email and password are required");
    }

    // 2. Find user and explicitly retrieve password
    const user = await User.findOne({
        email: email.trim().toLowerCase(),
    }).select("+password");

    // 3. Check whether user exists
    if (!user) {
        throw new ApiError(401, "Invalid email or password");
    }

    // 4. Verify password
    const isPasswordValid = await user.isPasswordCorrect(password);

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid email or password");
    }

    // 5. Generate access and refresh tokens
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // 6. Hash refresh token before storing
    user.refreshToken = user.hashRefreshToken(refreshToken);

    // 7. Save refresh token hash
    await user.save();

    // 8. Return response
    return res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
            accessToken,
            refreshToken,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        },
    });
});

export {signup,
    login
}

