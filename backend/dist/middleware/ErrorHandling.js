"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ErrorHandling;
function ErrorHandling(error, req, res, next) {
    let code = error.code || 500;
    let detail = error.detail || error.details || null;
    let msg = error.message || "Internal server error";
    if (error.name === "MongoServerError") {
        code = 400;
        msg = 'DB error';
        // unique failed
        if (+error.code === 11000) {
            msg = "Validation failed";
            detail = {};
            Object.keys(error.keyPattern).map((key) => {
                detail[key] = `${key} should be unique`;
            });
        }
    }
    res.status(code).json({
        data: detail,
        message: msg,
        meta: null,
    });
}
//# sourceMappingURL=ErrorHandling.js.map