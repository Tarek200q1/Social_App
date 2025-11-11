import { Router } from "express";
import { authentication } from "../../Middleware";
import commentService from './Services/comments.service'
const commentController = Router()


// create comment
commentController.post("/add-comment", authentication, commentService.addComment);

// delete comment
commentController.delete("/remove-comment/:id", authentication, commentService.removeComment);

// update comment
commentController.put("/update-comment/:id", authentication, commentService.updateComment);

// get comment
commentController.get("/get-comment/:id", commentService.getCommentById)

// get all comment
commentController.get("/ref/:onModel/:refId", commentService.getCommentsByRef);


export {commentController}