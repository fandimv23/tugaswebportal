"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

export default function JurusanIndex() {
  const [categories, setCategories] = useState([]);
  const [berita, setBerita] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch("http://localhost:5000/api/categories").then((r) => r.json()),
      fetch("http://localhost:5000/api/berita?all=true").then((r) => r.json()),
    ])
      .then(([cats, bs]) => {
        setCategories(cats.categories || []);
        setBerita(bs.berita || []);
      })
      .catch(() => {
        setCategories([]);
        setBerita([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const getImageUrl = (img) => {
    if (!img) return "/file.svg";
    if (typeof img !== "string") return "/file.svg";
    if (img.startsWith("http") || img.startsWith("/")) return img;
    return `http://localhost:5000/uploads/${img}`;
  };

  // Group articles by category so we can display ALL berita per jurusan.
  // Articles may store the FK in different shapes (categoryId, category, or Category.id)
  // and sometimes types differ (string vs number). Normalize to string for comparison.
  const grouped = categories.map((cat) => {
    const catIdStr = String(cat.id);
    const articles = berita.filter((b) => {
      const bCat = b?.categoryId ?? b?.category ?? b?.Category?.id ?? null;
      if (bCat === null || typeof bCat === "undefined") return false;
      return String(bCat) === catIdStr;
    });
    return { category: cat, articles };
  });

  // Articles without a category should be shown under a special "Semua Jurusan" group.
  const uncategorized = berita.filter((b) => {
    const bCat = b?.categoryId ?? b?.category ?? b?.Category?.id ?? null;
    return bCat === null || typeof bCat === "undefined";
  });

  // Prepend the synthetic 'Semua Jurusan' group so it's displayed first
  const groupedWithAll = [
    { category: { id: "all", name: "Semua Jurusan" }, articles: uncategorized },
    ...grouped,
  ];

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold text-primary mb-8">Semua Jurusan</h1>

        {loading ? (
          <div className="text-gray-500">Loading...</div>
        ) : groupedWithAll.length === 0 ? (
          <div className="text-gray-500">Tidak ada jurusan.</div>
        ) : (
          <div className="flex flex-col gap-8">
            {groupedWithAll.map(({ category, articles }) => (
              <section
                key={category.id}
                className="bg-white rounded-lg p-4 border border-gray-100 shadow-sm"
              >
                <div className="mb-4">
                  <div className="text-xs text-pink-600 font-semibold uppercase">
                    {category.name}
                  </div>
                </div>

                {articles.length === 0 ? (
                  <div className="text-gray-700 mb-3">
                    Belum ada berita untuk jurusan ini.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {articles.map((sample) => (
                      <article
                        key={sample.id}
                        className="bg-white rounded-lg shadow overflow-hidden"
                      >
                        <div className="relative w-full h-56 md:h-64 lg:h-72">
                          <Image
                            src={getImageUrl(sample?.image)}
                            alt={sample?.title || category.name}
                            fill
                            style={{ objectFit: "cover" }}
                          />
                        </div>
                        <div className="p-4">
                          <div className="text-xs text-gray-500 mb-2">
                            {sample.publishedAt
                              ? new Date(sample.publishedAt).toLocaleDateString(
                                  "id-ID",
                                  {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  }
                                )
                              : "-"}
                          </div>
                          <h4 className="font-semibold text-primary mb-2 line-clamp-2">
                            {sample.title}
                          </h4>
                          <p className="text-gray-700 text-sm line-clamp-3 mb-4">
                            {sample.content || sample.summary}
                          </p>
                          <Link
                            href={`/berita/${sample.id}`}
                            className="inline-block btn-primary px-4 py-2 rounded-lg"
                          >
                            Baca Selengkapnya
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                <div className="border-t border-gray-200 mt-4" />
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
