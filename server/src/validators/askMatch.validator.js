
import { body, param } from "express-validator";

export const askMatchValidator = () => {
    return [
    param("id")
        .isString()
        .withMessage("Match ID must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Match ID is required"),

    body("question")
        .isString()
        .withMessage("Question must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Question is required")
        .bail()
        .isLength({ min: 3, max: 300 })
        .withMessage("Question must be between 3 and 300 characters")
    ]
}
