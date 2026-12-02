import Claim from "../models/Claim.js";
import Item from "../models/Item.js";

export async function createClaim(req, res) {
  const { message } = req.body;
  if (!message || message.trim().length < 10) {
    return res.status(400).json({ message: "Explain why this item belongs to you (at least 10 characters)" });
  }
  const item = await Item.findById(req.params.itemId);
  if (!item) return res.status(404).json({ message: "Item not found" });
  if (item.type !== "found") return res.status(400).json({ message: "Claims can only be submitted for found items" });
  if (item.status !== "open") return res.status(400).json({ message: "This item is no longer available to claim" });
  if (String(item.reportedBy) === req.user.id) return res.status(400).json({ message: "You cannot claim your own report" });
  try {
    const claim = await Claim.create({ item: item._id, claimant: req.user.id, message: message.trim() });
    res.status(201).json({ message: "Claim submitted", claim });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "You already submitted a claim for this item" });
    throw error;
  }
}

export async function myClaims(req, res) {
  const claims = await Claim.find({ claimant: req.user.id }).populate("item").sort({ createdAt: -1 });
  res.json({ claims });
}

export async function reviewClaim(req, res) {
  const { status } = req.body;
  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({ message: "Status must be approved or rejected" });
  }
  const claim = await Claim.findById(req.params.id).populate("item");
  if (!claim) return res.status(404).json({ message: "Claim not found" });
  if (String(claim.item.reportedBy) !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ message: "Only the reporter or admin can review this claim" });
  }
  if (claim.status !== "pending") return res.status(400).json({ message: "This claim has already been reviewed" });
  claim.status = status;
  await claim.save();
  if (status === "approved") {
    await Item.findByIdAndUpdate(claim.item._id, { status: "claimed" });
    await Claim.updateMany({ item: claim.item._id, _id: { $ne: claim._id }, status: "pending" }, { status: "rejected" });
  }
  res.json({ message: `Claim ${status}`, claim });
}

export async function allClaims(req, res) {
  const claims = await Claim.find().populate("item").populate("claimant", "name email").sort({ createdAt: -1 });
  res.json({ claims });
}