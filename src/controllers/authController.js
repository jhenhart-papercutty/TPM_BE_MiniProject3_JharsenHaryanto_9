import bcrypt from "bcrypt";
import prisma from "../utils/prismaClient.js";
import { SendSuccess } from "../utils/response.js";
import { SignToken } from "../utils/token.js";
import { DeleteUpload } from "../utils/fileHelper.js";
import { SendWelcomeEmail } from "../config/mailer.js";

const SALT_ROUNDS = 10;

const CreateAuthError = (statusCode, message) => {
    const err = new Error(message);
    err.statusCode = statusCode;
    return err;
};

export default class AuthController {
    static async Register(req, res, next) {
        try {
            const cleanEmail = String(req.body.email).trim().toLowerCase();

            // Prevent malicious fake admin login
            if (cleanEmail === "admin@miniarena.local") {
                throw CreateAuthError(409, "Email is already registered.");
            }

            const existingUser = await prisma.user.findUnique({
                where: { email: cleanEmail },
            });
            if (existingUser) {
                throw CreateAuthError(409, "Email is already registered.");
            }

            // Never store the real password, only its hash
            const hashedPassword = await bcrypt.hash(String(req.body.password), SALT_ROUNDS);

            const newUser = await prisma.user.create({
                data: { email: cleanEmail, password: hashedPassword },
                select: { id: true, email: true, createdAt: true },
            });

            // No "await" on purpose: the user shouldn't wait for the email
            SendWelcomeEmail(newUser.email);
            return SendSuccess(res, 201, "Registration successful", newUser);
        } catch (error) {
            next(error);
        }
    }

    static async Login(req, res, next) {
        try {
            const cleanEmail = String(req.body.email).trim().toLowerCase();
            const passwordText = String(req.body.password);

            const user = await prisma.user.findUnique({
                where: { email: cleanEmail },
            });

            const isPasswordCorrect = user
                ? await bcrypt.compare(passwordText, user.password)
                : false;

            // Same message for "no such email" and "wrong password" on purpose
            if (!user || !isPasswordCorrect) {
                throw CreateAuthError(401, "Invalid email or password.");
            }

            const token = SignToken({ id: user.id, email: user.email });

            return SendSuccess(res, 200, "Login successful", {
                token,
                user: { id: user.id, email: user.email },
            });
        } catch (error) {
            next(error);
        }
    }

    // Protected route: tells the front end who is logged in
    static async Me(req, res, next) {
        try {
            const user = await prisma.user.findUnique({
                where: { id: req.user.id },
                select: { id: true, email: true, avatar: true, createdAt: true },
            });

            if (!user) {
                throw CreateAuthError(401, "User no longer exists. Please log in again.");
            }

            return SendSuccess(res, 200, "Authenticated user retrieved", user);
        } catch (error) {
            next(error);
        }
    }

    static async UpdateAvatar(req, res, next) {
        try {
            if (!req.file) {
                throw CreateAuthError(400, "Please choose an image to upload.");
            }

            const oldUser = await prisma.user.findUnique({
                where: { id: req.user.id },
                select: { avatar: true },
            });
            const updatedUser = await prisma.user.update({
                where: { id: req.user.id },
                data: { avatar: req.file.filename },
                select: { id: true, email: true, avatar: true },
            });

            // Saved successfully, so the old picture can go
            await DeleteUpload(oldUser?.avatar);
            return SendSuccess(res, 200, "Profile picture updated", updatedUser);
        } catch (error) {
            // Saving failed, so don't keep the new file
            await DeleteUpload(req.file?.filename);
            next(error);
        }
    }
}


