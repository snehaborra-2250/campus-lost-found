import { Router } from "express";
import { protect, adminOnly } from "../middleware/auth.js";
import Item from "../models/Item.js";
import Claim from "../models/Claim.js";
import User from "../models/User.js";

const router = Router();
router.use(protect, adminOnly);

router.get("/stats", async (req, res) => {
  const [users, items, lost, found, claims, pending] = await Promise.all([
    User.countDocuments(),
    Item.countDocuments(),
    Item.countDocuments({ type: "lost" }),
    Item.countDocuments({ type: "found" }),
    Claim.countDocuments(),
    Claim.countDocuments({ status: "pending" })
  ]);
  res.json({ users, items, lost, found, claims, pending });
});

router.get("/items", async (req, res) => {
  const items = await Item.find().populate("reportedBy", "name email").sort({ createdAt: -1 });
  res.json({ items });
});

router.patch("/items/:id/status", async (req, res) => {
  const allowed = ["open", "claimed", "returned"];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid item status" });
  const item = await Item.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!item) return res.status(404).json({ message: "Item not found" });
  res.json({ message: "Item status updated", item });
});

router.delete("/items/:id", async (req, res) => {
  const item = await Item.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Item not found" });
  await Claim.deleteMany({ item: item._id });
  res.json({ message: "Item and related claims deleted" });
});

export default router;