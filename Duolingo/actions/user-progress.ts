"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs";
import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

import { POINTS_TO_REFILL } from "@/constants";

export const reduceHearts = async (challengeId: number) => {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const result = await fetchMutation(api.userActions.reduceHearts, {
    challengeId: challengeId as unknown as Id<"challenges">,
  });

  revalidatePath("/shop");
  revalidatePath("/learn");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");

  return result;
};

export const refillHearts = async () => {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  await fetchMutation(api.userActions.refillHearts, {});

  revalidatePath("/shop");
  revalidatePath("/learn");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");
};
