"use client";

import Button from "@/components/ui/Button";

/**
 * Route error boundary — a friendly message and a way back, never a
 * stack trace. The error itself is logged by Next.js server-side.
 * @param {object} props
 * @param {() => void} props.reset Retries rendering the failed route.
 * @returns {import("react").ReactElement}
 */
export default function Error({ reset }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 text-center">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="mx-auto mt-4 max-w-md text-muted">
        This page could not be loaded. Try again, or return to the homepage.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Button onClick={() => reset()}>Try again</Button>
        <Button href="/" variant="secondary">
          Back to the homepage
        </Button>
      </div>
    </div>
  );
}
