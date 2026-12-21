import {validatorResult} from "express-validator";
import { ApiError } from "../utils/ApiError";



export const validate = (req, res, next) => {
    const errors = validatorResult(req)
    if(!errors.isEmpty()) {
        return next();
    }
    const extractErrors = [];
    errors.array().map((err) => extractErrors.push(
    {
        [err.path]: err.msg
    }));

    throw new ApiError(422, "Received data is not Valid", extractErrors);

}