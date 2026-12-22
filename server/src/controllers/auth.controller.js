
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";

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
    user.refreshToken = refreshToken;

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


const   login = asyncHandler(async (req, res) => {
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

    const options = {
        httpOnly: true,
        secure: true
    }
    // 5. Generate access and refresh tokens
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // 6. Hash refresh token before storing
    user.refreshToken = refreshToken;

    // 7. Save refresh token hash
    await user.save();

    // 8. Return response
    return res.status(200).cookie("accessToken", accessToken, options).cookie("refreshToken", refreshToken, options).json({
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


const refreshAccessToken = asyncHandler(async (req, res) => {

    // 1. Extract refresh token
    const incomingRefreshToken =
        req.body.refreshToken ||
        req.cookies?.refreshToken;

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Refresh token is required");
    }

    // 2. Verify refresh token
    let decodedToken;

    try {
        decodedToken = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        );
    } catch (error) {
        throw new ApiError(401, `Invalid or expired refresh token ${process.env.REFRESH_TOKEN_SECRET}`);
    }

    // 3. Find user
    const user = await User.findById(decodedToken._id)
        .select("+refreshToken");

    if (!user || !user.refreshToken) {
        throw new ApiError(401, "Invalid refresh token");
    }

    // 4. Hash incoming token
    const incomingTokenHash = incomingRefreshToken;

    // 5. Compare stored hash
    if (incomingTokenHash !== user.refreshToken) {
        throw new ApiError(401, "Refresh token has been revoked");
    }

    // 6. Generate new tokens
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // 7. Atomically replace the old refresh token hash
    const newRefreshTokenHash = refreshToken

    const updatedUser = await User.findOneAndUpdate(
        {
            _id: user._id,
            refreshToken: incomingTokenHash,
        },
        {
            $set: {
                refreshToken: newRefreshTokenHash,
            },
        },
        {
            new: true,
        }
    );

    if (!updatedUser) {
        throw new ApiError(401, "Refresh token already used or revoked");
    }
    
    // 8. Return response
    return res.status(200).json({
        success: true,
        message: "Tokens refreshed successfully",
        data: {
            accessToken,
            refreshToken,
        },
    });
});

export const logoutUser = asyncHandler(async (req, res) => {

    // 1. Get authenticated user ID from verifyJWT middleware
    const userId = req.user?._id;

    if (!userId) {
        throw new ApiError(401, "Unauthorized request");
    }

    // 2. Remove refresh token from database
    await User.findByIdAndUpdate(
        userId,
        {
            $unset: {
                refreshToken: 1
            }
        },
        {
            new: true
        }
    );

    // 3. Clear authentication cookies
    const cookieOptions = {
        httpOnly: true,
        secure: true
    };

    // 4. Send logout response
    return res
        .status(200)
        .clearCookie("accessToken", cookieOptions)
        .clearCookie("refreshToken", cookieOptions)
        .json({
            success: true,
            message: "User logged out successfully"
        });
});

export {signup,
    login,
    refreshAccessToken
}

