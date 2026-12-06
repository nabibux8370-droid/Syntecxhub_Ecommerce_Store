import express from "express";
import { createOrder, myOrders, allOrders, updateStatus } from "../controllers/orderController.js";
import { protect, admin } from "../middleware/auth.js";

const router = express.Router();
router.post("/", protect, createOrder);
router.get("/mine", protect, myOrders);
router.get("/", protect, admin, allOrders);
router.put("/:id/status", protect, admin, updateStatus);
export default router;
