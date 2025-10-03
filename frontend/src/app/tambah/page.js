"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function TambahBeritaPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "",
    date: "",
    image: null,
    published: "draft",
  });
  const [preview, setPreview] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/categories")
      .then((res) => res.json())
      .then((data) => {
        const jurusanSlugs = ["rpl", "atph", "tkr", "tkj", "apt", "dkv", "tsm"];
        const jurusanCategories = (data.categories || []).filter((cat) =>
          jurusanSlugs.includes(cat.slug)
        );
        setCategories(jurusanCategories);
      })
      .catch(() => setCategories([]));
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Tambah Berita</h1>
      <a
        href="/dashboard"
        className="mb-4 text-sm text-gray-700 underline inline-block"
      >
        &larr; Kembali
      </a>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setSubmitLoading(true);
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

            const res = await fetch("http://localhost:5000/api/articles", {
              method: "POST",
              headers: {
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
              body: formData,
            });
            if (!res.ok) throw new Error("Gagal menyimpan berita");
            router.push("/dashboard");
          } catch (err) {
            setError(err.message || String(err));
          } finally {
            setSubmitLoading(false);
          }
        }}
      >
        <div className="mb-3">
          <label className="block mb-1 font-medium">Judul</label>
          <input
            type="text"
            className="w-full border rounded px-3 py-2"
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
        </div>
        <div className="mb-3">
          <label className="block mb-1 font-medium">Isi</label>
          <textarea
            className="w-full border rounded px-3 py-2"
            required
            rows={6}
            value={form.content}
            onChange={(e) =>
              setForm((f) => ({ ...f, content: e.target.value }))
            }
          />
        </div>
        <div className="mb-3">
          <label className="block mb-1 font-medium">Tanggal</label>
          <input
            type="date"
            className="w-full border rounded px-3 py-2"
            required
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          />
        </div>
        <div className="mb-3">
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
        <div className="mb-3">
          <label className="block mb-1 font-medium">Jurusan SMK</label>
          <select
            className="w-full border rounded px-3 py-2"
            value={form.category}
            onChange={(e) =>
              setForm((f) => ({ ...f, category: e.target.value }))
            }
          >
            <option value="">Semua Jurusan</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
        <div className="mb-3">
          <label className="block mb-1 font-medium">Gambar</label>
          <input
            type="file"
            accept="image/*"
            className="w-full border rounded px-3 py-2"
            onChange={(e) => {
              const file = e.target.files[0];
              setForm((f) => ({ ...f, image: file }));
              if (file) {
                const reader = new FileReader();
                reader.onloadend = () => setPreview(reader.result);
                reader.readAsDataURL(file);
              } else {
                setPreview(null);
              }
            }}
          />
          {preview && (
            <div className="mt-2 rounded border w-full max-h-48 overflow-hidden">
              <Image
                src={preview}
                alt="Preview"
                width={800}
                height={450}
                style={{ width: "100%", height: "auto", objectFit: "cover" }}
              />
            </div>
          )}
        </div>
        <button
          type="submit"
          className="bg-blue-700 text-white px-4 py-2 rounded hover:bg-blue-800 transition w-full"
          disabled={submitLoading}
        >
          {submitLoading ? "Menyimpan..." : "Simpan"}
        </button>
        {error && <div className="text-red-500 text-sm mt-2">{error}</div>}
      </form>
    </div>
  );
}
