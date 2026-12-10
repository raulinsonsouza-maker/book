import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AdminShell } from "@/components/platform/AdminShell";
import { getRequestProductBrand } from "@/lib/app-origin-server";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.user) redirect("/login?next=/admin");
  if (session.user.mustChangePassword) redirect("/primeiro-acesso");
  if (!session.user.isPlatformAdmin) redirect("/auth/redirect");

  const brand = await getRequestProductBrand();

  return (
    <AdminShell userName={session.user.name} productBrand={brand}>
      {children}
    </AdminShell>
  );
}
