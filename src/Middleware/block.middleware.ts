import { NextFunction, Request, RequestHandler, Response } from "express";
import { IRequest } from "../Common";
import { UserModel } from "../DB/Models";
import { UnauthorizedException } from "../Utils";

export const blockMiddleware: RequestHandler = async (req: Request, res: Response, next: NextFunction) => {
  const { user } = (req as IRequest).loggedInUser;

  const targetUserId = (req.body.targetUserId || req.params.targetUserId) as string;
  const myId = user._id as string;

  if (!targetUserId) return next();

  const me = await UserModel.findById(myId).select("blockedUsers");
  const target = await UserModel.findById(targetUserId).select("blockedUsers");

  // Check if I blocked target
  if (me?.blockedUsers?.some(id => id.equals(targetUserId)))
    return next(new UnauthorizedException("You blocked this user"));

  // Check if target blocked me
  if (target?.blockedUsers?.some(id => id.equals(myId)))
    return next(new UnauthorizedException("You are blocked by this user"));

  next();
};
