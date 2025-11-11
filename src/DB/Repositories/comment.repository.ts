import { Model, Types } from "mongoose";
import { BaseRepository } from "./base.repository";
import { IComment } from "../../Common/Interfaces/comment.interface";
import { CommentModel } from "../Models";

export class CommentRepository extends BaseRepository<IComment> {
  constructor(model: Model<IComment> = CommentModel) {
    super(model);
  }

  async findByRef(refId: string | Types.ObjectId, onModel: string) {
    return this.findDocuments({
      refId,
      onModel
    });
  }
}
