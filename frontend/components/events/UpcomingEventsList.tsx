"use client";

import { useMemo, useState } from "react";
import { CalendarX, Search, SlidersHorizontal } from "lucide-react";
import { EventCard } from "@/components/events/EventCard";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { cn } from "@/lib/utils/cn";
import type { EventCategory, GDGEvent } from "@/types";

const ALL_CATEGORIES: Array<"All" | EventCategory> = [
  "All",
  "Workshops",
  "Hackathons",
  "Technical Sessions",
  "Industry Connect",
  "Community Meetups",
  "Competitions",
];

interface UpcomingEventsListProps {
  events: GDGEvent[];
}

export function UpcomingEventsList({ events }: UpcomingEventsListProps) {
  const [selectedCategory, setSelectedCategory] = useState<"All" | EventCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState<"all" | "this-month" | "next-month">("all");

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      // Category filter
      if (selectedCategory !== "All" && event.category !== selectedCategory) {
        return false;
      }

      // Search query filter (title, description, tags, venue)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = event.title.toLowerCase().includes(query);
        const matchesDesc = event.description.toLowerCase().includes(query);
        const matchesVenue = event.venue.toLowerCase().includes(query);
        const matchesTag = event.tags?.some((t) => t.toLowerCase().includes(query));
        if (!matchesTitle && !matchesDesc && !matchesVenue && !matchesTag) {
          return false;
        }
      }

      // Date range filter
      if (dateFilter !== "all") {
        const eventDateObj = new Date(event.eventDate);
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        if (dateFilter === "this-month") {
          if (
            eventDateObj.getMonth() !== currentMonth ||
            eventDateObj.getFullYear() !== currentYear
          ) {
            return false;
          }
        } else if (dateFilter === "next-month") {
          const nextMonth = (currentMonth + 1) % 12;
          const nextYear = currentMonth === 11 ? currentYear + 1 : currentYear;
          if (
            eventDateObj.getMonth() !== nextMonth ||
            eventDateObj.getFullYear() !== nextYear
          ) {
            return false;
          }
        }
      }

      return true;
    });
  }, [events, selectedCategory, searchQuery, dateFilter]);

  return (
    <section id="upcoming-events" className="scroll-mt-24 py-12 md:py-16">
      <Container className="flex flex-col gap-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Upcoming Calendar"
            title="Explore Upcoming Events"
            description="Hands-on experiences, workshops, and gatherings tailored for student developers."
            accent="blue"
          />
          <div className="font-mono text-xs text-foreground-subtle">
            Showing <span className="font-semibold text-foreground">{filteredEvents.length}</span> of {events.length} events
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface/70 p-4 backdrop-blur-md">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-foreground-subtle" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events by title, keyword, or venue..."
                className="w-full rounded-full border border-border bg-surface-elevated pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-foreground-subtle focus:border-google-blue focus:outline-none focus:ring-1 focus:ring-google-blue transition-colors"
              />
            </div>

            {/* Date filter toggle */}
            <div className="flex items-center gap-1.5 self-start sm:self-auto">
              <SlidersHorizontal className="size-4 text-foreground-subtle mr-1 hidden sm:inline" />
              {(["all", "this-month", "next-month"] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setDateFilter(filter)}
                  className={cn(
                    "rounded-full px-3 py-1.5 font-mono text-xs transition-colors",
                    dateFilter === filter
                      ? "bg-foreground text-background font-medium"
                      : "text-foreground-muted hover:bg-surface-hover hover:text-foreground"
                  )}
                >
                  {filter === "all" ? "All Dates" : filter === "this-month" ? "This Month" : "Next Month"}
                </button>
              ))}
            </div>
          </div>

          {/* Category Chips Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {ALL_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200",
                    active
                      ? "bg-google-blue text-white shadow-soft"
                      : "border border-border bg-surface text-foreground-muted hover:border-foreground-subtle hover:text-foreground"
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Events Grid */}
        {filteredEvents.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          /* Empty state */
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 px-4 text-center">
            <div className="rounded-full bg-surface-elevated p-4 text-foreground-subtle">
              <CalendarX className="size-8" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
              No matching events found
            </h3>
            <p className="mt-1.5 max-w-sm text-sm text-foreground-muted">
              Try adjusting your search query, clearing category filters, or checking back soon for new announcements.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
                setDateFilter("all");
              }}
              className="mt-5 rounded-full border border-border px-4 py-2 font-mono text-xs text-google-blue hover:bg-surface-hover transition-colors"
            >
              Reset all filters
            </button>
          </div>
        )}
      </Container>
    </section>
  );
}
