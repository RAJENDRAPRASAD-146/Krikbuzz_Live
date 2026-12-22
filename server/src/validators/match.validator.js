
import { body } from "express-validator";

export const createMatchValidator = () => {
    return [

    // Match ID
    body("matchId")
        .trim()
        .notEmpty()
        .withMessage("Match ID is required")
        .bail()
        .isString()
        .withMessage("Match ID must be a string"),

    // Team A
    body("teamA")
        .trim()
        .notEmpty()
        .withMessage("Team A is required")
        .bail()
        .isString()
        .withMessage("Team A must be a string"),

    // Team B
    body("teamB")
        .trim()
        .notEmpty()
        .withMessage("Team B is required")
        .bail()
        .isString()
        .withMessage("Team B must be a string")
        .bail()
        .custom((teamB, { req }) => {
            if (
                teamB.toLowerCase() ===
                req.body.teamA.toLowerCase()
            ) {
                throw new Error(
                    "Team A and Team B cannot be the same"
                );
            }

            return true;
        }),

    // Match title
    body("matchTitle")
        .optional({ values: "falsy" })
        .isString()
        .withMessage("Match title must be a string")
        .bail()
        .trim(),

    // Series name
    body("seriesName")
        .optional({ values: "falsy" })
        .isString()
        .withMessage("Series name must be a string")
        .bail()
        .trim(),

    // Match number
    body("matchNumber")
        .optional({ values: "falsy" })
        .isString()
        .withMessage("Match number must be a string")
        .bail()
        .trim(),

    // Match format
    body("format")
        .notEmpty()
        .withMessage("Match format is required")
        .bail()
        .isIn(["T10", "T20", "ODI", "TEST"])
        .withMessage(
            "Format must be T10, T20, ODI or TEST"
        ),

    // Scheduled start time
    body("scheduledStartTime")
        .notEmpty()
        .withMessage("Scheduled start time is required")
        .bail()
        .isISO8601()
        .withMessage(
            "Scheduled start time must be a valid ISO 8601 date"
        ),

    // Time zone
    body("timeZone")
        .optional({ values: "falsy" })
        .isString()
        .withMessage("Time zone must be a string")
        .bail()
        .trim(),

    // Venue name
    body("venue.name")
        .trim()
        .notEmpty()
        .withMessage("Venue name is required"),

    // Venue city
    body("venue.city")
        .trim()
        .notEmpty()
        .withMessage("Venue city is required"),

    // Venue country
    body("venue.country")
        .trim()
        .notEmpty()
        .withMessage("Venue country is required"),

    // Total overs
    body("totalOvers")
        .notEmpty()
        .withMessage("Total overs is required")
        .bail()
        .isInt({ min: 1 })
        .withMessage(
            "Total overs must be a positive integer"
        )
        .bail()
        .toInt()
        .custom((totalOvers, { req }) => {
            const expectedOvers = {
                T10: 10,
                T20: 20,
                ODI: 50
            };

            const expected = expectedOvers[req.body.format];

            if (expected && totalOvers !== expected) {
                throw new Error(
                    `${req.body.format} matches must have ${expected} overs`
                );
            }

            return true;
        })
    ]
}


export const updateMatchStatusValidator = () => {
    return [
    body("status")
        .isString()
        .withMessage("Status must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Match status is required")
        .bail()
        .isIn([
            "live",
            "interrupted",
            "completed",
            "abandoned"
        ])
        .withMessage("Invalid match status"),

    body("reason")
        .if(body("status").equals("interrupted"))
        .isString()
        .withMessage("Interruption reason must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Interruption reason is required"),

    body("expectedResumeAt")
        .optional({ values: "null" })
        .isISO8601({ strict: true, strictSeparator: true })
        .withMessage("Expected resume time must be a valid ISO 8601 date")
]
}
