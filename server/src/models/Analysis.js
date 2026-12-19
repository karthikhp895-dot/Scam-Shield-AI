import mongoose from 'mongoose';

const reasonSchema = new mongoose.Schema(
  {
    rule: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    weight: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
  },
  { _id: false }
);

const analysisSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  inputText: {
    type: String,
    default: '',
    trim: true,
    maxlength: [5000, 'Input text cannot exceed 5000 characters'],
  },
  inputUrl: {
    type: String,
    default: '',
    trim: true,
    maxlength: [2048, 'Input URL cannot exceed 2048 characters'],
  },
  riskScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  riskLevel: {
    type: String,
    required: true,
    enum: ['Low', 'Medium', 'High'],
    index: true,
  },
  category: {
    type: String,
    required: true,
    trim: true,
  },
  reasons: {
    type: [reasonSchema],
    default: [],
  },
  tips: {
    type: [String],
    default: [],
  },
  reportedAsScam: {
    type: Boolean,
    default: false,
  },
  reportNote: {
    type: String,
    default: '',
    trim: true,
    maxlength: [500, 'Report note cannot exceed 500 characters'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

analysisSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Analysis = mongoose.model('Analysis', analysisSchema);
