"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";

export function EventsHero() {
  return (
    <section className="relative overflow-hidden pt-12 pb-16 md:pt-16 md:pb-24">
      {/* Decorative colored glow orbs inspired by Google palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-72 w-96 -translate-x-1/2 rounded-full bg-google-blue/15 blur-3xl dark:bg-google-blue/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -left-20 -z-10 h-64 w-64 rounded-full bg-google-yellow/15 blur-3xl dark:bg-google-yellow/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -right-20 -z-10 h-64 w-64 rounded-full bg-google-red/15 blur-3xl dark:bg-google-red/10"
      />

      <Container className="relative flex flex-col items-center text-center">
        {/* GDG SECE Identity Label */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 overflow-hidden rounded-lg border border-border/80 bg-surface/65 px-4 py-2 backdrop-blur-md shadow-soft"
        >
          <span className="font-display text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-foreground">
            GDG on Campus
          </span>
          <span aria-hidden="true" className="hidden h-3.5 w-px bg-border-strong sm:inline-block" />
          <span className="text-xs font-medium tracking-wide text-foreground-muted">
            Sri Eshwar College of Engineering
          </span>
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 grid h-[2px] grid-cols-4">
            <span className="bg-google-blue" />
            <span className="bg-google-red" />
            <span className="bg-google-yellow" />
            <span className="bg-google-green" />
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          className="mt-6 max-w-4xl font-display text-display-xl font-bold tracking-tight text-foreground sm:text-display-2xl"
        >
          Where Developers <span className="text-gradient-google">Come Together.</span>
        </motion.h1>

        {/* Supporting text */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="mt-6 max-w-2xl text-body-lg text-foreground-muted"
        >
          Discover workshops, hackathons, technical sessions and experiences that
          bring our developer community together.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
        >
          <Button href="#upcoming-events" size="lg" rightIcon={<ArrowRight className="size-4" />}>
            Explore Events
          </Button>
          <Button href="/join" size="lg" variant="outline">
            Join Community
          </Button>
        </motion.div>
      </Container>
    </section>
  );
}
