import mongoose from "mongoose";
import { IReact } from "../../Common/Interfaces/react.interface";
import { OnModelEnum } from "../../Common/Enums/react.enum";

const reactSchema = new mongoose.Schema<IReact>({
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  refId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'onModel', // هيربط بأي موديل حسب onModel
    required: true
  },
  onModel: {
    type: String,
    enum: OnModelEnum, // مثال: ["Post", "Comment"]
    required: true
  },
  type: {
    type: String,
    enum: ["like", "love", "haha", "sad", "angry"], // أنواع الريآكت
    required: true
  }
}, { timestamps: true });

export const ReactModel = mongoose.model<IReact>('React', reactSchema);
