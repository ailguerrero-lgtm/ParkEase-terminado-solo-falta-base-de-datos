"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
const app_error_1 = require("../utils/app-error");
function formatZodError(error) {
    return error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
    }));
}
function validate(schema) {
    return (req, res, next) => {
        const result = schema.safeParse({
            body: req.body,
            params: req.params,
            query: req.query,
        });
        if (!result.success) {
            next(new app_error_1.AppError(400, "Datos inválidos.", formatZodError(result.error)));
            return;
        }
        res.locals.validated = result.data;
        next();
    };
}
