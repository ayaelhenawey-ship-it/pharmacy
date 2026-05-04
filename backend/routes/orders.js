import express from "express";
import Order from "../models/Order.js";
import Medicine from "../models/Medicine.js";
import { authMiddleware, adminMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Place order
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { items } = req.body;
    let totalPrice = 0;
    const orderItems = [];

    for (const item of items) {
      const medicine = await Medicine.findById(item.medicineId);
      if (!medicine) return res.status(404).json({ message: `Medicine not found` });
      if (medicine.stock < item.quantity) return res.status(400).json({ message: `Not enough stock for ${medicine.name}` });
      totalPrice += medicine.price * item.quantity;
      orderItems.push({ medicineId: medicine._id, name: medicine.name, price: medicine.price, quantity: item.quantity });
      await Medicine.findByIdAndUpdate(item.medicineId, { $inc: { stock: -item.quantity } });
    }

    const order = new Order({ userId: req.user.id, items: orderItems, totalPrice });
    await order.save();
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get my orders
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all orders (admin)
router.get("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const orders = await Order.find().populate("userId", "username email").sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update order status (admin)
router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
