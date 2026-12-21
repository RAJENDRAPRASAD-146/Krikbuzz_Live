
import { Router } from "express";

import { userRegisterValidator } from "../validators/user.validator.js";
import { validate } from "../middlewares/validator.middleware.js";
import { signup } from "../controllers/auth.controller.js";

const router = Router();

router
    .route("/signup")
    .post(
        userRegisterValidator(),
        validate,
        signup
    );

export default router;
