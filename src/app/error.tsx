"use client";

import { useEffect } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";

import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <main className="relative flex min-h-dvh items-center overflow-hidden bg-background py-16">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid mask-radial-fade opacity-50" />
      <Container size="narrow" className="relative flex flex-col items-center gap-6 text-center">
        <p className="font-mono text-eyebrow uppercase text-google-red">Unexpected Error</p>
        <h1 className="font-display text-display-lg font-semibold text-foreground">
          Something went wrong
        </h1>
        <p className="max-w-md text-body-lg text-foreground-muted">
          We hit an unexpected issue loading this page. Try again or head back to the home page.
        </p>
        {error.digest ? (
          <p className="font-mono text-xs text-foreground-subtle">
            Reference digest: {error.digest}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button onClick={reset} leftIcon={<RotateCcw className="size-4" />}>
            Try again
          </Button>
          <Button href="/" variant="outline" leftIcon={<ArrowLeft className="size-4" />}>
            Back to home
          </Button>
        </div>
      </Container>
    </main>
  );
}
