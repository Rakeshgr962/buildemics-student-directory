import { redirect } from "next/navigation";
import { parseDirectorySearchParams } from "@/lib/directory/public-queries";
import { buildDirectoryHref } from "@/lib/directory/urls";

interface DirectoryRedirectPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function DirectoryRedirectPage({
  searchParams,
}: DirectoryRedirectPageProps) {
  const params = await searchParams;
  const parsed = parseDirectorySearchParams(params);
  redirect(buildDirectoryHref(parsed));
}

