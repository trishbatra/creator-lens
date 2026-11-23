import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});

const analysisSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  verdict: String,
  shorts: Array,
  longForm: Array,
  extractedStats: Object,
  // { title, description, videoTitles: [String] } — feeds idea generation
  channelMeta: Object,
});

export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const Analysis = mongoose.models.Analysis || mongoose.model('Analysis', analysisSchema);

const savedItemSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  kind: { type: String, enum: ['idea', 'script'], required: true },
  title: { type: String, required: true },
  content: String,
  vibe: String,
  ideaType: String,
  language: String,
  createdAt: { type: Date, default: Date.now },
});

export const SavedItem = mongoose.models.SavedItem || mongoose.model('SavedItem', savedItemSchema);
