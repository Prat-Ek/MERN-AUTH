import RequireAuth from "@/components/auth/RequireAuth";

export default function AdminGroupLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <RequireAuth allowedRoles={["admin"]} redirectTo="/home">
      {children}
    </RequireAuth>
  );
}