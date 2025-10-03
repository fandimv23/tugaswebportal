"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function ArticleEditForm({ article, categories }) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: article.title || "",
    content: article.content || "",
    category: article.categoryId || "",
    date: article.publishedAt ? article.publishedAt.slice(0, 10) : "",
    image: null,
    published: article.published ? "publish" : "draft",
  });
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("content", form.content);
      formData.append(
        "published",
        form.published === "publish" ? "true" : "false"
      );
      if (form.category) formData.append("categoryId", form.category);
      if (form.date) formData.append("publishedAt", form.date);
      if (form.image) formData.append("image", form.image);

      const res = await fetch(
        `http://localhost:5000/api/articles/${article.id}`,
        {
          method: "PUT",
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: formData,
        }
      );
      if (!res.ok) throw new Error("Gagal menyimpan berita");
      router.push("/dashboard");
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block mb-1 font-medium">Judul</label>
        <input
          className="w-full border rounded px-3 py-2"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          required
        />
      </div>
      <div>
        <label className="block mb-1 font-medium">Isi</label>
        <textarea
          rows={6}
          className="w-full border rounded px-3 py-2"
          value={form.content}
          onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
          required
        />
      </div>
      <div>
        <label className="block mb-1 font-medium">Tanggal</label>
        <input
          type="date"
          className="w-full border rounded px-3 py-2"
          value={form.date}
          onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          required
        />
      </div>
      <div>
        <label className="block mb-1 font-medium">Status</label>
        <select
          className="w-full border rounded px-3 py-2"
          value={form.published}
          onChange={(e) =>
            setForm((f) => ({ ...f, published: e.target.value }))
          }
          required
        >
          <option value="draft">Draft</option>
          <option value="publish">Publish</option>
        </select>
      </div>
      <div>
        <label className="block mb-1 font-medium">Jurusan SMK</label>
        <select
          className="w-full border rounded px-3 py-2"
          value={form.category}
          onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
        >
          <option value="">Semua Jurusan</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block mb-1 font-medium">Gambar</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files[0];
            setForm((f) => ({ ...f, image: file }));
            if (file) {
              const reader = new FileReader();
              reader.onloadend = () => setPreview(reader.result);
              reader.readAsDataURL(file);
            } else setPreview(null);
          }}
        />

        <div className="mt-2">
          <div className="text-sm text-gray-600 mb-1">Gambar saat ini:</div>
          {/* Show either the new preview or the existing article image */}
          {preview ? (
            <div className="rounded border w-full max-h-48 overflow-hidden">
              <Image
                src={preview}
                alt="Preview"
                width={800}
                height={450}
                style={{ width: "100%", height: "auto", objectFit: "cover" }}
              />
            </div>
          ) : article.image ? (
            <div className="rounded border w-full max-h-48 overflow-hidden">
              <Image
                src={
                  article.image.startsWith("http")
                    ? article.image
                    : `http://localhost:5000/uploads/${article.image}`
                }
                alt="Current image"
                width={800}
                height={450}
                style={{ width: "100%", height: "auto", objectFit: "cover" }}
              />
              <div className="text-xs text-gray-500 mt-1">
                {typeof article.image === "string"
                  ? article.image.split("/").pop()
                  : "Gambar tersedia"}
              </div>
            </div>
          ) : (
            <div className="text-xs text-gray-500">Belum ada gambar.</div>
          )}
        </div>
      </div>
      <div>
        <button
          type="submit"
          className="bg-blue-700 text-white px-4 py-2 rounded"
          disabled={loading}
        >
          {loading ? "Menyimpan..." : "Simpan"}
        </button>
        {error && <div className="text-red-500 mt-2">{error}</div>}
      </div>
    </form>
  );
}
