import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const metricPointSchema = new Schema(
  {
    epoch: { type: Number, required: true },
    value: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false },
);

const artifactSchema = new Schema(
  {
    fileName: { type: String, required: true },
    uri: { type: String, required: true },
    fileSizeBytes: { type: Number, required: true },
  },
  { _id: false },
);

const runSchema = new Schema(
  {
    experimentName: { type: String, required: true },
    runName: { type: String, required: true },
    status: {
      type: String,
      enum: ['RUNNING', 'SUCCEEDED', 'FAILED'],
      default: 'RUNNING',
    },
    framework: { type: String },
    hyperparameters: { type: Schema.Types.Mixed, default: {} },
    metrics_history: { type: Schema.Types.Mixed, default: {} },
    artifacts: { type: [artifactSchema], default: [] },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false },
);

runSchema.index({ experimentName: 1, 'hyperparameters.learning_rate': 1 });
runSchema.index({ status: 1 });

export type MetricPoint = {
  epoch: number;
  value: number;
  timestamp?: Date;
};

export type RunDocument = InferSchemaType<typeof runSchema> & {
  _id: mongoose.Types.ObjectId;
};

export type CreateRunInput = Pick<
  RunDocument,
  'experimentName' | 'runName'
> & {
  status?: RunDocument['status'];
  framework?: string;
  hyperparameters?: Record<string, unknown>;
};

export const Run = mongoose.model('Run', runSchema);
