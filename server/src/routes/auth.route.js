
import { Router } from "express";

import { userLoginValidator, userRegisterValidator } from "../validators/user.validator.js";
import { validate } from "../middlewares/validator.middleware.js";
import { login, signup } from "../controllers/auth.controller.js";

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

export default router;
