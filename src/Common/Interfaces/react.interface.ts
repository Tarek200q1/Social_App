import { Document, Types } from "mongoose";

export interface IReact extends Document {
  ownerId: Types.ObjectId;
  refId: Types.ObjectId;
  onModel: "Post" | "Comment";
  type: "like" | "love" | "haha" | "sad" | "angry";
}
