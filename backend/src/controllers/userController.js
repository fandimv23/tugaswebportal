const { User } = require("../models");
const bcrypt = require("bcrypt");

// GET /users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ["id", "name", "email", "role", "avatar", "createdAt"],
    });
    res.status(200).json({ users });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /users/:id
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: ["id", "name", "email", "role", "avatar", "createdAt"],
    });
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server Error", error: error.message });
  }
};

// POST /users
exports.createUser = async (req, res) => {
  try {
    const { email, name, role, password } = req.body;
    if (!email || !name || !role || !password) {
      return res.status(400).json({ error: "Semua field wajib diisi" });
    }
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: "Email sudah terdaftar" });
    }
    // map frontend 'reporter' to backend enum 'user' if needed
    const finalRole = role === "reporter" ? "user" : role;
    const user = await User.create({ email, name, role: finalRole, password });
    // don't return password to client
    const { id, avatar, createdAt } = user;
    res
      .status(201)
      .json({ user: { id, email, name, role: finalRole, avatar, createdAt } });
  } catch (err) {
    res.status(500).json({ error: "Gagal tambah user" });
  }
};

// PUT /users/:id
exports.updateUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const user = await User.findByPk(req.params.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    // map frontend 'reporter' to backend enum 'user' if needed
    const finalRole = role === "reporter" ? "user" : role;
    let updateData = { name, email, role: finalRole };
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }
    await user.update(updateData);
    // omit password in response
    const { id, avatar, createdAt } = user;
    res
      .status(200)
      .json({
        success: true,
        data: {
          id,
          email: user.email,
          name: user.name,
          role: user.role,
          avatar,
          createdAt,
        },
      });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server Error", error: error.message });
  }
};

// DELETE /users/:id
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    await user.destroy();
    res.status(200).json({ success: true, message: "User deleted" });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server Error", error: error.message });
  }
};
