const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken"); // Tambahkan ini
const crypto = require("crypto");
const { User } = require("../models");
const router = express.Router();

// Simple in-memory reset token store (development only)
// token -> { userId, expires }
const resetTokens = new Map();

router.post("/login", async (req, res) => {
  const { username, email, password } = req.body;
  // Cari user berdasarkan username ATAU email
  const where = username ? { name: username } : { email };
  const user = await User.findOne({ where });
  if (!user)
    return res
      .status(401)
      .json({ success: false, message: "Username/email tidak ditemukan" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid)
    return res.status(401).json({ success: false, message: "Password salah" });

  // Buat token JWT (sertakan peran/role agar frontend bisa mengambil keputusan)
  const token = jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    process.env.JWT_SECRET || "secretkey",
    { expiresIn: "1d" }
  );

  // Map backend 'user' role to frontend-friendly 'reporter' label
  const displayRole = user.role === "user" ? "reporter" : user.role;

  return res.json({
    success: true,
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: displayRole,
    },
  });
});

router.get("/berita", async (req, res) => {
  const berita = await getBerita(); // Ambil berita dari sumber yang sesuai
  return res.json({ success: true, data: berita });
});

// POST /api/auth/request-reset
// body: { email }
router.post("/request-reset", async (req, res) => {
  const { email } = req.body;
  if (!email)
    return res.status(400).json({ success: false, message: "Email required" });
  const user = await User.findOne({ where: { email } });
  if (!user)
    return res.status(200).json({
      success: true,
      message: "If the email exists we'll send instructions",
    });

  const token = crypto.randomBytes(20).toString("hex");
  const expires = Date.now() + 1000 * 60 * 60; // 1 hour
  resetTokens.set(token, { userId: user.id, expires });

  // In production you'd send an email with a link containing the token.
  // For dev, return the token in response so frontend can simulate the flow.
  return res.json({ success: true, token, message: "Reset token (dev)" });
});

// POST /api/auth/reset
// body: { token, password }
router.post("/reset", async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password)
    return res
      .status(400)
      .json({ success: false, message: "Token and password are required" });
  const info = resetTokens.get(token);
  if (!info || info.expires < Date.now())
    return res
      .status(400)
      .json({ success: false, message: "Invalid or expired token" });

  const user = await User.findByPk(info.userId);
  if (!user)
    return res.status(404).json({ success: false, message: "User not found" });

  user.password = password; // User model hooks will hash
  await user.save();
  resetTokens.delete(token);
  return res.json({ success: true, message: "Password updated" });
});

module.exports = router;
