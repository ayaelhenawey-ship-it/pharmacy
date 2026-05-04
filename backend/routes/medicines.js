import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import Medicine from "../models/Medicine.js";
import { authMiddleware, adminMiddleware } from "../middleware/auth.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "../uploads")),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Get all medicines
router.get("/", async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = {};
    if (category) query.category = category;
    if (search) query.name = { $regex: search, $options: "i" };
    const medicines = await Medicine.find(query);
    res.json(medicines);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single medicine
router.get("/:id", async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) return res.status(404).json({ message: "Not found" });
    res.json(medicine);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add medicine (admin)
router.post("/", authMiddleware, adminMiddleware, upload.single("image"), async (req, res) => {
  try {
    const { name, description, price, stock, category } = req.body;
    const medicine = new Medicine({
      name, description, price, stock, category,
      image: req.file ? req.file.filename : null
    });
    await medicine.save();
    res.status(201).json(medicine);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update medicine (admin)
router.put("/:id", authMiddleware, adminMiddleware, upload.single("image"), async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.file) updates.image = req.file.filename;
    const medicine = await Medicine.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.json(medicine);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete medicine (admin)
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Medicine.findByIdAndDelete(req.params.id);
    res.json({ message: "Medicine deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
