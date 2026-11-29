"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ExternalLink, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/shared/Button";
import { getEventRegistrationUrlAction } from "@/lib/actions/event-actions";

interface EventRegisterButtonProps {
  eventId: string;
  eventSlug: string;
  registrationStatus: string;
  hasRegistrationUrl: boolean;
  isAuthenticated: boolean;
  returnedFromLogin?: boolean;
}

export function EventRegisterButton({
  eventId,
  eventSlug,
  registrationStatus,
  hasRegistrationUrl,
  isAuthenticated,
  returnedFromLogin = false,
}: EventRegisterButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [unlockedUrl, setUnlockedUrl] = useState<string | null>(null);
  const [registeredConfirmed, setRegisteredConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const autoTriggeredRef = useRef(false);

  // Automatically continue registration when returning from unified login (?register=1)
  useEffect(() => {
    if (
      returnedFromLogin &&
      isAuthenticated &&
      !autoTriggeredRef.current &&
      registrationStatus === "open"
    ) {
      autoTriggeredRef.current = true;
      void (async () => {
        setLoading(true);
        setError(null);
        try {
          const res = await getEventRegistrationUrlAction(eventId);
          if (!res.success) {
            setError(res.error ?? "Unable to start event registration.");
          } else {
            if (res.recorded) setRegisteredConfirmed(true);
            if (res.registrationUrl) setUnlockedUrl(res.registrationUrl);
          }
        } catch {
          setError("Network error while verifying registration access.");
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [returnedFromLogin, isAuthenticated, registrationStatus, eventId]);

  const handleRegisterClick = async () => {
    if (!isAuthenticated) {
      const returnTo = `/events/${eventSlug}?register=1`;
      router.push(`/login?next=${encodeURIComponent(returnTo)}`);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await getEventRegistrationUrlAction(eventId);
      if (!res.success) {
        setError(res.error ?? "Unable to start event registration.");
      } else {
        if (res.recorded) setRegisteredConfirmed(true);
        if (res.registrationUrl) {
          setUnlockedUrl(res.registrationUrl);
          window.open(res.registrationUrl, "_blank", "noopener,noreferrer");
        } else if (!res.recorded) {
          setError("Registration link has not been configured by the organizers yet.");
        }
      }
    } catch {
      setError("Network error while verifying registration access.");
    } finally {
      setLoading(false);
    }
  };

  if (registrationStatus === "coming_soon") {
    return (
      <Button size="lg" fullWidth disabled>
        Registration Coming Soon
      </Button>
    );
  }

  if (registrationStatus !== "open") {
    return (
      <Button size="lg" fullWidth variant="outline" disabled>
        Registration Closed
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      {registeredConfirmed || (unlockedUrl && isAuthenticated) ? (
        <div className="flex items-center gap-2 rounded-lg border border-google-green/30 bg-google-green/10 p-2.5 text-[0.72rem] text-google-green">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>
            {unlockedUrl
              ? "Verified! Use the button below to complete the event form."
              : "You are registered for this event!"}
          </span>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-lg border border-google-red/30 bg-google-red/10 p-2.5 text-center text-[0.72rem] text-google-red">
          {error}
        </div>
      ) : null}

      {unlockedUrl ? (
        <Button
          href={unlockedUrl}
          external
          size="lg"
          fullWidth
          rightIcon={<ExternalLink className="size-4" />}
        >
          Continue to Registration Form
        </Button>
      ) : registeredConfirmed && !hasRegistrationUrl ? (
        <Button size="lg" fullWidth variant="outline" disabled>
          Registered
        </Button>
      ) : (
        <Button
          type="button"
          size="lg"
          fullWidth
          disabled={loading}
          onClick={handleRegisterClick}
          rightIcon={
            loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : isAuthenticated ? (
              <ExternalLink className="size-4" />
            ) : (
              <Lock className="size-4" />
            )
          }
        >
          {loading
            ? "Verifying Access..."
            : isAuthenticated
            ? "Register for Event"
            : "Sign in (@sece.ac.in) to Register"}
        </Button>
      )}
    </div>
  );
}
