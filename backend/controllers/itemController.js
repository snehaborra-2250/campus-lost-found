import Item from "../models/Item.js";

export async function listItems(req, res) {
  const { q, category, location, type, sort = "newest" } = req.query;
  const filter = { status: { $ne: "returned" } };
  if (category) filter.category = category;
  if (location) filter.location = { $regex: location, $options: "i" };
  if (type) filter.type = type;
  if (q) filter.$or = ["title", "description", "location"].map(k => ({ [k]: { $regex: q, $options: "i" } }));
  const sortOption = sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };
  const items = await Item.find(filter).sort(sortOption).populate("reportedBy", "name");
  res.json({ count: items.length, items });
}

export async function getItem(req, res) {
  const item = await Item.findById(req.params.id).populate("reportedBy", "name");
  if (!item) return res.status(404).json({ message: "Item not found" });
  res.json({ item });
}

export async function createItem(req, res) {
  const { title, category, description, location, date, type } = req.body;
  if (!title || !category || !description || !location || !date || !type) return res.status(400).json({ message: "Please complete all required fields" });
  if (!["lost", "found"].includes(type)) return res.status(400).json({ message: "Type must be lost or found" });

  // Similarity warning: same type, similar title, same campus location, recent 30 days.
  const duplicate = await Item.findOne({
    type, location: { $regex: location, $options: "i" },
    title: { $regex: title.trim().split(/\s+/).slice(0, 2).join("|"), $options: "i" },
    createdAt: { $gte: new Date(Date.now() - 30 * 86400000) }
  });
  const item = await Item.create({
    title, category, description, location, date, type,
    image: req.file ? `/uploads/${req.file.filename}` : "",
    reportedBy: req.user.id
  });
  res.status(201).json({ message: "Report submitted", possibleDuplicate: Boolean(duplicate), similarItemId: duplicate?._id || null, item });
}

export async function updateItem(req, res) {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ message: "Item not found" });
  if (String(item.reportedBy) !== req.user.id && req.user.role !== "admin") return res.status(403).json({ message: "You cannot edit this report" });
  const allowed = ["title", "category", "description", "location", "date", "type", "status"];
  allowed.forEach(key => { if (req.body[key] !== undefined) item[key] = req.body[key]; });
  await item.save();
  res.json({ message: "Item updated", item });
}

export async function deleteItem(req, res) {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ message: "Item not found" });
  if (String(item.reportedBy) !== req.user.id && req.user.role !== "admin") return res.status(403).json({ message: "You cannot delete this report" });
  await item.deleteOne();
  res.json({ message: "Item deleted" });
}

export async function myItems(req, res) {
  const items = await Item.find({ reportedBy: req.user.id }).sort({ createdAt: -1 });
  res.json({ items });
}