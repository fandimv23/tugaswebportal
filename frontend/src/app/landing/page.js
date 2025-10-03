"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function LandingPage() {
  const [berita, setBerita] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);

  const getImageUrl = (img) => {
    if (!img) return null;
    if (typeof img !== "string") return null;
    if (img.startsWith("http") || img.startsWith("/")) return img;
    return `http://localhost:5000/uploads/${img}`;
  };

  useEffect(() => {
    setLoading(true);
    fetch("http://localhost:5000/api/berita?all=true")
      .then((res) => res.json())
      .then((data) => setBerita((data.berita || []).slice(0, 3)))
      .catch(() => setBerita([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetch("http://localhost:5000/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data.categories || []))
      .catch(() => setCategories([]));
  }, []);

  const getCategoryName = (article) => {
    // try common fields in article
    const id =
      article?.categoryId || article?.category || article?.Category?.id;
    if (!id) return "Semua Jurusan";
    return categories.find((c) => c.id === id)?.name || "Semua Jurusan";
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="w-full">
        <div className="relative w-full h-72 md:h-96 lg:h-[420px] bg-gray-100">
          <Link href="/photo" className="block w-full h-full relative">
            <Image
              src="/background.png"
              alt="hero background"
              fill
              style={{ objectFit: "cover" }}
              className="opacity-100"
            />
          </Link>
          {/* landing page uses global header Login button; removed absolute login here */}
        </div>
      </section>

      {/* Welcome text directly under the hero image */}
      <section className="w-full bg-white py-12 sm:py-16">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-primary mb-3 leading-tight">
            SELAMAT DATANG DI SMKN8JEMBER
          </h1>
          <p className="text-gray-600 text-base sm:text-lg max-w-3xl mx-auto">
            SMKN 8 JEMBER adalah sekolah menengah kejuruan yang berkomitmen
            untuk menghasilkan lulusan yang kompeten, berakhlak mulia, dan siap
            menghadapi tantangan dunia kerja. Dengan tenaga pendidik yang
            profesional dan fasilitas yang modern, kami siap membekali siswa
            dengan keterampilan yang dibutuhkan di era digital ini.
          </p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto py-12 px-6">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-primary mb-3">
            Berita Terbaru
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            INFORMASI TERKINI TENTANG KEGIATAN DAN PRESTASI SISWA SMKN 8 JEMBER
          </p>
        </div>

        {loading ? (
          <div className="text-gray-500">Loading berita...</div>
        ) : berita.length === 0 ? (
          <div className="text-gray-500">Belum ada berita.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {berita.map((b) => (
              <article
                key={b.id}
                className="bg-white rounded-2xl shadow-md overflow-hidden flex flex-col"
              >
                <div className="relative w-full h-40 md:h-44 lg:h-48">
                  <Image
                    src={getImageUrl(b.image) || "/file.svg"}
                    alt={b.title || "berita"}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    style={{ objectFit: "cover" }}
                  />
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <span className="inline-block mb-3 px-3 py-1 rounded-full badge-primary text-xs font-semibold self-start">
                    {getCategoryName(b)}
                  </span>

                  <h3 className="text-lg font-semibold text-primary mb-2 line-clamp-2">
                    {b.title}
                  </h3>

                  <p className="text-gray-700 text-sm line-clamp-3 mb-4">
                    {b.content}
                  </p>

                  <div className="mt-auto flex items-center justify-between text-xs text-gray-500">
                    <div>
                      {b.author?.name ||
                        b.Author?.name ||
                        b.authorName ||
                        "Penulis Tidak Diketahui"}
                    </div>
                    <div>
                      {b.publishedAt
                        ? new Date(b.publishedAt).toLocaleDateString("id-ID", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })
                        : "-"}
                    </div>
                  </div>

                  <div className="mt-4">
                    <Link
                      href={`/berita/${b.id}`}
                      className="text-primary font-medium underline text-sm"
                    >
                      Baca Selengkapnya
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <Link href="/home" className="text-primary font-semibold underline">
            Lihat semua berita
          </Link>
        </div>
      </main>
      {/* Footer matching requested style */}
      <footer className="w-full bg-white border-t border-gray-200 mt-6">
        <div className="max-w-6xl mx-auto py-8 px-6 text-center">
          <div className="flex items-center justify-center mb-3">
            <Image
              src="/Logo-SMK-Vektor-316x300.png"
              alt="SMKN 8 Jember"
              width={48}
              height={48}
            />
          </div>
          <div className="text-gray-700 font-semibold mb-2">SMKN 8 JEMBER</div>
          <div className="text-gray-500 mb-2">
            Membentuk Generasi Unggul untuk Masa Depan yang Lebih Baik
          </div>
          <div className="text-gray-400 text-sm">
            © 2024 SMKN 8 JEMBER.
          </div>
        </div>
      </footer>
    </div>
  );
}
