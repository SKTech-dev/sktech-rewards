import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminPanelClient } from "@/components/admin-panel-client";

async function AdminGate() {
  const session = await auth();

  if (!session?.user || session.user.role !== "admin") {
    redirect("/");
  }

  return <AdminPanelClient />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-[#2A2A2A] bg-[#141414] p-6 text-xs text-neutral-400">
          Verifying admin access...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
