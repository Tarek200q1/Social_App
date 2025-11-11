import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { CommentRepository, PostRepository } from "../../../DB/Repositories";
import { BadRequestException, SuccessResponse } from "../../../Utils";

export class CommentService {
  private commentRepo: CommentRepository;
  private postRepo = new PostRepository()

  constructor() {
    this.commentRepo = new CommentRepository();
  }


  addComment = async (req: Request, res: Response, next: NextFunction) => {
  
        const ownerId = (req as any).loggedInUser.user._id as string;
        const { content, attachments, refId, onModel } = req.body;

        if (!content || !refId || !onModel) {
        throw new BadRequestException("content, refId & onModel are required");
        }

        const ownerObjectId = new mongoose.Types.ObjectId(ownerId);
        const refObjectId   = new mongoose.Types.ObjectId(refId);

       
        let exists;
        if (onModel === "post") {
        exists = await this.postRepo.findOneDocument(refObjectId); 
        if (!exists) throw new BadRequestException("Post not found");
        } else if (onModel === "comment") {
        exists = await this.commentRepo.findOneDocument(refObjectId);
        if (!exists) throw new BadRequestException("Comment not found");
        } else {
        throw new BadRequestException("Invalid onModel value");
        }

        const newComment = await this.commentRepo.createNewDocument({
        content,
        attachments,
        ownerId: ownerObjectId,
        refId: refObjectId,
        onModel
        });

        return res.json(SuccessResponse("Comment added successfully", 201, newComment));
    };

  removeComment = async (req: Request, res: Response, next: NextFunction) => {
    
      const { id } = req.params;

      if (!id) throw new BadRequestException("Comment ID is required");

      const commentObjectId = new mongoose.Types.ObjectId(id);

      const comment = await this.commentRepo.findOneDocument({ _id: commentObjectId });
      if (!comment) throw new BadRequestException("Comment not found");

      await this.commentRepo.deleteOneDocument({ _id: commentObjectId });

      return res.json(SuccessResponse("Comment removed successfully", 200));
  
  };

  updateComment = async (req: Request, res: Response, next: NextFunction) => {
    
      const { id } = req.params;
      const { content, attachments } = req.body;

      if (!id || !content) throw new BadRequestException("Comment ID & content are required");

      const filter = { _id: new mongoose.Types.ObjectId(id) };

      const updated = await this.commentRepo.updateOneDocument(filter, { content, attachments });

      return res.json(SuccessResponse("Comment updated successfully", 200, updated));
   
  };

  getCommentById = async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      if (!id) throw new BadRequestException("Comment ID is required");

      const comment = await this.commentRepo.findOneDocument({ _id: new mongoose.Types.ObjectId(id) });

      return res.json(SuccessResponse("Comment fetched successfully", 200, comment));
  };

  getCommentsByRef = async (req: Request, res: Response, next: NextFunction) => {
      const { refId, onModel } = req.params;

      if (!refId || !onModel) throw new BadRequestException("refId & onModel are required");

      const refObjectId = new mongoose.Types.ObjectId(refId);

      const comments = await this.commentRepo.findDocuments({
        refId: refObjectId,
        onModel
      });

      return res.json(SuccessResponse("Comments fetched successfully", 200, comments));
   
  };
}


export default new CommentService();