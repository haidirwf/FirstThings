import { Suspense } from "react";
import { redirect } from "next/navigation";
import { SiteShell } from "@/components/site-shell";
import { UserAuthForm } from "@/components/user-auth-form";
import { getActiveCategories } from "@/lib/queries";
import { getUserSession } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

export default async function UserLoginPage() {
  const [categories, user] = await Promise.all([
    getActiveCategories(),
    getUserSession(),
  ]);

  if (user) {
    redirect("/tersimpan");
  }

  return (
    <SiteShell categories={categories} user={null}>
      <div className="py-6 sm:py-10">
        <Suspense fallback={<div className="mx-auto max-w-md h-96 rounded-3xl bg-canvas animate-pulse" />}>
          <UserAuthForm />
        </Suspense>
      </div>
    </SiteShell>
  );
}
