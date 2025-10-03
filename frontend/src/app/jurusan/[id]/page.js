"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default function JurusanDetail() {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [articles, setArticles] = useState([]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch("http://localhost:5000/api/categories").then((r) => r.json()),
      fetch("http://localhost:5000/api/berita").then((r) => r.json()),
    ])
      .then(([catsRes, artRes]) => {
        const cats = catsRes.categories || [];
        const arts = artRes.berita || [];
        // find by id or slug
        const found =
          cats.find((c) => String(c.id) === String(id) || c.slug === id) ||
          null;
        setCategory(found);
        // filter articles for this category (if found)
        if (found) {
          setArticles(
            arts.filter((a) => String(a.categoryId) === String(found.id))
          );
        } else {
          setArticles([]);
        }
      })
      .catch(() => {
        setCategory(null);
        setArticles([]);
      })
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto py-8 px-4">
        {loading ? (
          <div className="text-gray-500">Loading...</div>
        ) : !category ? (
          <div className="text-gray-500">Jurusan tidak ditemukan.</div>
        ) : (
          <div>
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-2xl font-bold text-primary">
                {category.name}
              </h2>
              {/* description removed as requested */}
            </div>

            <h3 className="text-xl font-semibold mb-4">
              Berita untuk {category.name}
            </h3>
            {articles.length === 0 ? (
              <div className="text-gray-500">
                Belum ada berita untuk jurusan ini.
              </div>
            ) : (
              <div className="grid gap-6">
                {articles.map((a) => (
                  <article
                    key={a.id}
                    className="bg-white rounded-lg shadow p-4 flex gap-4"
                  >
                    <div className="w-36 h-24 relative overflow-hidden rounded">
                      <Image
                        src={
                          a.image
                            ? a.image.startsWith("http") ||
                              a.image.startsWith("/")
                              ? a.image
                              : `http://localhost:5000/uploads/${a.image}`
                            : "/file.svg"
                        }
                        alt={a.title}
                        fill
                        style={{ objectFit: "cover" }}
                        sizes="144px"
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">{a.title}</h4>
                      <p className="text-gray-700 line-clamp-2">{a.content}</p>
                      <Link
                        href={`/berita/${a.id}`}
                        className="text-pink-600 mt-2 inline-block"
                      >
                        Baca Selengkapnya →
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
