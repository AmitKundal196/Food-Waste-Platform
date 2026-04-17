const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ================== MONGODB ==================

mongoose.connect("mongodb://127.0.0.1:27017/foodshare")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// ================== MULTER ==================

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname))
});

const upload = multer({ storage });
app.use("/uploads", express.static("uploads"));

// ================== USER ==================

const User = mongoose.model("User", new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String
}));

// Signup
app.post("/signup", async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.json({ message: "User Registered ✅" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
app.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user)
      return res.status(401).json({ message: "User not found ❌" });

    if (user.password !== req.body.password)
      return res.status(401).json({ message: "Wrong password ❌" });

    res.json({ message: "Login Successful ✅", user });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================== FOOD ==================

const Food = mongoose.model("Food", new mongoose.Schema({
  title: String,
  quantity: String,
  location: String,
  contact: String,
  userId: String,
  image: String,
  status: {
    type: String,
    default: "Available"
  },
  requestedBy: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
}));

// ================== NOTIFICATION ==================

const Notification = mongoose.model("Notification", new mongoose.Schema({
  userId: String,
  message: String,
  foodId: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
}));

// ================== FOOD ROUTES ==================

// Add Food
app.post("/add-food", upload.single("image"), async (req, res) => {
  try {
    const food = new Food({
      ...req.body,
      image: req.file ? req.file.filename : ""
    });

    await food.save();
    res.json({ message: "Food Added Successfully 🍱" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get All Food
app.get("/foods", async (req, res) => {
  const foods = await Food.find().sort({ createdAt: -1 });
  res.json(foods);
});

// Delete Food
app.delete("/delete-food/:id", async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food)
      return res.status(404).json({ message: "Food not found" });

    if (food.userId !== req.body.userId)
      return res.status(403).json({ message: "Unauthorized ❌" });

    await Food.findByIdAndDelete(req.params.id);

    res.json({ message: "Food Deleted 🗑️" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================== REQUEST ==================

app.post("/request-food/:id", async (req, res) => {
  try {
    const { userId } = req.body;
    const food = await Food.findById(req.params.id);

    if (!food)
      return res.status(404).json({ message: "Food not found" });

    if (food.userId === userId)
      return res.json({ message: "You cannot request your own food ❌" });

    if (food.status !== "Available")
      return res.json({ message: "Already requested ❌" });

    food.status = "Requested";
    food.requestedBy = userId;
    await food.save();

    await Notification.create({
      userId: food.userId,
      message: "New food request 🍽️",
      foodId: food._id
    });

    res.json({ message: "Request sent 🚀" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================== ACCEPT ==================

app.post("/accept-food/:id", async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food)
      return res.status(404).json({ message: "Food not found" });

    if (food.userId !== req.body.userId)
      return res.json({ message: "Unauthorized ❌" });

    food.status = "Accepted";
    await food.save();

    await Notification.create({
      userId: food.requestedBy,
      message: "Your request accepted ✅",
      foodId: food._id
    });

    res.json({ message: "Accepted ✅" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================== REJECT ==================

app.post("/reject-food/:id", async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (food.userId !== req.body.userId)
      return res.json({ message: "Unauthorized ❌" });

    food.status = "Available";
    food.requestedBy = null;

    await food.save();
    res.json({ message: "Rejected ❌" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================== COMPLETE ==================

app.post("/complete-food/:id", async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (food.userId !== req.body.userId)
      return res.json({ message: "Unauthorized ❌" });

    food.status = "Completed";
    await food.save();

    res.json({ message: "Delivered 🎉" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================== MY REQUESTS ==================

app.get("/my-requests/:userId", async (req, res) => {
  const foods = await Food.find({
    requestedBy: req.params.userId
  }).sort({ createdAt: -1 });

  res.json(foods);
});

// ================== NOTIFICATIONS ==================

app.get("/notifications/:userId", async (req, res) => {
  const data = await Notification.find({
    userId: req.params.userId
  }).sort({ createdAt: -1 });

  res.json(data);
});

// ================== SERVER ==================

app.listen(5000, () => {
  console.log("Server running on port 5000 🚀");
});
app.put("/accept-food/:id", async (req, res) => {
  try {
    const food = await Food.findByIdAndUpdate(
      req.params.id,
      { status: "Accepted" },
      { new: true }
    );

    res.json({ message: "Food request accepted ✅", food });

  } catch (err) {
    res.status(500).json({ message: "Error accepting food ❌" });
  }
});
