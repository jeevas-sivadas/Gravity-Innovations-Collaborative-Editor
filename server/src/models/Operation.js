import mongoose from "mongoose";

const operationSchema = new mongoose.Schema({
  documentId: { type: String, required: true, index: true },
  ops: { type: Array, required: true },
  timestamp: { type: Date, default: Date.now, index: true },
});

export default mongoose.model("Operation", operationSchema);
