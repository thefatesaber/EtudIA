import { NextResponse } from "next/server";
import { fetchMutation, fetchQuery } from "convex/nextjs";
import { internal } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { isAdmin } from "@/lib/admin";

export const GET = async () => {
  if (!isAdmin()) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const data = await fetchQuery(internal.admin.listChallengeOptions, {});

  return NextResponse.json(data);
};

export const POST = async (req: Request) => {
  if (!isAdmin()) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const body = await req.json();

  const data = await fetchMutation(internal.admin.createChallengeOption, {
    challengeId: body.challengeId as Id<"challenges">,
    text: body.text,
    correct: body.correct,
    imageSrc: body.imageSrc,
    audioSrc: body.audioSrc,
  });

  return NextResponse.json(data);
};
