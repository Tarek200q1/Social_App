import { Router } from "express";
import { authentication, Multer } from "../../Middleware";
import postsService from './Services/posts.service'
const postController = Router()

// Add post
postController.post('/add', authentication, Multer().array('attachments', 3), postsService.addPost)

// Update post
postController.put('/update/:postId', authentication, Multer().array('attachments', 3), postsService.updatePost)

// Delete post
postController.delete('/delete/:postId', authentication, postsService.deletePost)

// Get all post
postController.get('/home', authentication, postsService.listHomePosts)

// Get post by id
postController.get('/get-post-byId/:postId', postsService.getPostById)

// Get all posts for specific user
postController.get('/user-posts', authentication, postsService.getUserPosts)

export {postController}