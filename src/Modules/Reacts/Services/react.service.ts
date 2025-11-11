import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { ReactRepository } from "../../../DB/Repositories";
import { BadRequestException, SuccessResponse } from "../../../Utils";
import { IRequest } from "../../../Common";

class ReactService {
  private reactRepo = new ReactRepository();

  addReact = async (req: Request, res: Response, next: NextFunction) => {
    const ownerId = (req as IRequest).loggedInUser.user._id as string;
    const { refId, onModel, type } = req.body;

    if (!refId || !onModel || !type) {
      throw new BadRequestException("refId, onModel & type are required");
    }

    const ownerObjectId = new mongoose.Types.ObjectId(ownerId);
    const refObjectId   = new mongoose.Types.ObjectId(refId);

    const existingReact = await this.reactRepo.findOneDocument({
      ownerId: ownerObjectId,
      refId: refObjectId,
      onModel
    });

    if (existingReact) {
      const updated = await this.reactRepo.updateOneDocument(
        { _id: existingReact._id },
        { type }
      );
      return res.json(SuccessResponse("React updated successfully", 200, updated));
    }

    const newReact = await this.reactRepo.createNewDocument({
      ownerId: ownerObjectId,
      refId: refObjectId,
      onModel,
      type
    });

    return res.json(SuccessResponse("React added successfully", 201, newReact));
  };

  removeReact = async (req: Request, res: Response, next: NextFunction) => {
    const ownerId = (req as IRequest).loggedInUser.user._id as string;
    const { refId, onModel } = req.body;

    if (!refId || !onModel) {
      throw new BadRequestException("refId & onModel are required");
    }

    const ownerObjectId = new mongoose.Types.ObjectId(ownerId);
    const refObjectId   = new mongoose.Types.ObjectId(refId);

    const react = await this.reactRepo.findOneDocument({
      ownerId: ownerObjectId,
      refId: refObjectId,
      onModel
    });

    if (!react) {
      throw new BadRequestException("React not found");
    }

    await this.reactRepo.deleteByIdDocument(react._id as any);

    return res.json(SuccessResponse("React removed successfully", 200));
  };

  getReacts = async (req: Request, res: Response, next: NextFunction) => {
    const { refId, onModel } = req.params;

    if (!refId || !onModel) {
      throw new BadRequestException("refId & onModel are required");
    }

    const refObjectId = new mongoose.Types.ObjectId(refId);

    const reacts = await this.reactRepo.findDocuments({
      refId: refObjectId,
      onModel
    });

    return res.json(SuccessResponse("Reacts fetched successfully", 200, reacts));
  };
}

export default new ReactService();
