import mongoose from "mongoose";

const itemSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String, required: true },
  date: { type: Date, required: true },
  type: { type: String, enum: ["lost", "found"], required: true },
  image: { type: String, default: "" },
  status: { type: String, enum: ["open", "claimed", "returned"], default: "open" },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

itemSchema.index({ title: "text", description: "text", location: "text" });
export default mongoose.model("Item", itemSchema);