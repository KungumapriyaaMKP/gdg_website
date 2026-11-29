"use server";

import { submitJoinRequest as submitJoinRequestService } from "@/lib/services/join-requests";
import type { Database } from "@/types/database";

export async function submitJoinRequestAction(
  data: Database["public"]["Tables"]["join_requests"]["Insert"]
) {
  return await submitJoinRequestService(data);
}
