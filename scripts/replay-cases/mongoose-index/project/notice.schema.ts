import { Schema } from 'mongoose';

export const noticeSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true },
  externalId: { type: String, required: true, unique: true },
  title: { type: String, required: true },
}, { timestamps: true, collection: 'legacy_notices', versionKey: false });
