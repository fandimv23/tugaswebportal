"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resetMode, setResetMode] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login gagal");
      // store token and user info (including role) so frontend can enforce RBAC
      localStorage.setItem("token", data.token);
      if (data.user) {
        try {
          const displayUser = {
            ...data.user,
            role: data.user.role === "user" ? "reporter" : data.user.role,
          };
          localStorage.setItem("user", JSON.stringify(displayUser));
        } catch (e) {
          // ignore storage errors
        }
      }
      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center"
      style={{ backgroundImage: "url('/background.png')" }}
    >
      <form
        onSubmit={handleLogin}
        className="relative z-10 w-full max-w-md px-8 py-10 rounded-lg shadow-2xl backdrop-blur-md bg-white/60"
        autoComplete="off"
      >
        {/* Hidden dummy fields to trap browser autofill (prevents automatic filling of the real inputs) */}
        <input
          type="text"
          name="fake-username"
          autoComplete="username"
          style={{ display: "none" }}
        />
        <input
          type="password"
          name="fake-password"
          autoComplete="current-password"
          style={{ display: "none" }}
        />
        <div className="flex flex-col items-center">
          <Image
            src="/Logo-SMK-Vektor-316x300.png"
            alt="logo"
            width={80}
            height={80}
            className="object-contain mb-4"
          />
          <h2 className="text-xl font-semibold mb-6 text-gray-700">Welcome</h2>
        </div>

        <div className="mb-4">
          <label className="block text-sm mb-2 text-gray-700">
            Username or Email Address
          </label>
          <input
            type="text"
            name="no-autofill-username"
            autoComplete="off"
            className="w-full border border-gray-300 rounded px-3 py-2 bg-white/80"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div className="mb-3">
          <label className="block text-sm mb-2 text-gray-700">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="no-autofill-password"
              autoComplete="new-password"
              className="w-full border border-gray-300 rounded px-3 py-2 pr-10 bg-white/80"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute inset-y-0 right-3 text-gray-600 p-1 flex items-center justify-center"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    d="M10 3C6 3 2.73 5.11 1 8.5 2.73 11.89 6 14 10 14s7.27-2.11 9-5.5C17.27 5.11 14 3 10 3z"
                    opacity=".2"
                  />
                  <path d="M3.21 3.21a.75.75 0 10-1.06 1.06l1.5 1.5A11.93 11.93 0 001 8.5C2.73 11.89 6 14 10 14c1.77 0 3.44-.37 4.95-1.04l1.84 1.84a.75.75 0 101.06-1.06L3.21 3.21zM7.53 8.47a2.5 2.5 0 003.99 3.99L7.53 8.47z" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M10 3C6 3 2.73 5.11 1 8.5 2.73 11.89 6 14 10 14s7.27-2.11 9-5.5C17.27 5.11 14 3 10 3z" />
                  <path
                    d="M10 7a1.5 1.5 0 110 3 1.5 1.5 0 010-3z"
                    fill="#fff"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end mb-6">
          <button
            type="button"
            onClick={() => {
              setResetMode(true);
              setMessage("");
            }}
            className="text-sm text-gray-600 hover:underline"
          >
            Lost your password?
          </button>
        </div>

        {/* Inline password reset panel (dev flow) */}
        {resetMode && (
          <div className="mt-4 p-4 bg-white/70 rounded">
            <h3 className="font-semibold mb-2">Reset Password</h3>
            {!resetToken ? (
              <>
                <p className="text-sm text-gray-600 mb-2">
                  Enter your account email to receive reset instructions.
                </p>
                <input
                  type="email"
                  className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="px-4 py-2 bg-blue-500 text-white rounded"
                    onClick={async () => {
                      setLoading(true);
                      setError("");
                      setMessage("");
                      try {
                        const res = await fetch(
                          "http://localhost:5000/api/auth/request-reset",
                          {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ email: resetEmail }),
                          }
                        );
                        const data = await res.json();
                        if (!res.ok)
                          throw new Error(data.message || "Request failed");
                        // In dev the API returns token in response
                        if (data.token) setResetToken(data.token);
                        setMessage(
                          data.message || "Check your email (dev: token shown)"
                        );
                      } catch (err) {
                        setError(err.message);
                      } finally {
                        setLoading(false);
                      }
                    }}
                  >
                    {loading ? "Processing..." : "Send"}
                  </button>
                  <button
                    type="button"
                    className="px-4 py-2 bg-gray-200 rounded"
                    onClick={() => setResetMode(false)}
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-gray-600 mb-2">
                  Dev token received. Paste it here and set a new password.
                </p>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                />
                <input
                  type="password"
                  className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
                  placeholder="New password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="px-4 py-2 bg-green-500 text-white rounded"
                    onClick={async () => {
                      setLoading(true);
                      setError("");
                      try {
                        const res = await fetch(
                          "http://localhost:5000/api/auth/reset",
                          {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              token: resetToken,
                              password: newPassword,
                            }),
                          }
                        );
                        const data = await res.json();
                        if (!res.ok)
                          throw new Error(data.message || "Reset failed");
                        setMessage(data.message || "Password updated");
                        // reset form and go back to login
                        setTimeout(() => {
                          setResetMode(false);
                          setResetEmail("");
                          setResetToken("");
                          setNewPassword("");
                        }, 1000);
                      } catch (err) {
                        setError(err.message);
                      } finally {
                        setLoading(false);
                      }
                    }}
                  >
                    {loading ? "Processing..." : "Set new password"}
                  </button>
                  <button
                    type="button"
                    className="px-4 py-2 bg-gray-200 rounded"
                    onClick={() => setResetMode(false)}
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
            {message && <div className="text-green-600 mt-2">{message}</div>}
            {error && <div className="text-red-600 mt-2">{error}</div>}
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-md font-medium"
          disabled={loading}
        >
          {loading ? "Memproses..." : "Log In"}
        </button>

        {error && (
          <div className="text-red-600 text-sm mt-3 text-center">{error}</div>
        )}

        <div className="mt-6 text-center text-sm text-gray-600">
          <Link href="/" className="hover:underline">
            — Go to Born To Be Wild
          </Link>
        </div>
      </form>
    </div>
  );
}
