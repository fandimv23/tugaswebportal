import Image from "next/image";
import ArticleEditForm from "@/components/ArticleEditForm";

async function fetchArticle(id) {
  const res = await fetch(`http://localhost:5000/api/berita/${id}`);
  const data = await res.json();
  // endpoint returns { success: true, berita: article }
  return data.berita || null;
}

async function fetchCategories() {
  const res = await fetch("http://localhost:5000/api/categories");
  const data = await res.json();
  return data.categories || [];
}

export default async function EditArticlePage({ params }) {
  const { id } = params;
  const article = await fetchArticle(id);
  const categories = await fetchCategories();

  if (!article) {
    return <div className="p-6">Berita tidak ditemukan.</div>;
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Edit Berita</h1>
      <a
        href="/dashboard"
        className="mb-4 text-sm text-gray-700 underline inline-block"
      >
        &larr; Kembali
      </a>
      <ArticleEditForm article={article} categories={categories} />
    </div>
  );
}
