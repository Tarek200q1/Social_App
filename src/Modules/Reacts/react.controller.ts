import { Router } from "express";
import { authentication } from "../../Middleware";
import  reactService  from './Services/react.service';
const reactController = Router()

// React on post or comment
reactController.post('/add-react', authentication, reactService.addReact)

// Unreact on post or comment
reactController.delete("/remove-react", authentication, reactService.removeReact);

// Get all reacts for specific post or comment
reactController.get("/:onModel/:refId", reactService.getReacts);


export {reactController}