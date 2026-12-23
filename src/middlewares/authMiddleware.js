import { VerifyToken } from "../utils/token.js";
import prisma from "../utils/prismaClient.js";

const CreateAuthError = (message) => {
    const err = new Error(message);
    err.statusCode = 401;
    return err;
};

// Gatekeeper: put this before any route that needs a logged-in user
export const Authenticate = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    // Case 1: no token at all
    if (!authHeader) {
        return next(CreateAuthError("Authentication required. Please log in."));
    }

    // Expected format: "Bearer <token>"
    const [scheme, token] = authHeader.split(" ");
    if (scheme !== "Bearer" || !token) {
        return next(CreateAuthError("Invalid authorization format. Use: Bearer <token>"));
    }

    try {
        const decoded = VerifyToken(token);

        // Check if the user exist, or a lost token is used
        const user = await prisma.user.findUnique({ where: { id: decoded.id } });
        if (!user) {
            return next(CreateAuthError("User no longer exists. Please log in again."));
        }

        // Other middleware and controllers can now read req.user
        req.user = { id: decoded.id, email: decoded.email };
        return next();
    } catch (error) {
        // Case 2: token was valid once but is now too old
        if (error.name === "TokenExpiredError") {
            return next(CreateAuthError("Token has expired. Please log in again."));
        }
        // Case 3: token is fake, edited, or broken
        if (error.name === "JsonWebTokenError") {
            return next(CreateAuthError("Invalid token."));
        }
        return next(error);
    }
};

// Verify admin authorization for admin exclusive actions

const ADMIN_EMAIL = "admin@miniarena.local"; // must match seed.js

// Must come after Authenticate, which fills in req.user
export const RequireAdmin = (req, res, next) => {
    if (req.user?.email !== ADMIN_EMAIL) {
        const err = new Error("Only The Admin can perform the given action. (Such as modifying character types)");
        err.statusCode = 403;
        return next(err);
    }
    return next();
};