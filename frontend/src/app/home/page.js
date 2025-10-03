"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  MagnifyingGlassIcon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";

export default function HomeBerita() {
  const pathname = usePathname();
  const isHomeActive = pathname === "/home" || pathname === "/";
  const [beritaList, setBeritaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filteredList, setFilteredList] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  const fetchBerita = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/berita?all=true");
      if (!res.ok) {
        setBeritaList([]);
      } else {
        const data = await res.json();
        setBeritaList(data.berita || []);
      }
    } catch (err) {
      setBeritaList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBerita();
  }, []);

  useEffect(() => {
    if (search.trim() === "") {
      setFilteredList(beritaList);
    } else {
      setFilteredList(
        beritaList.filter((berita) =>
          berita.title.toLowerCase().includes(search.toLowerCase())
        )
      );
    }
  }, [search, beritaList]);

  // Fetch kategori dari backend
  useEffect(() => {
    fetch("http://localhost:5000/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data.categories || []));
  }, []);

  // Filter berita sesuai kategori (backend stores FK as categoryId)
  const beritaFiltered = filteredList.filter(
    (berita) => !selectedCategory || berita.categoryId === selectedCategory
  );

  // Helper to build image URL: if the stored value is a full URL or an absolute path,
  // use it as-is. Otherwise assume it's a filename served from backend /uploads.
  const getImageUrl = (img) => {
    if (!img) return null;
    try {
      if (typeof img !== "string") return null;
      if (img.startsWith("http") || img.startsWith("/")) return img;
      return `http://localhost:5000/uploads/${img}`;
    } catch (e) {
      return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <main className="min-h-screen max-w-6xl w-full mx-auto py-8 px-4">
        <h2 className="text-2xl font-bold text-primary mb-6 px-4">
          Berita Terbaru
        </h2>
        {/* Hapus dropdown kategori di bawah judul ini */}
        {/* ...langsung lanjut ke bagian berita... */}
        {loading ? (
          <div className="text-center text-gray-400">Loading...</div>
        ) : beritaFiltered.length === 0 ? (
          <div className="text-center text-gray-400">
            Tidak ada berita tersedia.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {beritaFiltered.map((berita) => {
              // backend Article model uses `categoryId` as FK; lookup by that
              const jurusan = categories.find(
                (cat) => cat.id === berita.categoryId
              );
              return (
                <div
                  key={berita.id}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col border border-gray-100"
                  style={{
                    minHeight: "370px",
                    maxWidth: "370px",
                    margin: "0 auto",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <div className="w-full h-44 relative">
                    <Image
                      src={getImageUrl(berita.image) || "/file.svg"}
                      alt={berita.title || "berita"}
                      fill
                      sizes="(max-width: 640px) 100vw, 370px"
                      style={{ objectFit: "cover" }}
                      className="rounded-t-2xl"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <span className="text-xs text-gray-500 mb-2">
                      {berita.publishedAt
                        ? new Date(berita.publishedAt).toLocaleDateString(
                            "id-ID",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )
                        : "-"}
                      {" \u2022 "}
                      <span className="text-xs text-gray-500">
                        {berita.author?.name ||
                          berita.Author?.name ||
                          berita.authorName ||
                          "Penulis Tidak Diketahui"}
                      </span>
                    </span>
                    <span className="font-bold text-primary text-lg mb-1 line-clamp-1">
                      {berita.title}
                    </span>
                    <span className="text-gray-800 mb-4 line-clamp-3">
                      {berita.content}
                    </span>
                    {/* Jurusan di atas tombol */}
                    <span className="inline-block mb-3 px-3 py-1 rounded-full badge-primary text-xs shadow transition self-start">
                      {jurusan ? jurusan.name : "Semua Jurusan"}
                    </span>
                    <div className="flex items-center justify-end gap-3 mt-auto">
                      <button
                        className="btn-primary px-5 py-2 rounded-xl font-semibold shadow hover:scale-105 hover:shadow-lg transition-all duration-200"
                        style={{
                          border: "none",
                          fontSize: "15px",
                          fontWeight: "600",
                          cursor: "pointer",
                          textDecoration: "none",
                        }}
                        onClick={() =>
                          (window.location.href = `/berita/${berita.id}`)
                        }
                      >
                        Baca Selengkapnya
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
