"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.spaceRoutes = void 0;
const express_1 = require("express");
const space_controller_1 = require("../controllers/space.controller");
exports.spaceRoutes = (0, express_1.Router)();
exports.spaceRoutes.get("/", space_controller_1.listSpaces);
