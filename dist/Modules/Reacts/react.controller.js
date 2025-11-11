"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reactController = void 0;
const express_1 = require("express");
const Middleware_1 = require("../../Middleware");
const react_service_1 = __importDefault(require("./Services/react.service"));
const reactController = (0, express_1.Router)();
exports.reactController = reactController;
// React on post or comment
reactController.post('/add-react', Middleware_1.authentication, react_service_1.default.addReact);
// Unreact on post or comment
reactController.delete("/remove-react", Middleware_1.authentication, react_service_1.default.removeReact);
// Get all reacts for specific post or comment
reactController.get("/:onModel/:refId", react_service_1.default.getReacts);
