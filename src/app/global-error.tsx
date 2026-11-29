"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh items-center justify-center bg-[#07080c] px-6 text-[#eef1f6] antialiased">
        <div className="flex max-w-md flex-col items-center gap-5 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#ea4335]">
            Application Error
          </p>
          <h1 className="text-3xl font-bold tracking-tight">Something went wrong</h1>
          <p className="text-sm leading-relaxed text-[#a2abba]">
            An unexpected error occurred while rendering GDG on Campus SECE. Please reload the page
            to continue.
          </p>
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-[#4285f4] px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            Reload page
          </button>
        </div>
      </body>
    </html>
  );
}
