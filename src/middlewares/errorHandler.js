export const ErrorHandler = (err, req, res, next) => {
    
    // Json Parsing Error
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Request body is not valid JSON.",
        });
    }
    
    // Prisma ORM Error Codes
    if (err.code === "P2025") {
        return res.status(404).json({
            success: false,
            message: "Record not found in database.",
        });
    }
    if (err.code === "P2002") {
        return res.status(409).json({
            success: false,
            message: "Duplicate value: record already exists.",
        });
    }
    if (err.code === "P2003") {
        return res.status(400).json({
            success: false,
            message: "Action will break relations (unknown typeId, or a type that fighters still use).",
        });
    }

    const statusCode = err.statusCode || 500;
    if (statusCode >= 500) console.error(err);
    const message = statusCode >= 500 ? "Internal Server Error" : err.message;
    return res.status(statusCode).json({
        success: false,
        message,
    });
};