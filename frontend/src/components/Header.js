"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function HeaderClient() {
  const [open, setOpen] = useState(false);
  const [openTop, setOpenTop] = useState(false);
  const [categories, setCategories] = useState([]);
  const pathname = usePathname();
  // show Login only on the home page (cover both root '/' and '/home')
  const showLogin =
    pathname && (pathname === "/" || pathname.startsWith("/home"));

  // hide the global header when visiting dashboard routes
  const hideOnDashboard = pathname && pathname.startsWith("/dashboard");
  // hide header on login page so login can show full background
  const hideOnLogin = pathname && pathname.startsWith("/login");

  useEffect(() => {
    fetch("http://localhost:5000/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data.categories || []))
      .catch(() => setCategories([]));
  }, []);

  // after hooks: if on dashboard or login routes, don't render the header
  if (hideOnDashboard || hideOnLogin) return null;

  return (
    <>
      {/* Top info strip (logo, title, contact) */}
      <div className="top-info-bar">
        <div className="max-w-7xl mx-auto px-4 py-2 flex flex-col sm:flex-row items-center sm:items-center gap-3 sm:gap-6">
          <div className="flex items-center gap-3 sm:gap-4 flex-1 sm:flex-none">
            <Image
              src="/Logo-SMK-Vektor-316x300.png"
              alt="SMK"
              width={48}
              height={48}
            />
            <div>
              <div className="text-white font-bold text-base">
                SMKN 8 JEMBER
              </div>
              <div className="text-white/90 text-xs">
                SMK Negeri 8 Jember! Bisa dan Hebat
              </div>
            </div>
          </div>

          <div className="flex-1 items-center justify-end gap-6 text-white text-sm hidden sm:flex">
            <div className="flex items-center gap-3 self-start">
              <Link
                href="/"
                className="px-3 py-1 rounded bg-white/10 text-white font-normal hover:bg-white/20"
              >
                Home
              </Link>
              <div
                className="relative"
                tabIndex={0}
                onBlur={() => setTimeout(() => setOpenTop(false), 150)}
              >
                <button
                  onClick={() => setOpenTop((v) => !v)}
                  className="px-3 py-1 rounded bg-white/10 text-white font-normal hover:bg-white/20"
                >
                  Jurusan
                </button>

                {openTop && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded shadow-lg z-50 overflow-auto max-h-64">
                    <Link
                      href="/jurusan"
                      className="block px-4 py-2 text-sm text-gray-800 hover:bg-gray-100"
                    >
                      Semua Jurusan
                    </Link>
                    {categories
                      .filter((c) => (c.slug || c.name) !== "semua-jurusan")
                      .map((c) => (
                        <Link
                          key={c.id}
                          href={`/jurusan/${c.id}`}
                          className="block px-4 py-2 text-sm text-gray-800 hover:bg-gray-100"
                        >
                          {c.name}
                        </Link>
                      ))}
                  </div>
                )}
              </div>
              {showLogin && (
                <Link
                  href="/login"
                  className="ml-2 btn-primary px-3 py-1 rounded font-normal"
                >
                  Login
                </Link>
              )}
            </div>
            <div className="flex items-center gap-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5h2l2 5v6a2 2 0 002 2h6a2 2 0 002-2v-6l2-5h2"
                />
              </svg>
              <div>
                (0336)444112
                <br />
                <span className="text-white/80 text-xs">
                  smknegeri08jember@gmail.com
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
              </svg>
              <div>
                Jl. Pelita no 27 Sidomekar - Semboro - Jember
                <br />
                <span className="text-white/80 text-xs">
                  Jawa Timur, Indonesia
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <header
        className="w-full header-gradient py-2 px-4"
        style={{ position: "static" }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4"></div>

          <nav className="flex items-center gap-4"></nav>
        </div>
      </header>
    </>
  );
}
