"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentController = void 0;
const express_1 = require("express");
const Middleware_1 = require("../../Middleware");
const comments_service_1 = __importDefault(require("./Services/comments.service"));
const commentController = (0, express_1.Router)();
exports.commentController = commentController;
// create comment
commentController.post("/add-comment", Middleware_1.authentication, comments_service_1.default.addComment);
// delete comment
commentController.delete("/remove-comment/:id", Middleware_1.authentication, comments_service_1.default.removeComment);
// update comment
commentController.put("/update-comment/:id", Middleware_1.authentication, comments_service_1.default.updateComment);
// get comment
commentController.get("/get-comment/:id", comments_service_1.default.getCommentById);
// get all comment
commentController.get("/ref/:onModel/:refId", comments_service_1.default.getCommentsByRef);
