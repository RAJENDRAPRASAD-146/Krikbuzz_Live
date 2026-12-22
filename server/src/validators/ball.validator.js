
import { body, param, query } from "express-validator";

export const createBallValidator = () => {
    return [
    body("innings")
        .isInt({ min: 1, max: 2 })
        .withMessage("Innings must be either 1 or 2")
        .bail()
        .toInt(),

    body("over")
        .isInt({ min: 0 })
        .withMessage("Over must be a non-negative integer")
        .bail()
        .toInt(),

    body("ballInOver")
        .isInt({ min: 1 })
        .withMessage("Ball number must be a positive integer")
        .bail()
        .toInt(),

    body("batter")
        .isString()
        .withMessage("Batter must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Batter name is required"),

    body("bowler")
        .isString()
        .withMessage("Bowler must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Bowler name is required"),

    body("runs.batter")
        .isInt({ min: 0 })
        .withMessage("Batter runs must be a non-negative integer")
        .bail()
        .toInt(),

    body("runs.extras")
        .isInt({ min: 0 })
        .withMessage("Extra runs must be a non-negative integer")
        .bail()
        .toInt(),

    body("runs.total")
        .isInt({ min: 0 })
        .withMessage("Total runs must be a non-negative integer")
        .bail()
        .toInt(),

    body("extras.type")
        .optional({ values: "null" })
        .isIn(["wide", "no-ball", "bye", "leg-bye", "penalty"])
        .withMessage("Invalid extras type"),

    body("extras.runs")
        .optional()
        .isInt({ min: 0 })
        .withMessage("Extras runs must be a non-negative integer")
        .bail()
        .toInt(),

    body("isLegalDelivery")
        .isBoolean()
        .withMessage("isLegalDelivery must be a boolean")
        .bail()
        .toBoolean(),

    body("isWicket")
        .optional()
        .isBoolean()
        .withMessage("isWicket must be a boolean")
        .bail()
        .toBoolean(),

    body("wicket.playerOut")
        .if(body("isWicket").equals("true"))
        .isString()
        .withMessage("Player out must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Player out is required for a wicket"),

    body("wicket.kind")
        .if(body("isWicket").equals("true"))
        .isString()
        .withMessage("Wicket kind must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Wicket kind is required")
    ]
}

export const getMatchBallsValidator = () => {
    return [
    param("id")
        .isString()
        .withMessage("Match ID must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Match ID is required"),

    query("since")
        .optional()
        .isInt({ min: 0 })
        .withMessage("Sequence number must be a non-negative integer")
        .bail()
        .toInt()
    ]
}
