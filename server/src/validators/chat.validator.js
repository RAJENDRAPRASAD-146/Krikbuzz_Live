
import { body, param } from "express-validator";

export const sendChatMessageValidator = () => {
    [
    param("id")
        .isString()
        .withMessage("Match ID must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Match ID is required"),

    body("text")
        .isString()
        .withMessage("Message must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Message cannot be empty")
        .bail()
        .isLength({ max: 500 })
        .withMessage("Message cannot exceed 500 characters")
    ]
}