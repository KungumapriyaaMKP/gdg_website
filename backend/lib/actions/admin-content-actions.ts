"use server";

import { revalidatePath } from "next/cache";
import {
  createDomain as createDomainService,
  updateDomain as updateDomainService,
  deleteDomain as deleteDomainService,
  syncOfficialDomains as syncOfficialDomainsService,
  type DomainInsert,
  type DomainUpdate,
} from "@/lib/services/domains";
import {
  createTeamMember as createTeamService,
  updateTeamMember as updateTeamService,
  deleteTeamMember as deleteTeamService,
  type TeamMemberInsert,
  type TeamMemberUpdate,
} from "@/lib/services/team";
import {
  createAchievement as createAchieveService,
  updateAchievement as updateAchieveService,
  deleteAchievement as deleteAchieveService,
  type AchievementInsert,
  type AchievementUpdate,
} from "@/lib/services/achievements";

// Domains
export async function createDomainAction(input: Omit<DomainInsert, "created_by">) {
  const result = await createDomainService(input);
  revalidatePath("/admin/domains");
  revalidatePath("/domains");
  return result;
}

export async function updateDomainAction(id: string, updates: DomainUpdate) {
  const result = await updateDomainService(id, updates);
  revalidatePath("/admin/domains");
  revalidatePath("/domains");
  return result;
}

export async function deleteDomainAction(id: string) {
  const result = await deleteDomainService(id);
  revalidatePath("/admin/domains");
  revalidatePath("/domains");
  return result;
}

export async function syncOfficialDomainsAction() {
  const result = await syncOfficialDomainsService();
  revalidatePath("/admin/domains");
  revalidatePath("/domains");
  return result;
}

// Team
export async function createTeamMemberAction(input: Omit<TeamMemberInsert, "created_by">) {
  const result = await createTeamService(input);
  revalidatePath("/admin/team");
  revalidatePath("/team");
  return result;
}

export async function updateTeamMemberAction(id: string, updates: TeamMemberUpdate) {
  const result = await updateTeamService(id, updates);
  revalidatePath("/admin/team");
  revalidatePath("/team");
  return result;
}

export async function deleteTeamMemberAction(id: string) {
  const result = await deleteTeamService(id);
  revalidatePath("/admin/team");
  revalidatePath("/team");
  return result;
}

// Achievements
export async function createAchievementAction(input: Omit<AchievementInsert, "created_by">) {
  const result = await createAchieveService(input);
  revalidatePath("/admin/achievements");
  revalidatePath("/achievements");
  return result;
}

export async function updateAchievementAction(id: string, updates: AchievementUpdate) {
  const result = await updateAchieveService(id, updates);
  revalidatePath("/admin/achievements");
  revalidatePath("/achievements");
  return result;
}

export async function deleteAchievementAction(id: string) {
  const result = await deleteAchieveService(id);
  revalidatePath("/admin/achievements");
  revalidatePath("/achievements");
  return result;
}
