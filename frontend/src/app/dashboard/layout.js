// Dashboard-specific layout: overrides the root layout for /dashboard
// Purpose: prevent the global header from rendering on dashboard pages

export const metadata = {
  title: "Dashboard",
};

export default function DashboardLayout({ children }) {
  return <section className="min-h-screen bg-gray-50">{children}</section>;
}
