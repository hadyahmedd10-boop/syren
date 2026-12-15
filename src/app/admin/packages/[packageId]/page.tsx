import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import PackageEditor from "./PackageEditor";

export default async function Page({
  params,
}: {
  params: Promise<{ packageId: string }>;
}) {
  const supabase = await createClient();

  if (!supabase) {
    redirect("/login");
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login");
  }

  const { packageId } = await params;

  return <PackageEditor packageId={packageId} />;
}
