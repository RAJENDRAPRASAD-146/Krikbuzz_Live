import { param } from "express-validator";

export const startSimulationValidator = ()=> {
    return [
    param("id")
        .trim()
        .notEmpty()
        .withMessage("Match ID is required")
    ]
}