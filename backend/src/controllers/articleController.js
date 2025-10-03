const { Article, User, Category } = require("../models");
const slugify = require("../utils/slugify");

// Get all articles
exports.getAllArticles = async (req, res) => {
  try {
    const showAll = req.query.all === "true";
    const where = showAll ? {} : { published: true };
    const articles = await Article.findAll({
      where,
      order: [["publishedAt", "DESC"]],
      include: [
        { model: User, as: "author", attributes: ["id", "name"] },
        { model: Category, as: "category", attributes: ["id", "name"] },
      ],
    });
    res.json({ berita: articles });
  } catch (err) {
    res.status(500).json({ error: "Gagal mengambil data berita" });
  }
};

// Get single article
exports.getArticleBySlug = async (req, res) => {
  try {
    const article = await Article.findOne({
      where: { slug: req.params.slug },
      include: [
        { model: User, as: "author", attributes: ["id", "name"] },
        { model: Category, as: "category", attributes: ["id", "name"] },
      ],
    });

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Article not found",
      });
    }

    // view count is incremented via dedicated POST /berita/:id/views

    res.status(200).json({
      success: true,
      data: article,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// Get single article by ID
exports.getArticleById = async (req, res) => {
  try {
    const article = await Article.findByPk(req.params.id, {
      include: [
        { model: User, as: "author", attributes: ["id", "name"] },
        { model: Category, as: "category", attributes: ["id", "name"] },
      ],
    });

    if (!article) {
      return res
        .status(404)
        .json({ success: false, message: "Article not found" });
    }

    // view count is incremented via dedicated POST /berita/:id/views

    res.status(200).json({ success: true, berita: article });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Increment views for an article (POST /api/berita/:id/views)
exports.incrementViews = async (req, res) => {
  try {
    const article = await Article.findByPk(req.params.id);
    if (!article) {
      return res
        .status(404)
        .json({ success: false, message: "Article not found" });
    }
    article.viewCount = (article.viewCount || 0) + 1;
    await article.save();
    return res.status(200).json({ success: true, views: article.viewCount });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

// Create new article
exports.createArticle = async (req, res) => {
  try {
    const { title, content, categoryId, published, publishedAt } = req.body;
    const image = req.file ? req.file.filename : null;
    const publishedBool = published === "true" || published === true;
    const publishedDate =
      publishedBool && publishedAt
        ? new Date(publishedAt)
        : publishedBool
        ? new Date()
        : null;

    const article = await Article.create({
      title,
      slug: slugify(title),
      content,
      image,
      categoryId: categoryId || null,
      authorId: req.user.id,
      published: publishedBool,
      publishedAt: publishedDate,
    });

    res.status(201).json({ success: true, berita: article });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Update article
exports.updateArticle = async (req, res) => {
  try {
    const article = await Article.findByPk(req.params.id);
    if (!article)
      return res
        .status(404)
        .json({ success: false, message: "Berita tidak ditemukan" });

    const { title, content, categoryId, published, publishedAt } = req.body;
    if (title) article.title = title;
    if (content) article.content = content;
    if (categoryId) article.categoryId = categoryId;
    if (published !== undefined)
      article.published = published === "true" || published === true;
    if (publishedAt) article.publishedAt = new Date(publishedAt);

    // Jika ada file gambar baru
    if (req.file) article.image = req.file.filename;

    await article.save();
    res.json({ success: true, berita: article });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete article
exports.deleteArticle = async (req, res) => {
  try {
    const article = await Article.findByPk(req.params.id);
    if (!article)
      return res
        .status(404)
        .json({ success: false, message: "Berita tidak ditemukan" });
    await article.destroy();
    res.json({ success: true, message: "Berita berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// GET /api/categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      attributes: ["id", "name", "slug"],
    });
    res.json({ success: true, categories });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
