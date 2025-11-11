"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Repositories_1 = require("../../../DB/Repositories");
const Utils_1 = require("../../../Utils");
class ReactService {
    reactRepo = new Repositories_1.ReactRepository();
    addReact = async (req, res, next) => {
        const ownerId = req.loggedInUser.user._id;
        const { refId, onModel, type } = req.body;
        if (!refId || !onModel || !type) {
            throw new Utils_1.BadRequestException("refId, onModel & type are required");
        }
        const ownerObjectId = new mongoose_1.default.Types.ObjectId(ownerId);
        const refObjectId = new mongoose_1.default.Types.ObjectId(refId);
        const existingReact = await this.reactRepo.findOneDocument({
            ownerId: ownerObjectId,
            refId: refObjectId,
            onModel
        });
        if (existingReact) {
            const updated = await this.reactRepo.updateOneDocument({ _id: existingReact._id }, { type });
            return res.json((0, Utils_1.SuccessResponse)("React updated successfully", 200, updated));
        }
        const newReact = await this.reactRepo.createNewDocument({
            ownerId: ownerObjectId,
            refId: refObjectId,
            onModel,
            type
        });
        return res.json((0, Utils_1.SuccessResponse)("React added successfully", 201, newReact));
    };
    removeReact = async (req, res, next) => {
        const ownerId = req.loggedInUser.user._id;
        const { refId, onModel } = req.body;
        if (!refId || !onModel) {
            throw new Utils_1.BadRequestException("refId & onModel are required");
        }
        const ownerObjectId = new mongoose_1.default.Types.ObjectId(ownerId);
        const refObjectId = new mongoose_1.default.Types.ObjectId(refId);
        const react = await this.reactRepo.findOneDocument({
            ownerId: ownerObjectId,
            refId: refObjectId,
            onModel
        });
        if (!react) {
            throw new Utils_1.BadRequestException("React not found");
        }
        await this.reactRepo.deleteByIdDocument(react._id);
        return res.json((0, Utils_1.SuccessResponse)("React removed successfully", 200));
    };
    getReacts = async (req, res, next) => {
        const { refId, onModel } = req.params;
        if (!refId || !onModel) {
            throw new Utils_1.BadRequestException("refId & onModel are required");
        }
        const refObjectId = new mongoose_1.default.Types.ObjectId(refId);
        const reacts = await this.reactRepo.findDocuments({
            refId: refObjectId,
            onModel
        });
        return res.json((0, Utils_1.SuccessResponse)("Reacts fetched successfully", 200, reacts));
    };
}
exports.default = new ReactService();
