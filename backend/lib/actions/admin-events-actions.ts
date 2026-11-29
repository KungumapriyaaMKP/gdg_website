"use server";

import { revalidatePath } from "next/cache";
import {
  createEvent as createEventService,
  updateEvent as updateEventService,
  deleteEvent as deleteEventService,
  type EventInsert,
  type EventUpdate,
} from "@/lib/services/events";
import {
  createSession as createSessionService,
  updateSession as updateSessionService,
  deleteSession as deleteSessionService,
  type SessionInsert,
  type SessionUpdate,
} from "@/lib/services/sessions";

export async function createEventAction(input: Omit<EventInsert, "created_by">) {
  const result = await createEventService(input);
  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath("/");
  return result;
}

export async function updateEventAction(id: string, updates: EventUpdate) {
  const result = await updateEventService(id, updates);
  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath(`/events/${updates.slug ?? ""}`);
  return result;
}

export async function deleteEventAction(id: string) {
  const result = await deleteEventService(id);
  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath("/");
  return result;
}

export async function createSessionAction(
  input: Omit<SessionInsert, "created_by"> & { meeting_url?: string | null }
) {
  const result = await createSessionService(input);
  revalidatePath("/admin/sessions");
  revalidatePath("/sessions");
  revalidatePath("/dashboard");
  return result;
}

export async function updateSessionAction(
  id: string,
  updates: SessionUpdate & { meeting_url?: string | null }
) {
  const result = await updateSessionService(id, updates);
  revalidatePath("/admin/sessions");
  revalidatePath("/sessions");
  revalidatePath(`/sessions/${updates.slug ?? ""}`);
  return result;
}

export async function deleteSessionAction(id: string) {
  const result = await deleteSessionService(id);
  revalidatePath("/admin/sessions");
  revalidatePath("/sessions");
  return result;
}
