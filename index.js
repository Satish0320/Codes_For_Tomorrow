const { User } = require("./db/db");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const express = require("express");
const bcrypt = require("bcrypt");

require("dotenv").config();

const app = express();
app.use(express.json());

const JWTSECRET = process.env.JWTSECRET;
const URL = process.env.DATABASE_URL;

app.post("/register", async (req, res) => {
  const { name, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 5);
  const NewUser = await User.create({
    name,
    password: hashedPassword,
  });
  res.json({
    message: "User Created",
    User: NewUser,
  });
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    res.json({ message: "email is invalid" });
  }

  const decodePass = await bcrypt.compare(password, user.password);

  if (!decodePass) {
    res.json({ message: "invalid" });
  }

  const accessToken = jwt.sign({ id: user._id }, JWTSECRET, {
    expiresIn: "60s",
  });
  const refreshToken = jwt.sign({ id: user._id }, JWTSECRET, {
    expiresIn: "7d",
  });

const updatedUser = await User.findByIdAndUpdate(
    {_id: user._id},
    {$set: {refreshToken}},
    {new: true}
)

  res.json({
    User: updatedUser,
    Acess_token: accessToken,
    // Refresh_token: refreshToken,
  });
});

app.post("/refresh-token", async (req, res) => {
  const authorization = req.headers.authorization;

  if (!authorization) {
    res.json({ message: "token is missing" });
  }

  const authDecode = jwt.verify(authorization, JWTSECRET);

  if (!authDecode) {
    res.json({ message: "invalid" });
  }

  const user = await User.findById(authDecode.id);
  if (!user) {
    res.json({ message: "user not found" });
  }

  const accessToken = jwt.sign({ id: user._id }, JWTSECRET, {
    expiresIn: "60s",
  });
  const newrefreshToken = jwt.sign({ id: user._id }, JWTSECRET, {
    expiresIn: "7d",
  });

const updatedUser = await User.findByIdAndUpdate(
    {_id: user._id},
    {refreshToken: newrefreshToken}
)

  res.json({
    accessToken,
    User: updatedUser
  })
});

mongoose.connect(URL);
app.listen(4000);
