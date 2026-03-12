"use client";

import { redirect } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

import { Promo } from "@/components/promo";
import { Quests } from "@/components/quests";
import { FeedWrapper } from "@/components/feed-wrapper";
import { UserProgress } from "@/components/user-progress";
import { StickyWrapper } from "@/components/sticky-wrapper";

import { Unit } from "./unit";
import { Header } from "./header";

const LearnPage = () => {
  const userProgress = useQuery(api.userProgress.get);
  const units = useQuery(api.learn.getUnitsWithProgress) ?? [];
  const courseProgress = useQuery(api.learn.getCourseProgress);
  const lessonPercentage = useQuery(api.learn.getLessonPercentage) ?? 0;
  const userSubscription = useQuery(api.learn.getUserSubscription);
  const activeCourse = useQuery(api.learn.getActiveCourse);

  if (
    userProgress === undefined ||
    courseProgress === undefined ||
    activeCourse === undefined
  ) {
    return null; // loading
  }

  if (!userProgress || !activeCourse) {
    redirect("/courses");
    return null;
  }

  if (!courseProgress) {
    redirect("/courses");
    return null;
  }

  const isPro = !!userSubscription?.isActive;

  return (
    <div className="flex flex-row-reverse gap-[48px] px-6">
      <StickyWrapper>
        <UserProgress
          activeCourse={activeCourse}
          hearts={userProgress.hearts}
          points={userProgress.points}
          hasActiveSubscription={isPro}
        />
        {!isPro && (
          <Promo />
        )}
        <Quests points={userProgress.points} />
      </StickyWrapper>
      <FeedWrapper>
        <Header title={activeCourse.title} />
        {units.map((unit) => (
          <div key={unit._id} className="mb-10">
            <Unit
              id={unit._id}
              order={unit.order}
              description={unit.description}
              title={unit.title}
              lessons={unit.lessons}
              activeLesson={courseProgress.activeLesson}
              activeLessonPercentage={lessonPercentage}
            />
          </div>
        ))}
      </FeedWrapper>
    </div>
  );
};

export default LearnPage;
