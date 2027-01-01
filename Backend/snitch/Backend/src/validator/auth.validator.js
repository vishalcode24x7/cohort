import { body, validationResult } from "express-validator";

function validateRequest(req, res, next) {
    const error = validationResult(req);
    if(!error.isEmpty()) {
        return res.status(400).json({ errors: error.array() });
    }
    next();
}

export const validateRegisterUser = [
    body("email")
        .isEmail().withMessage("Invalid email address"),
    body("contact")
        .isMobilePhone().withMessage("Invalid contact number")
        .notEmpty().matches(/^\d{10}$/).withMessage("Contact number must be 10 digits"),
    body("password")
        .notEmpty().isLength({ min: 8 }).withMessage("Password must be at least 8 characters long"),
    body("fullName")
        .notEmpty().withMessage("Full name is required")
        .isLength({ min: 3 }).withMessage("Full name must be at least 3 characters long"),
    body("isSeller")
        .isBoolean().withMessage("isSeller must be a boolean value"),
        
    validateRequest
]