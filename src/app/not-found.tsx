import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh items-center overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid mask-radial-fade" />
      <Container size="narrow" className="relative flex flex-col items-center gap-6 text-center">
        <p className="font-mono text-eyebrow uppercase text-foreground-subtle">Error 404</p>
        <h1 className="font-display text-display-xl font-semibold">Page not found</h1>
        <p className="text-body-lg text-foreground-muted">The page you are looking for doesn&apos;t exist or has moved.</p>
        <Button href="/" variant="outline" leftIcon={<ArrowLeft className="size-4" />}>
          Back to home
        </Button>
      </Container>
    </main>
  );
}
