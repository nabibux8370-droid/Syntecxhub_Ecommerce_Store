import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "./models/User.js";
import Product from "./models/Product.js";

dotenv.config();

const products = [
  { name: "Wireless Headphones", description: "Bluetooth over-ear headphones with noise isolation and 30 hour battery.", price: 59.99, category: "Electronics", brand: "SoundMax", image: "/images/headphones.svg", countInStock: 25 },
  { name: "Smart Watch", description: "Fitness tracker with heart rate monitor and sleep tracking.", price: 89.5, category: "Electronics", brand: "FitPro", image: "/images/watch.svg", countInStock: 15 },
  { name: "Running Shoes", description: "Lightweight breathable running shoes for daily training.", price: 74.0, category: "Fashion", brand: "StrideX", image: "/images/shoes.svg", countInStock: 40 },
  { name: "Leather Backpack", description: "Durable backpack with laptop compartment and water resistant finish.", price: 49.99, category: "Fashion", brand: "UrbanPack", image: "/images/backpack.svg", countInStock: 30 },
  { name: "Ceramic Coffee Mug Set", description: "Set of 4 ceramic mugs, dishwasher safe.", price: 24.99, category: "Home", brand: "HomeNest", image: "/images/mugs.svg", countInStock: 60 },
  { name: "Desk Lamp", description: "LED desk lamp with adjustable brightness and USB charging port.", price: 29.99, category: "Home", brand: "BrightLite", image: "/images/lamp.svg", countInStock: 35 },
  { name: "Mechanical Keyboard", description: "RGB mechanical keyboard with tactile switches.", price: 69.99, category: "Electronics", brand: "KeyForge", image: "/images/keyboard.svg", countInStock: 20 },
  { name: "Yoga Mat", description: "Non-slip 6mm yoga mat with carrying strap.", price: 19.99, category: "Sports", brand: "FlexFit", image: "/images/yoga.svg", countInStock: 50 },
];

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Product.deleteMany();
    await Product.insertMany(products);
    console.log("Sample products added");

    const email = "admin@example.com";
    if (!(await User.findOne({ email }))) {
      await User.create({ name: "Admin", email, password: "admin123", isAdmin: true });
      console.log("Admin created -> admin@example.com / admin123");
    } else {
      console.log("Admin already exists");
    }

    process.exit(0);
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
};

run();
