import mongoose from 'mongoose';

const VersionSchema = new mongoose.Schema({
  articleId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Article', 
    required: true 
  },
  versionNumber: { type: Number, required: true },
  content: { type: String, required: true },
  editedBy: { type: String, required: true },
  summary: { type: String, default: '' },
  embedding: { type: [Number], default: [] },
  semanticScore: { type: Number, default: null },
  credibilityResult: { type: mongoose.Schema.Types.Mixed, default: null },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Version || mongoose.model('Version', VersionSchema);