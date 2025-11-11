"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentService = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Repositories_1 = require("../../../DB/Repositories");
const Utils_1 = require("../../../Utils");
class CommentService {
    commentRepo;
    postRepo = new Repositories_1.PostRepository();
    constructor() {
        this.commentRepo = new Repositories_1.CommentRepository();
    }
    addComment = async (req, res, next) => {
        const ownerId = req.loggedInUser.user._id;
        const { content, attachments, refId, onModel } = req.body;
        if (!content || !refId || !onModel) {
            throw new Utils_1.BadRequestException("content, refId & onModel are required");
        }
        const ownerObjectId = new mongoose_1.default.Types.ObjectId(ownerId);
        const refObjectId = new mongoose_1.default.Types.ObjectId(refId);
        let exists;
        if (onModel === "post") {
            exists = await this.postRepo.findOneDocument(refObjectId);
            if (!exists)
                throw new Utils_1.BadRequestException("Post not found");
        }
        else if (onModel === "comment") {
            exists = await this.commentRepo.findOneDocument(refObjectId);
            if (!exists)
                throw new Utils_1.BadRequestException("Comment not found");
        }
        else {
            throw new Utils_1.BadRequestException("Invalid onModel value");
        }
        const newComment = await this.commentRepo.createNewDocument({
            content,
            attachments,
            ownerId: ownerObjectId,
            refId: refObjectId,
            onModel
        });
        return res.json((0, Utils_1.SuccessResponse)("Comment added successfully", 201, newComment));
    };
    removeComment = async (req, res, next) => {
        const { id } = req.params;
        if (!id)
            throw new Utils_1.BadRequestException("Comment ID is required");
        const commentObjectId = new mongoose_1.default.Types.ObjectId(id);
        const comment = await this.commentRepo.findOneDocument({ _id: commentObjectId });
        if (!comment)
            throw new Utils_1.BadRequestException("Comment not found");
        await this.commentRepo.deleteOneDocument({ _id: commentObjectId });
        return res.json((0, Utils_1.SuccessResponse)("Comment removed successfully", 200));
    };
    updateComment = async (req, res, next) => {
        const { id } = req.params;
        const { content, attachments } = req.body;
        if (!id || !content)
            throw new Utils_1.BadRequestException("Comment ID & content are required");
        const filter = { _id: new mongoose_1.default.Types.ObjectId(id) };
        const updated = await this.commentRepo.updateOneDocument(filter, { content, attachments });
        return res.json((0, Utils_1.SuccessResponse)("Comment updated successfully", 200, updated));
    };
    getCommentById = async (req, res, next) => {
        const { id } = req.params;
        if (!id)
            throw new Utils_1.BadRequestException("Comment ID is required");
        const comment = await this.commentRepo.findOneDocument({ _id: new mongoose_1.default.Types.ObjectId(id) });
        return res.json((0, Utils_1.SuccessResponse)("Comment fetched successfully", 200, comment));
    };
    getCommentsByRef = async (req, res, next) => {
        const { refId, onModel } = req.params;
        if (!refId || !onModel)
            throw new Utils_1.BadRequestException("refId & onModel are required");
        const refObjectId = new mongoose_1.default.Types.ObjectId(refId);
        const comments = await this.commentRepo.findDocuments({
            refId: refObjectId,
            onModel
        });
        return res.json((0, Utils_1.SuccessResponse)("Comments fetched successfully", 200, comments));
    };
}
exports.CommentService = CommentService;
exports.default = new CommentService();
