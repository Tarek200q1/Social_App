import { Document, Types } from "mongoose";

interface IComment extends Document<Types.ObjectId> {
  content: string;
  ownerId: Types.ObjectId | string;
  attachments: string[];
  refId: Types.ObjectId | string;
  onModel: string;
}

export { IComment };
