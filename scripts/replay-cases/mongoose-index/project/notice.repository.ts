import { model, Types } from 'mongoose';
import { noticeSchema } from './notice.schema';

const Notice = model('Notice', noticeSchema);

export function listNotices(userId: Types.ObjectId) {
  return Notice.find({ userId }).sort({ createdAt: -1 }).limit(25).exec();
}
