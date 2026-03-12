"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

import { List } from "./list";

const CoursesPage = () => {
  const courses = useQuery(api.courses.list) ?? [];
  const userProgress = useQuery(api.userProgress.get);

  return (
    <div className="h-full max-w-[912px] px-3 mx-auto">
      <h1 className="text-2xl font-bold text-neutral-700">
        Language Courses
      </h1>
      <List
        courses={courses.map((c) => ({ id: c._id, title: c.title, imageSrc: c.imageSrc }))}
        activeCourseId={userProgress?.activeCourseId as string | undefined}
      />
    </div>
  );
};

export default CoursesPage;
