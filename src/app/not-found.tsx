import Link from "next/link";

import { PageShell } from "@/components/page-shell";

export default function NotFound() {
  return (
    <PageShell theme="neutral" heading="Page not found">
      <p className="mt-4">Sorry, there is nothing at this address.</p>
      <Link href="/" className="mt-4 inline-block py-2 underline underline-offset-4">
        Back to home
      </Link>
    </PageShell>
  );
}
