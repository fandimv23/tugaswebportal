const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const helmet = require("helmet");
const path = require("path");
require("dotenv").config();

// Database
const sequelize = require("./src/config/database");

const articleRoutes = require("./src/routes/articleRoutes");
const authRoutes = require("./src/routes/authRoutes");
const userRoutes = require("./src/routes/userRoutes");

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: "http://localhost:3000",
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true,
  })
);
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static folder for uploads
app.use("/uploads", express.static(path.join(__dirname, "src/uploads")));

// Routes
app.use("/api", articleRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
// Use other routes as needed

// Endpoint khusus untuk frontend: /api/berita
const { Article } = require("./src/models");
app.get("/api/berita", async (req, res) => {
  try {
    // Jika ada query ?all=true, tampilkan semua (dashboard), jika tidak hanya published (public)
    const showAll = req.query.all === "true";
    const where = showAll ? {} : { published: true };
    const articles = await Article.findAll({
      where,
      order: [["createdAt", "DESC"]],
    });
    // Format sesuai kebutuhan frontend
    const berita = articles.map((a) => ({
      id: a.id,
      title: a.title,
      summary: a.content ? a.content.slice(0, 120) : "",
      image: a.image,
      views: a.viewCount || 0,
      status: a.published ? "Published" : "Draft",
      date: a.publishedAt
        ? a.publishedAt.toISOString().slice(0, 10)
        : a.createdAt
        ? a.createdAt.toISOString().slice(0, 10)
        : "-",
    }));
    res.json({ berita });
  } catch (err) {
    res.status(500).json({ berita: [], error: err.message });
  }
});
// Root route
app.get("/", (req, res) => {
  res.send("Portal Berita API");
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Server Error",
    error:
      process.env.NODE_ENV === "development"
        ? err.message
        : "Internal server error",
  });
});

// Database sync and server start
sequelize
  .sync({ alter: process.env.NODE_ENV === "development" })
  .then(() => {
    console.log("Database connected");
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("Unable to connect to the database:", err);
  });
