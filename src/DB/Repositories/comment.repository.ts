import { IComment } from "../../Common/Interfaces/comment.interface";
import { CommentModel } from "../Models";
import { BaseRepository } from "./base.repository";


export class CommentRepository extends BaseRepository<IComment> {
    constructor() {
        super(CommentModel)
    }
    
}