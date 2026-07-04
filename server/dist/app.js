"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const path_1 = __importDefault(require("path"));
const env_1 = require("./config/env");
const error_middleware_1 = require("./middlewares/error.middleware");
const routes_1 = require("./routes");
function createApp() {
    const app = (0, express_1.default)();
    app.use((0, cors_1.default)({
        origin: env_1.env.corsOrigin === "*" ? true : env_1.env.corsOrigin.split(",").map((origin) => origin.trim()),
        credentials: true,
    }));
    app.use(express_1.default.json());
    app.use("/api", routes_1.apiRoutes);
    if (env_1.env.nodeEnv === "production") {
        const clientDist = path_1.default.resolve(__dirname, "../../dist");
        app.use(express_1.default.static(clientDist));
        app.get("*", (_req, res) => {
            res.sendFile(path_1.default.join(clientDist, "index.html"));
        });
    }
    app.use(error_middleware_1.notFound);
    app.use(error_middleware_1.errorHandler);
    return app;
}
