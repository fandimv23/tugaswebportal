"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

const getImageUrl = (img) => {
  if (!img) return null;
  if (typeof img !== "string") return null;
  if (img.startsWith("http") || img.startsWith("/")) return img;
  return `http://localhost:5000/uploads/${img}`;
};

export default function DetailBerita() {
  const { id } = useParams();
  const [berita, setBerita] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    // First increment views, then fetch the article
    (async () => {
      let postViews = null;
      try {
        const pv = await fetch(`http://localhost:5000/api/berita/${id}/views`, {
          method: "POST",
        });
        const pvJson = await pv.json().catch(() => null);
        if (pvJson && pvJson.views !== undefined) postViews = pvJson.views;
      } catch (e) {
        // ignore view increment failures
      }

      try {
        const res = await fetch(`http://localhost:5000/api/berita/${id}`);
        const data = await res.json();
        if (!data.berita) {
          setError("Berita tidak ditemukan.");
        } else {
          const article = data.berita;
          if (postViews !== null) {
            article.viewCount = postViews;
          }
          setBerita(article);
        }
      } catch (err) {
        setError("Gagal mengambil data berita.");
      }
    })();
  }, [id]);

  if (error)
    return <div className="text-center mt-10 text-red-500">{error}</div>;
  if (!berita) return <div>Loading...</div>;

  return (
    <div>
      <div className="max-w-6xl mx-auto mt-6 bg-white rounded-xl shadow p-8">
        {/* Responsive two-column: image on left (corner) and text on right */}
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <div className="w-full md:w-1/3 lg:w-1/4 relative rounded overflow-hidden bg-gray-50 flex-shrink-0 min-h-[200px]">
            <Image
              src={getImageUrl(berita.image) || "/file.svg"}
              alt={berita.title}
              fill
              sizes="(max-width: 768px) 100vw, 25vw"
              style={{ objectFit: "cover" }}
              className="rounded-md"
            />
          </div>

          <div className="flex-1">
            {/* jurusan badge (link to jurusan page or jurusan/id if id exists) */}
            {(() => {
              const jurusanLabel =
                berita?.category?.name ||
                berita?.Category?.name ||
                berita?.categoryName ||
                berita?.jurusan ||
                "Semua Jurusan";
              const jurusanId =
                berita?.category?.id ||
                berita?.Category?.id ||
                berita?.categoryId ||
                null;
              return (
                <div className="mb-2">
                  <Link
                    href={jurusanId ? `/jurusan/${jurusanId}` : "/jurusan"}
                    className="inline-block badge-primary text-sm"
                  >
                    {jurusanLabel}
                  </Link>
                </div>
              );
            })()}

            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold text-primary mb-0">
                {berita.title}
              </h1>
            </div>
            <div className="text-gray-500 mt-2 mb-4">
              {berita.publishedAt
                ? new Date(berita.publishedAt).toLocaleDateString("id-ID", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : "-"}
              {" \u2022 "}
              <span className="text-gray-700 font-medium">
                {berita.author?.name ||
                  berita.Author?.name ||
                  berita.authorName ||
                  "Penulis Tidak Diketahui"}
              </span>
              {/* view count removed from detail page as requested */}
            </div>

            <div className="text-gray-800 leading-relaxed whitespace-pre-line">
              {berita.content}
            </div>
          </div>
        </div>
      </div>
      {/* inline back link placed below the article card */}
      <div className="max-w-4xl mx-auto mt-4 px-6">
        <Link href="/jurusan" className="text-primary font-medium">
          Kembali
        </Link>
      </div>
    </div>
  );
}
