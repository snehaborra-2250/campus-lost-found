import { Router } from "express";
import multer from "multer";
import path from "path";
import { protect } from "../middleware/auth.js";
import { listItems, getItem, createItem, updateItem, deleteItem, myItems } from "../controllers/itemController.js";

const router = Router();
const storage = multer.diskStorage({
  destination: "backend/uploads/",
  filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${path.extname(file.originalname).toLowerCase()}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype))
});
router.get("/", listItems);
router.get("/mine", protect, myItems);
router.get("/:id", getItem);
router.post("/", protect, upload.single("image"), createItem);
router.patch("/:id", protect, updateItem);
router.delete("/:id", protect, deleteItem);
export default router;