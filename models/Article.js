import mongoose from 'mongoose';

const ArticleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  createdBy: { type: String, required: true },
  lockedBy: { type: String, default: null },
  lockedAt: { type: Date, default: null },
  currentVersion: { type: Number, default: 1 },
  embedding: { type: [Number], default: [] },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Auto-unlock if lock is older than 15 minutes
ArticleSchema.methods.isLockExpired = function () {
  if (!this.lockedAt) return false;
  const fifteenMinutes = 15 * 60 * 1000;
  return Date.now() - new Date(this.lockedAt).getTime() > fifteenMinutes;
};

export default mongoose.models.Article || 
  mongoose.model('Article', ArticleSchema);