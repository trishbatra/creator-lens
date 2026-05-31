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
});

export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const Analysis = mongoose.models.Analysis || mongoose.model('Analysis', analysisSchema);
