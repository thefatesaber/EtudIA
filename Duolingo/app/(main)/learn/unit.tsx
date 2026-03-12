import { UnitBanner } from "./unit-banner";
import { LessonButton } from "./lesson-button";

type LessonWithCompletion = {
  id: number | string;
  title: string;
  order: number;
  completed: boolean;
};

type ActiveLesson = {
  id: number | string;
  title: string;
  order: number;
  unit?: {
    id: number | string;
    title: string;
    description: string;
    order: number;
  };
} | undefined;

type Props = {
  id: number | string;
  order: number;
  title: string;
  description: string;
  lessons: LessonWithCompletion[];
  activeLesson: ActiveLesson;
  activeLessonPercentage: number;
};

export const Unit = ({
  id,
  order,
  title,
  description,
  lessons,
  activeLesson,
  activeLessonPercentage,
}: Props) => {
  return (
    <>
      <UnitBanner title={title} description={description} />
      <div className="flex items-center flex-col relative">
        {lessons.map((lesson, index) => {
          const isCurrent = lesson.id === activeLesson?.id;
          const isLocked = !lesson.completed && !isCurrent;

          return (
            <LessonButton
              key={lesson.id}
              id={lesson.id}
              index={index}
              totalCount={lessons.length - 1}
              current={isCurrent}
              locked={isLocked}
              percentage={activeLessonPercentage}
            />
          );
        })}
      </div>
    </>
  );
};
