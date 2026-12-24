import nodemailer from "nodemailer";

export const SendWelcomeEmail = async (email) => {
    try {
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        });

        await transporter.sendMail({
            from: process.env.MAIL_FROM,
            to: email,
            subject: "Welcome to Mini RPG Battle Arena!",
            text: "Your account is ready. Log in, create your fighters and start battling!",
        });
        console.log("Welcome email sent.");
    } catch (error) {
        // Only log it: a failed email must never break registration
        console.error("Welcome email failed:", error.message);
    }
};