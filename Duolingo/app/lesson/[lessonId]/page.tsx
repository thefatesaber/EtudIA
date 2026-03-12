"use client";

import { redirect } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

import { Quiz } from "../quiz";

type Props = {
  params: {
    lessonId: string;
  };
};

const LessonIdPage = ({ params }: Props) => {
  const lesson = useQuery(api.learn.getLesson, {
    lessonId: params.lessonId as Id<"lessons">,
  });
  const userProgress = useQuery(api.userProgress.get);
  const userSubscription = useQuery(api.learn.getUserSubscription);

  if (lesson === undefined || userProgress === undefined) {
    return null; // loading
  }

  if (!lesson || !userProgress) {
    redirect("/learn");
    return null;
  }

  const initialPercentage =
    lesson.challenges.filter((challenge) => challenge.completed).length /
    lesson.challenges.length *
    100;

  return (
    <Quiz
      initialLessonId={lesson._id as unknown as number}
      initialLessonChallenges={lesson.challenges as any}
      initialHearts={userProgress.hearts}
      initialPercentage={initialPercentage}
      userSubscription={userSubscription}
    />
  );
};

export default LessonIdPage;
