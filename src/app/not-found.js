import Link from "next/link";
import Button from "@/components/ui/Button";

/**
 * Not-found page — a friendly message and a way back.
 * @returns {import("react").ReactElement}
 */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mx-auto mt-4 max-w-md text-muted">
        The page you are looking for does not exist, or it may have moved.
      </p>
      <div className="mt-6">
        <Button href="/">Back to the homepage</Button>
      </div>
      <p className="mt-4 text-sm text-muted">
        Or <Link href="/search" className="text-brand hover:underline">search for a product</Link> instead.
      </p>
    </div>
  );
}
