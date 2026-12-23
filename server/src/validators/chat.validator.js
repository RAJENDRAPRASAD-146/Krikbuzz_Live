
import { body, param, query } from "express-validator";

export const sendChatMessageValidator = () => {
    return [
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



export const getChatHistoryValidator = () => {
    return [
    param("id")
        .isString()
        .withMessage("Match ID must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Match ID is required"),

    query("limit")
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage("Limit must be between 1 and 100")
        .bail()
        .toInt(),

    query("before")
        .optional()
        .isMongoId()
        .withMessage("Invalid chat cursor")
    ]
}
