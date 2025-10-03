const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/auth");
const upload = require("../middlewares/upload");
const articleController = require("../controllers/articleController");

// Public routes

// List all articles (by slug for public, by id for dashboard)
router.get("/berita", articleController.getAllArticles);
router.get("/berita/:id", articleController.getArticleById);
// Increment views (public)
router.post("/berita/:id/views", articleController.incrementViews);
// router.get('/articles/:id', articleController.getArticleById); // NEW: get by ID
// router.get('/:slug', articleController.getArticleBySlug);

// Protected routes
router.post(
  "/articles",
  protect,
  upload.single("image"),
  articleController.createArticle
);
router.put(
  "/articles/:id",
  protect,
  upload.single("image"),
  articleController.updateArticle
);
router.delete("/articles/:id", protect, articleController.deleteArticle);
router.get("/categories", articleController.getCategories);
module.exports = router;
