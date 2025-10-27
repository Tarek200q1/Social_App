import { FilterQuery, PaginateOptions } from "mongoose";
import { IPost } from "../../Common/Interfaces/post.interface";
import { PostModel } from "../Models/post.model";
import { BaseRepository } from "./base.repository";



export class PostRepository extends BaseRepository<IPost> {
    private PostModel; 

    constructor() {
        super(PostModel)
        this.PostModel = PostModel
    }

    async countDocuments(filter = {}) {
        return await this.PostModel.countDocuments(filter)
    }

    async postPagination(filters?: FilterQuery<IPost>, options?: PaginateOptions) {
        return await PostModel.paginate(filters, options)
    }
}
