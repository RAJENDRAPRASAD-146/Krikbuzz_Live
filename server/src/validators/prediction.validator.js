import { body, param } from "express-validator";

// Validate prediction submission
export const createPredictionValidator = () => {
  return [
    // Match ID
    param("id")
      .isString()
      .withMessage("Match ID must be a string")
      .bail()
      .trim()
      .notEmpty()
      .withMessage("Match ID is required"),

    // Innings
    body("innings")
      .isInt({ min: 1, max: 2 })
      .withMessage("Innings must be either 1 or 2")
      .bail()
      .toInt(),

    // Over number
    body("over")
      .isInt({ min: 0 })
      .withMessage("Over must be a non-negative integer")
      .bail()
      .toInt(),

    // Prediction bucket
    body("bucket")
      .isString()
      .withMessage("Prediction bucket must be a string")
      .bail()
      .trim()
      .isIn(["0-5", "6-10", "11+"])
      .withMessage("Bucket must be 0-5, 6-10, or 11+"),
  ];
};

export const getLeaderboardValidator = () => {
    return [
    param("id")
        .isString()
        .withMessage("Match ID must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Match ID is required")
    ]
}
