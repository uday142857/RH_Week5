const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const validator = require("validator");
const { MongoClient, ObjectId } = require("mongodb");
const Mongodb_url = "mongodb://localhost:27017";
const mongoclient = new MongoClient(Mongodb_url);
const app = express();
const mongoose = require("mongoose");

const JWT_SECRET = "mytodosecretkey1729";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});

const User = mongoose.model("user", userSchema);

mongoose
  .connect("mongodb://127.0.0.1:27017/todo_data")
  .then(() => {
    console.log("connected with mongoose");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

app.use(cors());
app.use(express.json());

app.post("/data", async (req, res) => {
  const { list } = req.body;
  if (!list || list.trim() === "") {
    return;
  }
  await mongoclient.connect();
  const db = mongoclient.db("todo_data");
  const collection = db.collection("todo");
  const pdata = await collection.insertOne({ list });

  res.json({
    status: true,
    data: pdata,
  });
  console.log("dataa", pdata);
}); //http://localhost:1003/data

app.get("/getdata", async (req, res) => {
  await mongoclient.connect();
  const db = mongoclient.db("todo_data");
  const collection = db.collection("todo");
  // console.log("connected db")
  const data = await collection.find().toArray();
  // console.log(data);

  res.json({
    status: true,
    data: data,
  });
});

app.put("/update/:id", async (req, res) => {
  const id = req.params.id;
  const { list } = req.body;
  if (!list || list.trim() === "") {
    return;
  }

  await mongoclient.connect();
  const db = mongoclient.db("todo_data");
  const collection = db.collection("todo");
  const result = await collection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { list: list } }
  );

  res.json({ status: true, message: "Todo updated successfully" });
});

app.delete("/remove/:id", async (req, res) => {
  const id = req.params.id;
  await mongoclient.connect();
  const db = mongoclient.db("todo_data");
  const collection = db.collection("todo");
  const result = await collection.deleteOne({ _id: new ObjectId(id) });

  res.json({ status: true, message: "Deleted " });
});

app.post("/userdata", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return;
  }

  try {
    const existUser = await User.findOne({ email });
    if (existUser) {
      return res.json({ success: false, message: "User already exist" });
    }
    //check valid email && strong password
    if (!validator.isEmail(email)) {
      return res.json({ success: false, message: "Enter valid email" });
    }
    if (password.length < 7) {
      return res.json({
        success: false,
        message: "Please enter strong password",
      });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name,
      email: email,
      password: hashedPassword,
    });
    res.json({ success: true, message: "data sended" });
  } catch (error) {
    res.json({ success: false, message: error });
  }
});
//http://localhost:1003/userdata

app.post("/login", async (req, res) => {
 const { email, password } = req.body;
 try {
   const user = await User.findOne({ email });
   if (!user) {
     return res.json({ success: false, message: "User Not Found" });
   }
   const isCompare = await bcrypt.compare(password, user.password);
   if (!isCompare) {
     return res.json({ success: false, message: "Inavalid Password" });
   }
   const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1h" });
  //  const token = createToken(user._id);
   res.json({ success: true, token,message:"user found" });
 } catch (error) {
   console.log(error);
   res.json({ success: false, message: "Error" });
 }
});

//http://localhost:1003/login
app.listen(1003, () => {
  console.log("Started..");
});
