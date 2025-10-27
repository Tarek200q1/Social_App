"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.postController = void 0;
const express_1 = require("express");
const Middleware_1 = require("../../Middleware");
const posts_service_1 = __importDefault(require("./Services/posts.service"));
const postController = (0, express_1.Router)();
exports.postController = postController;
// Add post
postController.post('/add', Middleware_1.authentication, (0, Middleware_1.Multer)().array('attachments', 3), posts_service_1.default.addPost);
// Update post
postController.put('/update/:postId', Middleware_1.authentication, (0, Middleware_1.Multer)().array('attachments', 3), posts_service_1.default.updatePost);
// Delete post
postController.delete('/delete/:postId', Middleware_1.authentication, posts_service_1.default.deletePost);
// Get all post
postController.get('/home', Middleware_1.authentication, posts_service_1.default.listHomePosts);
// Get post by id
postController.get('/get-post-byId/:postId', posts_service_1.default.getPostById);
// Get all posts for specific user
postController.get('/user-posts', Middleware_1.authentication, posts_service_1.default.getUserPosts);
