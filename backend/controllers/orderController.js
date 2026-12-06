import Order from "../models/Order.js";
import Product from "../models/Product.js";

export const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;
    if (!items?.length) return res.status(400).json({ message: "Cart is empty" });

    let total = 0;
    const orderItems = [];
    const products = [];
    for (const i of items) {
      const p = await Product.findById(i.product);
      if (!p) return res.status(404).json({ message: "Product not found" });
      if (p.countInStock < i.qty)
        return res.status(400).json({ message: `${p.name} is out of stock` });
      orderItems.push({ product: p._id, name: p.name, price: p.price, image: p.image, qty: i.qty });
      total += p.price * i.qty;
      p.countInStock -= i.qty;
      products.push(p);
    }
    await Promise.all(products.map((p) => p.save()));

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      total: Number(total.toFixed(2)),
    });
    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const myOrders = async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
};

export const allOrders = async (req, res) => {
  res.json(await Order.find().populate("user", "name email").sort({ createdAt: -1 }));
};

export const updateStatus = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
