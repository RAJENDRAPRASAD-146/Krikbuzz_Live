
import jwt from "jsonwebtoken";

import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const verifyJWT = asyncHandler(async (req, res, next) => {

    // 1. Extract Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        throw new ApiError(401, "Access token is required");
    }

    // 2. Validate Bearer token format
    const [scheme, token, ...extra] = authHeader.trim().split(/\s+/);

    if (
        scheme?.toLowerCase() !== "bearer" ||
        !token ||
        extra.length > 0
    ) {
        throw new ApiError(401, "Invalid authorization header format");
    }

    // 3. Verify JWT
    let decodedToken;

    try {
        decodedToken = jwt.verify(
            token,
            process.env.ACCESS_TOKEN_SECRET,
            {
                algorithms: ["HS256"],
            }
        );
    } catch (error) {
        throw new ApiError(401, "Invalid or expired access token");
    }

    // 4. Validate payload
    if (!decodedToken._id) {
        throw new ApiError(401, "Invalid access token payload");
    }

    // 5. Fetch user from MongoDB
    const user = await User.findById(decodedToken._id);

    if (!user) {
        throw new ApiError(401, "User no longer exists");
    }

    // 6. Attach authenticated user
    req.user = user;

    // 7. Continue request
    next();
});
