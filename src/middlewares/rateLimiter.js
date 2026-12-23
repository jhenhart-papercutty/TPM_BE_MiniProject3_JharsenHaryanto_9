import { rateLimit } from "express-rate-limit";

// Limits how often one IP address can hit login / register
export const AuthRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 10, // 10 requests per window
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            success: false,
            message: "Too many attempts. Please try again in 15 minutes.",
        });
    },
});
