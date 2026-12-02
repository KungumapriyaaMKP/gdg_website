"use client";

import { ArrowRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { GDG_LEADS, type OrganizerProfile } from "@/lib/config/team";

const RING_HOVER: Record<string, string> = {
  "thamilarasan-gp": "group-hover:ring-google-blue/40",
  "kungumapriyaa-m": "group-hover:ring-google-red/40",
  "sangamitra-p": "group-hover:ring-google-green/40",
};

/**
 * Home page "Organizers" showcase placed directly above the footer,
 * featuring the 3 circular organizer cards, an accessible native bio modal,
 * and a common "View more" button linking to the full Core Team page (/team).
 */
export function OrganizersSection() {
  const [selected, setSelected] = useState<OrganizerProfile | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selected && !dialog.open) {
      dialog.showModal();
    } else if (!selected && dialog.open) {
      dialog.close();
    }
  }, [selected]);

  // Light-dismiss fallback for browsers without native `closedby="any"` (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    } else {
      setSelected(null);
    }
  };

  return (
    <section className="relative border-t border-border bg-background py-section">
      <Container className="flex flex-col items-center gap-12 sm:gap-14">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="font-mono text-eyebrow uppercase text-google-blue">
            Chapter Leadership
          </span>
          <h2 className="font-display text-display-md font-semibold tracking-tight text-foreground">
            Meet Our Organizers
          </h2>
          <p className="max-w-lg text-sm text-foreground-muted sm:text-base">
            Student leads driving workshops, study jams, and developer community growth at SECE.
          </p>
        </div>

        <div className="grid w-full max-w-5xl grid-cols-1 gap-12 sm:grid-cols-3 sm:gap-8 lg:gap-12">
          {GDG_LEADS.map((lead) => (
            <article
              key={lead.id}
              className="group flex flex-col items-center text-center"
            >
              <div
                className={`relative size-44 overflow-hidden rounded-full border border-border bg-surface-elevated shadow-soft ring-4 ring-transparent transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:shadow-elevated sm:size-48 ${RING_HOVER[lead.id] ?? ""}`}
              >
                <Image
                  src={lead.image}
                  alt={`${lead.name} – ${lead.role}`}
                  fill
                  sizes="(max-width: 640px) 176px, 192px"
                  className="object-cover object-top"
                />
              </div>

              <h3 className="mt-6 font-display text-xl font-medium tracking-tight text-foreground">
                {lead.name}
              </h3>
              <p className="mt-1 text-sm text-foreground-muted">{lead.role}</p>

              <button
                type="button"
                onClick={() => setSelected(lead)}
                className="mt-4 inline-flex items-center justify-center rounded-md border border-border bg-surface px-5 py-2 text-sm font-medium text-google-blue shadow-xs transition-colors hover:border-google-blue/50 hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                See bio
              </button>
            </article>
          ))}
        </div>

        <div className="pt-2">
          <Button
            href="/team"
            variant="outline"
            size="lg"
            className="border-border bg-surface text-foreground shadow-soft hover:border-google-blue/40 hover:bg-surface-elevated"
            rightIcon={<ArrowRight className="size-4" />}
          >
            View more
          </Button>
        </div>
      </Container>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => {
          if (dialogRef.current) dialogRef.current.returnValue = "";
          setSelected(null);
        }}
        {...({ closedby: "any" } as Record<string, unknown>)}
        className="m-auto w-[min(92vw,30rem)] rounded-2xl border border-border bg-surface p-0 text-foreground shadow-elevated backdrop:bg-black/60 backdrop:backdrop-blur-xs"
      >
        {selected ? (
          <div className="relative flex flex-col gap-5 p-6 sm:p-7">
            <div
              aria-hidden="true"
              className={`absolute inset-x-0 top-0 h-[3px] rounded-t-2xl ${selected.barClass}`}
            />

            <div className="flex items-start justify-between gap-4 pt-1">
              <div className="flex items-center gap-4">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-full border border-border bg-surface-elevated">
                  <Image
                    src={selected.image}
                    alt={`${selected.name} – ${selected.role}`}
                    fill
                    sizes="64px"
                    className="object-cover object-top"
                  />
                </div>
                <div>
                  <h1
                    id={titleId}
                    className="font-display text-xl font-bold tracking-tight text-foreground"
                  >
                    {selected.name}
                  </h1>
                  <p className={`mt-0.5 text-sm font-medium ${selected.accentText}`}>
                    {selected.role}
                  </p>
                  <p className="mt-0.5 font-mono text-[0.7rem] text-foreground-subtle">
                    {selected.chapter}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close bio"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-foreground-muted transition-colors hover:bg-surface-hover hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-foreground-muted sm:text-[0.95rem]">
              {selected.bio}
            </p>

            <div className="flex justify-end border-t border-border pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-full border border-border bg-surface-elevated px-5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover"
              >
                Close
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </section>
  );
}
