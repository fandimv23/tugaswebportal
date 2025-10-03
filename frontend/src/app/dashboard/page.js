"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
export default function DashboardBerita() {
  const [beritaList, setBeritaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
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
  const [editId, setEditId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [activeMenu, setActiveMenu] = useState("berita");
  const [userList, setUserList] = useState([]);
  const [userLoading, setUserLoading] = useState(false);
  const [userError, setUserError] = useState("");
  const [stats, setStats] = useState({
    berita: 0,
    user: 0,
    kategori: 0,
    reporter: 0,
  });
  const [showUserForm, setShowUserForm] = useState(false);
  const [userForm, setUserForm] = useState({
    email: "",
    name: "",
    role: "reporter",
    password: "",
  });
  const [userSubmitLoading, setUserSubmitLoading] = useState(false);
  const [userFormError, setUserFormError] = useState("");
  const [editUserId, setEditUserId] = useState(null);
  const router = useRouter();
  // current logged-in user (populated at login)
  const [currentUser, setCurrentUser] = useState(null);
  const isAdmin = currentUser && currentUser.role === "admin";
  const isReporter =
    currentUser &&
    (currentUser.role === "user" || currentUser.role === "reporter");
  const PASSWORD_SENTINEL = "********"; // visual-only mask for edit mode

  // Ensure modal opens with a cleared form when adding a new user.
  const openAddUser = () => {
    setEditUserId(null);
    setUserForm({ email: "", name: "", role: "reporter", password: "" });
    // ensure the cleared state is applied before showing the modal
    setShowUserForm(false);
    setTimeout(() => setShowUserForm(true), 0);
  };

  const fetchBerita = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/berita?all=true");
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengambil data berita");
      }
      setBeritaList(data.berita || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // hydrate current user from localStorage and enforce basic RBAC
    try {
      const raw = localStorage.getItem("user");
      if (!raw) {
        // not logged in, go to login
        router.push("/login");
        return;
      }
      const parsed = JSON.parse(raw);
      setCurrentUser(parsed);
      // if reporter, force the dashboard to show Tambah Berita only
      if (parsed.role === "user" || parsed.role === "reporter") {
        setActiveMenu("berita");
      }
    } catch (e) {
      setCurrentUser(null);
      router.push("/login");
      return;
    }

    fetchBerita();
  }, [router]);

  useEffect(() => {
    fetch("http://localhost:5000/api/categories")
      .then((res) => res.json())
      .then((data) => {
        const jurusanSlugs = ["rpl", "atph", "tkr", "tkj", "apt", "dkv", "tsm"];
        const jurusanCategories = (data.categories || []).filter((cat) =>
          jurusanSlugs.includes(cat.slug)
        );
        setCategories(jurusanCategories);
      });
  }, []);

  useEffect(() => {
    if (activeMenu === "role") {
      // only admin may fetch and manage users
      if (!isAdmin) {
        setUserError("Akses ditolak");
        return;
      }
      setUserLoading(true);
      setUserError("");
      const token = localStorage.getItem("token");
      fetch("http://localhost:5000/api/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then(async (res) => {
          if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || "Gagal mengambil data user");
          }
          return res.json();
        })
        .then((data) => {
          setUserList(data.users || []); // <-- pastikan key 'users'
        })
        .catch((err) => setUserError(err.message))
        .finally(() => setUserLoading(false));
    }
  }, [activeMenu, isAdmin]);

  // Fetch statistik untuk overview
  useEffect(() => {
    async function fetchStats() {
      try {
        const [beritaRes, userRes, kategoriRes] = await Promise.all([
          fetch("http://localhost:5000/api/berita?all=true"),
          fetch("http://localhost:5000/api/users"),
          fetch("http://localhost:5000/api/categories"),
        ]);
        const beritaData = await beritaRes.json();
        const userData = await userRes.json();
        const kategoriData = await kategoriRes.json();
        const users = userData.users || [];
        setStats({
          berita: beritaData.berita?.length || 0,
          user: users.length || 0,
          kategori: kategoriData.categories?.length || 0,
          reporter:
            users.filter((u) => u.role === "user" || u.role === "reporter")
              .length || 0,
        });
      } catch {
        setStats({ berita: 0, user: 0, kategori: 0 });
      }
    }
    fetchStats();
  }, []);

  const handleEdit = (berita) => {
    // navigate to the dedicated edit page instead of opening the modal
    router.push(`/tambah/${berita.id}`);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Yakin ingin menghapus berita ini?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/articles/${id}`, {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghapus berita");
      await fetchBerita();
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col py-6 px-4">
        <div className="flex items-center gap-2 mb-8">
          <Image
            src="/Logo-SMK-Vektor-316x300.png"
            alt="SMK Logo"
            width={32}
            height={32}
            className="object-cover rounded-full"
          />
          <span className="text-xl text-center font-bold text-primary">
            SMKN 08 JEMBER
          </span>
        </div>
        <nav className="relative flex flex-col gap-2">
          {/* Animated border highlight */}
          <div
            className="absolute left-0 w-full h-10 rounded bg-gray-100 z-0 transition-all duration-300"
            style={{
              top:
                activeMenu === "overview"
                  ? "0px"
                  : activeMenu === "berita"
                  ? "45px"
                  : "90px",
              boxShadow: "0 2px 8px rgba(30, 64, 175, 0.08)",
            }}
          />
          {/* Overview visible to admin and reporter */}
          {(isAdmin || isReporter) && (
            <button
              className={`relative px-3 py-2 rounded font-semibold z-10 transition ${
                activeMenu === "overview"
                  ? "bg-gray-100 text-primary"
                  : "text-gray-700"
              }`}
              onClick={() => setActiveMenu("overview")}
            >
              Overview
            </button>
          )}
          <button
            className={`relative px-3 py-2 rounded font-semibold z-10 transition ${
              activeMenu === "berita"
                ? "bg-gray-100 text-primary"
                : "text-gray-700"
            }`}
            onClick={() => setActiveMenu("berita")}
          >
            Tambah Berita
          </button>
          {/* Role & Akses only for admins */}
          {isAdmin && (
            <button
              className={`relative px-3 py-2 rounded font-semibold text-gray-700 z-10 transition`}
              onClick={() => setActiveMenu("role")}
            >
              Role &amp; Akses
            </button>
          )}
        </nav>
        <div className="mt-auto pt-8 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-gray-500 text-sm">
                Role:{" "}
                <span className="font-bold text-gray-700">
                  {currentUser?.role || "-"}
                </span>
              </div>
              <div className="text-gray-500 text-sm mt-1">
                Akun:{" "}
                <span className="font-semibold">
                  {currentUser?.name || "-"}
                </span>
              </div>
            </div>
            <button
              className="p-1 rounded hover:opacity-90"
              title="Login"
              onClick={() => router.push("/login")}
            >
              <Image
                src="/Logo-SMK-Vektor-316x300.png"
                alt="SMK Logo"
                width={32}
                height={32}
                className="rounded-full"
              />
            </button>
          </div>
          <div className="flex gap-2 mt-3">
            <button
              className="flex-1 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded font-semibold text-sm"
              onClick={() => {
                localStorage.removeItem("token");
                router.push("/login");
              }}
            >
              Logout
            </button>
            {activeMenu === "berita" && (
              <button
                className="bg-teal-700 hover:bg-teal-800 text-white px-3 py-2 rounded font-semibold text-sm"
                onClick={() => router.push("/")}
              >
                Kembali
              </button>
            )}
          </div>
        </div>
      </aside>
      {/* Konten utama */}
      <main className="flex-1 p-8">
        {activeMenu === "overview" && (
          <div>
            <h2 className="text-2xl font-bold text-black-700 mb-6">Overview</h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-8">
              <div className="bg-gradient-to-br from-gray-100 via-gray-150 to-gray-200 rounded-xl shadow p-6 flex flex-col items-center">
                <span className="text-4xl font-bold text-gray-700 mb-2">
                  {stats.berita}
                </span>
                <span className="text-lg font-semibold text-gray-700">
                  Total Berita
                </span>
                <span className="text-xs text-gray-800 mt-1">
                  Semua berita yang dipublikasikan dan draft
                </span>
              </div>
              <div className="bg-gradient-to-br from-green-100 via-green-200 to-green-300 rounded-xl shadow p-6 flex flex-col items-center">
                <span className="text-4xl font-bold text-green-700 mb-2">
                  {stats.user}
                </span>
                <span className="text-lg font-semibold text-green-800">
                  Total User
                </span>
                <span className="text-xs text-gray-800 mt-1">
                  Akun yang terdaftar di sistem
                </span>
              </div>
              <div className="bg-gradient-to-br from-yellow-100 via-yellow-200 to-yellow-300 rounded-xl shadow p-6 flex flex-col items-center">
                <span className="text-4xl font-bold text-yellow-700 mb-2">
                  {stats.kategori}
                </span>
                <span className="text-lg font-semibold text-yellow-800">
                  Total Kategori
                </span>
                <span className="text-xs text-gray-800 mt-1">
                  Kategori/Jurusan SMK yang tersedia
                </span>
              </div>
              <div className="bg-gradient-to-br from-blue-100 via-blue-150 to-blue-200 rounded-xl shadow p-6 flex flex-col items-center">
                <span className="text-4xl font-bold text-blue-700 mb-2">
                  {stats.reporter}
                </span>
                <span className="text-lg font-semibold text-blue-800">
                  Total Reporter
                </span>
                <span className="text-xs text-gray-800 mt-1">
                  Jumlah akun reporter
                </span>
              </div>
            </div>
          </div>
        )}
        {activeMenu === "berita" && (
          <div>
            <h3 className="text-lg font-semibold text-primary mb-2">
              Manajemen Berita
            </h3>
            <div className="flex flex-col gap-2 mb-4 mt-2">
              <button
                className="btn-primary text-white px-4 py-2 rounded-lg transition font-semibold shadow flex items-center gap-2 w-max"
                style={{
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "16px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.3s ease-in-out",
                  textDecoration: "none",
                }}
                onClick={() => router.push("/tambah")}
                onMouseEnter={(e) => {
                  const el = e.currentTarget;
                  el.style.transform = "scale(1.1)";
                  el.style.boxShadow = "0 4px 15px rgba(0, 0, 0, 0.2)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget;
                  el.style.transform = "scale(1)";
                  el.style.boxShadow = "none";
                }}
                onMouseDown={(e) => {
                  const el = e.currentTarget;
                  el.style.transform = "scale(0.95)";
                }}
                onMouseUp={(e) => {
                  const el = e.currentTarget;
                  el.style.transform = "scale(1.1)";
                }}
              >
                <span className="text-xl gap-2 leading-none">+</span>
                <span>Tambah Berita</span>
              </button>
            </div>
            {showForm && (
              <div className="fixed inset-0 flex items-center justify-center z-50">
                <div className="relative w-full max-w-md flex justify-center items-start">
                  <div className="bg-white rounded shadow-lg p-6 w-full mt-10 animate-modalPop border border-blue-200 relative z-10">
                    <button
                      className="absolute top-2 right-2 text-gray-400 hover:text-gray-700"
                      onClick={() => setShowForm(false)}
                    >
                      &times;
                    </button>
                    <h3 className="text-lg font-bold mb-4">Tambah Berita</h3>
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
                          if (form.category)
                            formData.append("categoryId", form.category);
                          if (form.date)
                            formData.append("publishedAt", form.date);
                          if (form.image) formData.append("image", form.image);

                          let url = "http://localhost:5000/api/articles";
                          let method = "POST";
                          if (editId) {
                            url += "/" + editId;
                            method = "PUT";
                          }

                          const res = await fetch(url, {
                            method,
                            headers: {
                              ...(token
                                ? { Authorization: `Bearer ${token}` }
                                : {}),
                            },
                            body: formData,
                          });
                          if (!res.ok)
                            throw new Error("Gagal menyimpan berita");
                          setShowForm(false);
                          setEditId(null);
                          setForm({
                            title: "",
                            content: "",
                            category: "",
                            date: "",
                            image: null,
                            published: "draft",
                          });
                          if (!editId) {
                            setPreview(null); // reset preview hanya jika tambah baru
                          }
                          await fetchBerita();
                        } catch (err) {
                          setError(err.message);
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
                          onChange={(e) =>
                            setForm((f) => ({ ...f, title: e.target.value }))
                          }
                        />
                      </div>
                      <div className="mb-3">
                        <label className="block mb-1 font-medium">Isi</label>
                        <textarea
                          className="w-full border rounded px-3 py-2"
                          required
                          rows={4}
                          value={form.content}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, content: e.target.value }))
                          }
                        />
                      </div>
                      <div className="mb-3">
                        <label className="block mb-1 font-medium">
                          Tanggal
                        </label>
                        <input
                          type="date"
                          className="w-full border rounded px-3 py-2"
                          required
                          value={form.date}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, date: e.target.value }))
                          }
                        />
                      </div>
                      <div className="mb-3">
                        <label className="block mb-1 font-medium">Status</label>
                        <select
                          className="w-full border rounded px-3 py-2"
                          value={form.published}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              published: e.target.value,
                            }))
                          }
                          required
                        >
                          <option value="draft">Draft</option>
                          <option value="publish">Publish</option>
                        </select>
                      </div>
                      <div className="mb-3">
                        <label className="block mb-1 font-medium">
                          Jurusan SMK
                        </label>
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
                              reader.onloadend = () =>
                                setPreview(reader.result);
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
                              style={{
                                width: "100%",
                                height: "auto",
                                objectFit: "cover",
                              }}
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
                      {error && (
                        <div className="text-red-500 text-sm mt-2">{error}</div>
                      )}
                    </form>
                  </div>
                </div>
                <style jsx>{`
                  @keyframes modalPop {
                    0% {
                      opacity: 0;
                      transform: translateY(-60px) scale(0.95);
                    }
                    100% {
                      opacity: 1;
                      transform: translateY(0) scale(1);
                    }
                  }
                  .animate-modalPop {
                    animation: modalPop 0.35s cubic-bezier(0.4, 0, 0.2, 1);
                  }
                `}</style>
              </div>
            )}
            {/* header removed as requested */}

            {loading ? (
              <div className="text-center text-gray-400">Loading...</div>
            ) : error ? (
              <div className="text-center text-red-500">{error}</div>
            ) : beritaList.length === 0 ? (
              <div className="text-center text-gray-400">Tidak ada berita.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white rounded-xl shadow border border-gray-200">
                  <thead>
                    <tr className="bg-blue-100 text-blue-700">
                      <th className="py-3 px-4 text-left font-semibold">
                        Judul
                      </th>
                      <th className="py-3 px-4 text-left font-semibold">
                        Status
                      </th>
                      <th className="py-3 px-4 text-left font-semibold">
                        Jurusan
                      </th>
                      <th className="py-3 px-4 text-left font-semibold">
                        Views
                      </th>
                      <th className="py-3 px-4 text-left font-semibold">
                        Tanggal
                      </th>
                      <th className="py-3 px-4 text-center font-semibold">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {beritaList.map((berita) => (
                      <tr
                        key={berita.id}
                        className="hover:bg-blue-50 transition"
                      >
                        <td className="py-2 px-4 font-semibold text-blue-700 max-w-xs truncate">
                          {berita.title}
                        </td>
                        <td className="py-2 px-4 text-sm">
                          {berita.published ? (
                            <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-semibold">
                              Published
                            </span>
                          ) : (
                            <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-semibold">
                              Draft
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-4 text-sm text-gray-700">
                          {berita.category?.name ||
                            berita.Category?.name ||
                            "Semua Jurusan"}
                        </td>
                        <td className="py-2 px-4 text-sm text-gray-500">
                          {berita.viewCount ?? berita.views ?? 0}
                        </td>
                        <td className="py-2 px-4 text-sm text-gray-500">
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
                        </td>
                        <td className="py-2 px-4 text-center">
                          <button
                            className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded mr-2 text-xs font-semibold shadow transition"
                            style={{
                              border: "none",
                              borderRadius: "6px",
                              fontWeight: "600",
                              cursor: "pointer",
                              transition: "all 0.3s ease-in-out",
                              textDecoration: "none",
                            }}
                            onClick={() => handleEdit(berita)}
                            onMouseEnter={(e) => {
                              const el = e.currentTarget;
                              el.style.transform = "scale(1.1)";
                              el.style.boxShadow =
                                "0 4px 15px rgba(0, 0, 0, 0.2)";
                            }}
                            onMouseLeave={(e) => {
                              const el = e.currentTarget;
                              el.style.transform = "scale(1)";
                              el.style.boxShadow = "none";
                            }}
                            onMouseDown={(e) => {
                              const el = e.currentTarget;
                              el.style.transform = "scale(0.95)";
                            }}
                            onMouseUp={(e) => {
                              const el = e.currentTarget;
                              el.style.transform = "scale(1.1)";
                            }}
                          >
                            Edit
                          </button>
                          <button
                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs font-semibold shadow transition"
                            style={{
                              border: "none",
                              borderRadius: "6px",
                              fontWeight: "600",
                              cursor: "pointer",
                              transition: "all 0.3s ease-in-out",
                              textDecoration: "none",
                            }}
                            onClick={() => handleDelete(berita.id)}
                            onMouseEnter={(e) => {
                              const el = e.currentTarget;
                              el.style.transform = "scale(1.1)";
                              el.style.boxShadow =
                                "0 4px 15px rgba(0, 0, 0, 0.2)";
                            }}
                            onMouseLeave={(e) => {
                              const el = e.currentTarget;
                              el.style.transform = "scale(1)";
                              el.style.boxShadow = "none";
                            }}
                            onMouseDown={(e) => {
                              const el = e.currentTarget;
                              el.style.transform = "scale(0.95)";
                            }}
                            onMouseUp={(e) => {
                              const el = e.currentTarget;
                              el.style.transform = "scale(1.1)";
                            }}
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        {activeMenu === "akun" && (
          <div>
            <h2 className="text-2xl font-bold mb-4 mt-4">Manajemen Akun</h2>
            <p>
              Fitur ini untuk melihat, menambah, mengedit, atau menghapus akun
              user.
            </p>
          </div>
        )}
        {activeMenu === "role" && isAdmin && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Role &amp; Akses</h2>
            <div className="flex gap-2 mb-4">
              <button
                className="bg-blue-700 text-white px-4 py-2 rounded-lg transition font-semibold shadow flex items-center gap-2 w-max"
                style={{
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "16px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.3s ease-in-out",
                  textDecoration: "none",
                }}
                onClick={openAddUser}
                onMouseEnter={(e) => {
                  const el = e.currentTarget;
                  el.style.transform = "scale(1.1)";
                  el.style.boxShadow = "0 4px 15px rgba(0, 0, 0, 0.2)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget;
                  el.style.transform = "scale(1)";
                  el.style.boxShadow = "none";
                }}
                onMouseDown={(e) => {
                  const el = e.currentTarget;
                  el.style.transform = "scale(0.95)";
                }}
                onMouseUp={(e) => {
                  const el = e.currentTarget;
                  el.style.transform = "scale(1.1)";
                }}
              >
                <span className="text-xl gap-2 leading-none">+</span>
                <span>Tambah</span>
              </button>
              {/* removed Edit toggle button; Tambah is primary action */}
            </div>
            {showUserForm && (
              <div className="fixed inset-0 flex items-center justify-center z-50">
                <div className="relative w-full max-w-md flex justify-center items-start">
                  <div className="bg-white rounded shadow-lg p-6 w-full mt-10 animate-modalPop border border-blue-200 relative z-10">
                    <button
                      className="absolute top-2 right-2 text-gray-400 hover:text-gray-700"
                      onClick={() => setShowUserForm(false)}
                    >
                      &times;
                    </button>
                    <h3 className="text-lg font-bold mb-4">
                      {editUserId ? "Edit User" : "Tambah User"}
                    </h3>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        setUserSubmitLoading(true);
                        setUserFormError("");
                        try {
                          const token = localStorage.getItem("token");
                          let res;
                          // Build payload and include password only when provided
                          const payload = {
                            email: userForm.email,
                            name: userForm.name,
                            role: userForm.role,
                          };
                          if (
                            userForm.password &&
                            userForm.password !== PASSWORD_SENTINEL
                          )
                            payload.password = userForm.password;

                          if (editUserId) {
                            // update existing user
                            res = await fetch(
                              `http://localhost:5000/api/users/${editUserId}`,
                              {
                                method: "PUT",
                                headers: {
                                  "Content-Type": "application/json",
                                  ...(token
                                    ? { Authorization: `Bearer ${token}` }
                                    : {}),
                                },
                                body: JSON.stringify(payload),
                              }
                            );
                          } else {
                            // create new user
                            res = await fetch(
                              "http://localhost:5000/api/users",
                              {
                                method: "POST",
                                headers: {
                                  "Content-Type": "application/json",
                                  ...(token
                                    ? { Authorization: `Bearer ${token}` }
                                    : {}),
                                },
                                body: JSON.stringify(payload),
                              }
                            );
                          }
                          const data = await res.json();
                          if (!res.ok) {
                            const serverMsg =
                              data.error ||
                              data.message ||
                              JSON.stringify(data);
                            throw new Error(
                              serverMsg || "Gagal menyimpan user"
                            );
                          }
                          setShowUserForm(false);
                          setEditUserId(null);
                          setUserForm({
                            email: "",
                            name: "",
                            role: "reporter",
                            password: "",
                          });
                          // refresh user list
                          await fetch("http://localhost:5000/api/users")
                            .then((res) => res.json())
                            .then((data) => setUserList(data.users || []));
                        } catch (err) {
                          setUserFormError(err.message);
                        } finally {
                          setUserSubmitLoading(false);
                        }
                      }}
                    >
                      <div className="mb-3">
                        <label className="block mb-1 font-medium">Email</label>
                        <input
                          type="email"
                          className="w-full border rounded px-3 py-2"
                          required
                          autoComplete="off"
                          name="dashboard-new-user-email"
                          value={userForm.email}
                          onChange={(e) =>
                            setUserForm((f) => ({
                              ...f,
                              email: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="mb-3">
                        <label className="block mb-1 font-medium">Nama</label>
                        <input
                          type="text"
                          className="w-full border rounded px-3 py-2"
                          required
                          autoComplete="off"
                          name="dashboard-new-user-name"
                          value={userForm.name}
                          onChange={(e) =>
                            setUserForm((f) => ({ ...f, name: e.target.value }))
                          }
                        />
                      </div>
                      <div className="mb-3">
                        <label className="block mb-1 font-medium">
                          Password
                        </label>
                        <input
                          type="password"
                          className="w-full border rounded px-3 py-2"
                          placeholder={
                            editUserId
                              ? "Kosongkan jika tidak ingin mengganti"
                              : "Password untuk login"
                          }
                          value={userForm.password}
                          onChange={(e) =>
                            setUserForm((f) => ({
                              ...f,
                              password: e.target.value,
                            }))
                          }
                          required={!editUserId}
                          autoComplete="new-password"
                          name="dashboard-new-user-password"
                        />
                      </div>
                      <div className="mb-3">
                        <label className="block mb-1 font-medium">Role</label>
                        <select
                          className="w-full border rounded px-3 py-2"
                          value={userForm.role}
                          onChange={(e) =>
                            setUserForm((f) => ({ ...f, role: e.target.value }))
                          }
                          required
                        >
                          <option value="admin">Admin</option>
                          <option value="reporter">Reporter</option>
                        </select>
                      </div>
                      <button
                        type="submit"
                        className="bg-blue-700 text-white px-4 py-2 rounded hover:bg-blue-800 transition w-full"
                        disabled={userSubmitLoading}
                      >
                        {userSubmitLoading
                          ? "Menyimpan..."
                          : editUserId
                          ? "Simpan Perubahan"
                          : "Simpan"}
                      </button>
                      {userFormError && (
                        <div className="text-red-500 text-sm mt-2">
                          {userFormError}
                        </div>
                      )}
                    </form>
                  </div>
                </div>
                <style jsx>{`
                  @keyframes modalPop {
                    0% {
                      opacity: 0;
                      transform: translateY(-60px) scale(0.95);
                    }
                    100% {
                      opacity: 1;
                      transform: translateY(0) scale(1);
                    }
                  }
                  .animate-modalPop {
                    animation: modalPop 0.35s cubic-bezier(0.4, 0, 0.2, 1);
                  }
                `}</style>
              </div>
            )}
            {userLoading ? (
              <div className="text-gray-400">Loading...</div>
            ) : userError ? (
              <div className="text-red-500">{userError}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white rounded-xl shadow border border-gray-200">
                  <thead>
                    <tr className="bg-blue-100 text-blue-700">
                      <th className="py-3 px-4 text-left font-semibold">
                        Nama
                      </th>
                      <th className="py-3 px-4 text-left font-semibold">
                        Email
                      </th>
                      <th className="py-3 px-4 text-left font-semibold">
                        Role
                      </th>
                      <th className="py-3 px-4 text-center font-semibold">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {userList.map((user) => (
                      <tr
                        key={user.id}
                        className="border-b last:border-b-0 hover:bg-blue-50 transition"
                      >
                        <td className="py-2 px-4">{user.name}</td>
                        <td className="py-2 px-4">{user.email}</td>
                        <td className="py-2 px-4 capitalize">
                          {user.role === "user"
                            ? "Reporter"
                            : user.role.charAt(0).toUpperCase() +
                              user.role.slice(1)}
                        </td>
                        <td className="py-2 px-4 text-center">
                          <div className="inline-flex items-center gap-2">
                            <button
                              className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded text-xs font-semibold shadow transition"
                              title="Edit User"
                              onClick={() => {
                                setEditUserId(user.id);
                                setUserForm({
                                  email: user.email,
                                  name: user.name,
                                  role:
                                    user.role === "user"
                                      ? "reporter"
                                      : user.role,
                                  password: PASSWORD_SENTINEL,
                                });
                                setShowUserForm(true);
                              }}
                            >
                              Edit
                            </button>
                            <button
                              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs font-semibold shadow transition"
                              title="Hapus User"
                              onClick={async () => {
                                if (
                                  !window.confirm(
                                    "Yakin ingin menghapus user ini?"
                                  )
                                )
                                  return;
                                try {
                                  const token = localStorage.getItem("token");
                                  const res = await fetch(
                                    `http://localhost:5000/api/users/${user.id}`,
                                    {
                                      method: "DELETE",
                                      headers: {
                                        ...(token
                                          ? { Authorization: `Bearer ${token}` }
                                          : {}),
                                      },
                                    }
                                  );
                                  const data = await res.json();
                                  if (!res.ok)
                                    throw new Error(
                                      data.error || "Gagal menghapus user"
                                    );
                                  setUserList((list) =>
                                    list.filter((u) => u.id !== user.id)
                                  );
                                } catch (err) {
                                  alert(err.message);
                                }
                              }}
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
