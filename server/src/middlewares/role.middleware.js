
import { ApiError } from "../utils/ApiError.js";

export const authorizeRoles = (...roles) => {
    return (req, res, next) => {

        // 1. Ensure authentication middleware ran first
        if (!req.user) {
            throw new ApiError(401, "Authentication required");
        }

        // 2. Check user's role
        if (!roles.includes(req.user.role)) {
            throw new ApiError(
                403,
                "You do not have permission to perform this action"
            );
        }

        // 3. Allow request
        next();
    };
};
