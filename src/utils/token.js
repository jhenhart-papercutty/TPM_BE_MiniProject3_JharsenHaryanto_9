import jwt from "jsonwebtoken";

// Read the secret only when needed, and fail loudly if .env forgot it
const GetSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET is not set in .env");
    }
    return secret;
};

// Create a signed token that carries the user's id and email
export const SignToken = (payload) =>
    jwt.sign(payload, GetSecret(), {
        expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });

// Check a token: returns its payload, or throws if it is fake / expired
export const VerifyToken = (token) => jwt.verify(token, GetSecret());
