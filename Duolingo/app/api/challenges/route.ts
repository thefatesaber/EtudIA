import { NextResponse } from "next/server";
import { fetchMutation, fetchQuery } from "convex/nextjs";
import { internal } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { isAdmin } from "@/lib/admin";

export const GET = async () => {
  if (!isAdmin()) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const data = await fetchQuery(internal.admin.listChallenges, {});

  return NextResponse.json(data);
};

export const POST = async (req: Request) => {
  if (!isAdmin()) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const body = await req.json();

  const data = await fetchMutation(internal.admin.createChallenge, {
    lessonId: body.lessonId as Id<"lessons">,
    type: body.type,
    question: body.question,
    order: body.order,
  });

  return NextResponse.json(data);
};
