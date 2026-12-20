const ALLOWED_ELEMENTS = ["Fire", "Water", "Earth"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CreateValidationError = (message) => {
    const err = new Error(message);
    err.statusCode = 400;
    return err;
};

export const ValidateFighter = (req, res, next) => {
    const { name, hp, atk, sp_atk, typeId } = req.body ?? {};
    const cleanName = String(name ?? "").trim();
    const numericHp = Number(hp);
    const numericAtk = Number(atk);
    const numericTypeId = Number(typeId);

    if (!cleanName) {
        return next(CreateValidationError("Fighter name is required."));
    }
    if (!Number.isFinite(numericHp) || numericHp < 10 || numericHp > 999) {
        return next(CreateValidationError("HP must be between 10 and 999."));
    }
    if (!Number.isFinite(numericAtk) || numericAtk < 5 || numericAtk > 200) {
        return next(CreateValidationError("Attack must be between 5 and 200."));
    }
    if (!ALLOWED_ELEMENTS.includes(sp_atk)) {
        return next(CreateValidationError("sp_atk must be Fire, Water, or Earth."));
    }
    if (!Number.isInteger(numericTypeId) || numericTypeId <= 0) {
        return next(CreateValidationError("Valid typeId is required."));
    }

    return next();
};

export const ValidateFighterType = (req, res, next) => {
    const cleanName = String(req.body?.name ?? "").trim();
    if (!cleanName) {
        return next(CreateValidationError("Type name is required."));
    }
    return next();
};

export const ValidateRegister = (req, res, next) => {
    const { email, password } = req.body ?? {};
    const cleanEmail = String(email ?? "").trim();
    const passwordText = String(password ?? "");

    if (!EMAIL_PATTERN.test(cleanEmail)) {
        return next(CreateValidationError("A valid email address is required."));
    }
    if (passwordText.length < 8) {
        return next(CreateValidationError("Password must be at least 8 characters."));
    }
    // bcrypt only reads the first 72 bytes, so longer passwords are refused
    if (Buffer.byteLength(passwordText, "utf8") > 72) {
        return next(CreateValidationError("Password is too long (max 72 bytes)."));
    }

    return next();
};

export const ValidateLogin = (req, res, next) => {
    const { email, password } = req.body ?? {};
    const cleanEmail = String(email ?? "").trim();
    const passwordText = String(password ?? "");

    if (!cleanEmail || !passwordText) {
        return next(CreateValidationError("Email and password are required."));
    }

    return next();
};
