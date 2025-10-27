"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const Repositories_1 = require("../../../DB/Repositories");
const Common_1 = require("../../../Common");
const Models_1 = require("../../../DB/Models");
const Utils_1 = require("../../../Utils");
const pagination_utils_1 = require("../../../Utils/Pagination/pagination.utils");
class PostService {
    postRepo = new Repositories_1.PostRepository();
    userRepo = new Repositories_1.UserRepository(Models_1.UserModel);
    friendShipRepo = new Repositories_1.FriendShipRepository();
    S3ClientService = new Utils_1.S3ClientService();
    addPost = async (req, res, next) => {
        const { user: { _id } } = req.loggedInUser;
        const { description, allowComments, tags } = req.body;
        const files = req.files;
        if (!description && (files && !files.length))
            throw new Utils_1.BadRequestException('Description or files is required');
        let uniqueTags = [];
        if (tags) {
            const users = await this.userRepo.findDocuments({ _id: { $in: tags } });
            if (users.length !== tags.length)
                throw new Utils_1.BadRequestException('Invalid tags');
            const friends = await this.friendShipRepo.findDocuments({
                status: Common_1.FriendShipStatusEnum.ACCEPTED,
                $or: [
                    { requestFromId: _id, requestToId: { $in: tags } },
                    { requestFromId: { $in: tags }, requestToId: _id }
                ]
            });
            if (friends.length !== tags.length)
                throw new Utils_1.BadRequestException('Invalid tags');
            uniqueTags = Array.from(new Set(tags));
        }
        let attachments = [];
        if (files?.length) {
            const uploadedData = await this.S3ClientService.UploadFilesOnS3(files, `${_id}/posts`);
            attachments = uploadedData.map(({ key }) => (key));
        }
        const post = await this.postRepo.createNewDocument({
            description,
            attachments,
            ownerId: _id,
            allowComments,
            tags: uniqueTags
        });
        res.json((0, Utils_1.SuccessResponse)('Post created successfully', 201, post));
    };
    updatePost = async (req, res, next) => {
        const { user: { _id } } = req.loggedInUser;
        const { postId } = req.params;
        const { description, allowComments, tags, removeOldAttachments } = req.body;
        const files = req.files;
        const posts = await this.postRepo.findDocuments({ _id: postId, ownerId: _id });
        const post = posts[0];
        if (!post)
            throw new Utils_1.BadRequestException('Post not found or unauthorized');
        let uniqueTags = [];
        if (tags && tags.length) {
            const users = await this.userRepo.findDocuments({ _id: { $in: tags } });
            if (users.length !== tags.length)
                throw new Utils_1.BadRequestException('Invalid tags');
            const friends = await this.friendShipRepo.findDocuments({
                status: Common_1.FriendShipStatusEnum.ACCEPTED,
                $or: [
                    { requestFromId: _id, requestToId: { $in: tags } },
                    { requestFromId: { $in: tags }, requestToId: _id }
                ]
            });
            if (friends.length !== tags.length)
                throw new Utils_1.BadRequestException('Invalid tags');
            uniqueTags = Array.from(new Set(tags));
        }
        let newAttachments = post.attachments || [];
        if (files?.length) {
            const uploadedData = await this.S3ClientService.UploadFilesOnS3(files, `${_id}/posts`);
            const uploadedKeys = uploadedData.map(({ key }) => key);
            newAttachments = [...newAttachments, ...uploadedKeys];
        }
        if (removeOldAttachments?.length) {
            newAttachments = newAttachments.filter(att => !removeOldAttachments.includes(att));
            await this.S3ClientService.DeleteFileFromS3(removeOldAttachments);
        }
        const updatedPost = await this.postRepo.updateOneDocument({ _id: postId }, {
            ...(description && { description }),
            ...(allowComments !== undefined && { allowComments }),
            ...(uniqueTags.length && { tags: uniqueTags }),
            attachments: newAttachments
        });
        res.json((0, Utils_1.SuccessResponse)('Post updated successfully', 200, updatedPost));
    };
    listHomePosts = async (req, res, next) => {
        const { user: { _id } } = req.loggedInUser;
        const { page, limit } = req.query;
        const { limit: currentLimit, skip } = (0, pagination_utils_1.pagination)({ page: Number(page), limit: Number(limit) });
        const totalPages = await this.postRepo.postPagination({}, {
            limit: currentLimit,
            page: Number(page),
            customLabels: {
                totalDocs: 'totalPosts',
                docs: 'posts',
                page: 'currentPage',
                meta: 'meta'
            },
            populate: [
                {
                    path: 'ownerId',
                    select: 'firstName lastName '
                }
            ]
        });
        const posts = await this.postRepo.findDocuments({ ownerId: { $ne: _id } }, {}, { limit: currentLimit, skip });
        return res.json((0, Utils_1.SuccessResponse)('Posts fetched successfully', 200, { posts, totalPages }));
    };
    getPostById = async (req, res, next) => {
        const { postId } = req.params;
        if (!postId)
            throw new Utils_1.BadRequestException('postId is required');
        const post = await this.postRepo.findDocumentById(postId);
        if (!post)
            throw new Utils_1.BadRequestException('Post not found');
        await post.populate([
            { path: 'ownerId', select: 'firstName lastName' },
            { path: 'tags', select: 'firstName lastName' }
        ]);
        return res.json((0, Utils_1.SuccessResponse)('Post fetched successfully', 200, post));
    };
    getUserPosts = async (req, res, next) => {
        const { user: { _id } } = req.loggedInUser;
        const posts = await this.postRepo.findDocuments({ ownerId: _id });
        if (!posts.length)
            throw new Utils_1.BadRequestException('No posts found for this user');
        const populatedPosts = await Promise.all(posts.map(post => post.populate([
            { path: 'ownerId', select: 'firstName lastName' },
            { path: 'tags', select: 'firstName lastName' }
        ])));
        return res.json((0, Utils_1.SuccessResponse)('Posts fetched successfully', 200, populatedPosts));
    };
    deletePost = async (req, res, next) => {
        const _id = req.loggedInUser.user._id;
        const { postId } = req.params;
        if (!postId)
            throw new Utils_1.BadRequestException('postId is required');
        const post = await this.postRepo.findDocumentById(postId);
        if (!post)
            throw new Utils_1.BadRequestException('Post not found');
        if (post.ownerId.toString() !== _id.toString()) {
            throw new Utils_1.BadRequestException('You are not allowed to delete this post');
        }
        if (post.attachments?.length) {
            for (const fileKey of post.attachments) {
                await this.S3ClientService.DeleteFileFromS3(fileKey);
            }
        }
        await this.postRepo.deleteByIdDocument(post._id);
        return res.json((0, Utils_1.SuccessResponse)('Post deleted successfully', 200));
    };
}
exports.default = new PostService;
