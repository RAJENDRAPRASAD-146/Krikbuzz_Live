
import { Router } from "express";

import { userLoginValidator, userRegisterValidator } from "../validators/user.validator.js";
import { validate } from "../middlewares/validator.middleware.js";
import { login, refreshAccessToken, signup } from "../controllers/auth.controller.js";

const router = Router();

router
    .route("/signup")
    .post(
        userRegisterValidator(),
        validate,
        signup
    );

router
    .route("/login")
    .post(
        userLoginValidator(),
        validate,
        login
    );

router
    .route("/refresh-token")
    .post(refreshAccessToken);


import { verifyJWT } from "../middlewares/auth.middleware.js";

router.get("/me", verifyJWT, async (req, res) => {
    return res.status(200).json({
        success: true,
        data: {
            _id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role,
        },
    });
});

export default router;
