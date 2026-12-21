
import { body } from "express-validator";

const userRegisterValidator = () => {
    return [
        // 1. Validate name
        body("name")
            .trim()
            .notEmpty()
            .withMessage("Name is required")
            .isLength({ min: 2 })
            .withMessage("Name must be at least 2 characters long"),

        // 2. Validate email
        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email is required")
            .isEmail()
            .withMessage("Invalid email address")
            .normalizeEmail(),

        // 3. Validate password
        body("password")
            .notEmpty()
            .withMessage("Password is required")
            .isString()
            .withMessage("Password must be a string")
            .isLength({ min: 8 })
            .withMessage("Password must be at least 8 characters long"),

        // 4. Prevent public role assignment
        body("role")
            .not().exists()
            .withMessage("Role cannot be specified during signup")
    ];
};


const userLoginValidator = () => {
    return [
        // 1. Validate email
        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email is required")
            .isEmail()
            .withMessage("Invalid email address")
            .normalizeEmail(),

        // 2. Validate password
        body("password")
            .notEmpty()
            .withMessage("Password is required")
            .isString()
            .withMessage("Password must be a string")
    ];
};


export {
    userRegisterValidator,
    userLoginValidator
};
