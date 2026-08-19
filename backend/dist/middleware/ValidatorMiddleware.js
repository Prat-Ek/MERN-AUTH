"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const bodyValidator = (schema) => {
    return async (req, res, next) => {
        try {
            console.log("BODY:", req.body);
            const data = req.body;
            if (!data) {
                throw { code: 422, message: "Data not set" };
            }
            const parsedData = await schema.parseAsync(data);
            req.body = parsedData;
            next();
        }
        catch (exception) {
            console.log("ZOD/ERROR:", exception);
            if (exception instanceof zod_1.ZodError) {
                const errBag = {};
                exception.issues.forEach((error) => {
                    console.log("ISSUE:", error);
                    errBag[error.path.join(".")] = error.message;
                });
                console.log("ERROR BAG:", errBag);
                next({
                    code: 400,
                    detail: errBag,
                    message: "Validation Failed",
                });
            }
            else {
                next(exception);
            }
        }
    };
};
exports.default = bodyValidator;
//# sourceMappingURL=ValidatorMiddleware.js.map