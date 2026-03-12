import { query } from "./_generated/server"
import { v } from "convex/values"

/**
 * Returns all units for the user's active course, with each lesson annotated
 * with a `completed` boolean (true when all of its challenges are completed by
 * the current user).
 */
export const getUnitsWithProgress = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return []

    // Get user progress to find active course
    const userProgress = await ctx.db
      .query("userProgress")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .first()

    if (!userProgress?.activeCourseId) return []

    // Get all units for the active course, sorted by order
    const units = await ctx.db
      .query("units")
      .withIndex("by_course", (q) => q.eq("courseId", userProgress.activeCourseId!))
      .collect()

    units.sort((a, b) => a.order - b.order)

    // For each unit, get its lessons and their completion status
    const unitsWithLessons = await Promise.all(
      units.map(async (unit) => {
        const lessons = await ctx.db
          .query("lessons")
          .withIndex("by_unit", (q) => q.eq("unitId", unit._id))
          .collect()

        lessons.sort((a, b) => a.order - b.order)

        const lessonsWithCompletion = await Promise.all(
          lessons.map(async (lesson) => {
            const challenges = await ctx.db
              .query("challenges")
              .withIndex("by_lesson", (q) => q.eq("lessonId", lesson._id))
              .collect()

            if (challenges.length === 0) {
              return { ...lesson, id: lesson._id, completed: false }
            }

            const allCompleted = await Promise.all(
              challenges.map(async (challenge) => {
                const progress = await ctx.db
                  .query("challengeProgress")
                  .withIndex("by_user_challenge", (q) =>
                    q.eq("userId", identity.subject).eq("challengeId", challenge._id),
                  )
                  .first()
                return progress?.completed === true
              }),
            )

            return {
              ...lesson,
              id: lesson._id,
              completed: allCompleted.every(Boolean),
            }
          }),
        )

        return { ...unit, id: unit._id, lessons: lessonsWithCompletion }
      }),
    )

    return unitsWithLessons
  },
})

/**
 * Returns the first uncompleted lesson (and its unit) in the active course.
 */
export const getCourseProgress = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return null

    const userProgress = await ctx.db
      .query("userProgress")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .first()

    if (!userProgress?.activeCourseId) return null

    const units = await ctx.db
      .query("units")
      .withIndex("by_course", (q) => q.eq("courseId", userProgress.activeCourseId!))
      .collect()

    units.sort((a, b) => a.order - b.order)

    for (const unit of units) {
      const lessons = await ctx.db
        .query("lessons")
        .withIndex("by_unit", (q) => q.eq("unitId", unit._id))
        .collect()

      lessons.sort((a, b) => a.order - b.order)

      for (const lesson of lessons) {
        const challenges = await ctx.db
          .query("challenges")
          .withIndex("by_lesson", (q) => q.eq("lessonId", lesson._id))
          .collect()

        const isIncomplete = await Promise.any(
          challenges.map(async (challenge) => {
            const progress = await ctx.db
              .query("challengeProgress")
              .withIndex("by_user_challenge", (q) =>
                q.eq("userId", identity.subject).eq("challengeId", challenge._id),
              )
              .first()
            if (!progress || !progress.completed) return true
            throw new Error("completed")
          }),
        ).catch(() => false)

        if (isIncomplete || challenges.length === 0) {
          return {
            activeLesson: { ...lesson, id: lesson._id, unit: { ...unit, id: unit._id } },
            activeLessonId: lesson._id,
          }
        }
      }
    }

    return { activeLesson: undefined, activeLessonId: undefined }
  },
})

/**
 * Returns the active lesson with all challenges + options + user progress,
 * for use in the lesson page.
 */
export const getLesson = query({
  args: { lessonId: v.optional(v.id("lessons")) },
  handler: async (ctx, { lessonId }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return null

    let targetLessonId = lessonId

    if (!targetLessonId) {
      // Fall back to the first uncompleted lesson
      const userProgress = await ctx.db
        .query("userProgress")
        .withIndex("by_user", (q) => q.eq("userId", identity.subject))
        .first()

      if (!userProgress?.activeCourseId) return null

      const units = await ctx.db
        .query("units")
        .withIndex("by_course", (q) => q.eq("courseId", userProgress.activeCourseId!))
        .collect()

      units.sort((a, b) => a.order - b.order)

      outer: for (const unit of units) {
        const lessons = await ctx.db
          .query("lessons")
          .withIndex("by_unit", (q) => q.eq("unitId", unit._id))
          .collect()

        lessons.sort((a, b) => a.order - b.order)

        for (const lesson of lessons) {
          const challenges = await ctx.db
            .query("challenges")
            .withIndex("by_lesson", (q) => q.eq("lessonId", lesson._id))
            .collect()

          for (const challenge of challenges) {
            const progress = await ctx.db
              .query("challengeProgress")
              .withIndex("by_user_challenge", (q) =>
                q.eq("userId", identity.subject).eq("challengeId", challenge._id),
              )
              .first()
            if (!progress || !progress.completed) {
              targetLessonId = lesson._id
              break outer
            }
          }
        }
      }
    }

    if (!targetLessonId) return null

    const lesson = await ctx.db.get(targetLessonId)
    if (!lesson) return null

    const challenges = await ctx.db
      .query("challenges")
      .withIndex("by_lesson", (q) => q.eq("lessonId", targetLessonId!))
      .collect()

    challenges.sort((a, b) => a.order - b.order)

    const challengesWithDetails = await Promise.all(
      challenges.map(async (challenge) => {
        const options = await ctx.db
          .query("challengeOptions")
          .withIndex("by_challenge", (q) => q.eq("challengeId", challenge._id))
          .collect()

        const progress = await ctx.db
          .query("challengeProgress")
          .withIndex("by_user_challenge", (q) =>
            q.eq("userId", identity.subject).eq("challengeId", challenge._id),
          )
          .first()

        return {
          ...challenge,
          id: challenge._id,
          completed: progress?.completed === true,
          challengeOptions: options.map((o) => ({ ...o, id: o._id })),
        }
      }),
    )

    return { ...lesson, id: lesson._id, challenges: challengesWithDetails }
  },
})

/**
 * Returns percentage of the current active lesson that is completed.
 */
export const getLessonPercentage = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return 0

    // Get user progress
    const userProgress = await ctx.db
      .query("userProgress")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .first()

    if (!userProgress?.activeCourseId) return 0

    const units = await ctx.db
      .query("units")
      .withIndex("by_course", (q) => q.eq("courseId", userProgress.activeCourseId!))
      .collect()

    units.sort((a, b) => a.order - b.order)

    let activeLessonId = null

    outer: for (const unit of units) {
      const lessons = await ctx.db
        .query("lessons")
        .withIndex("by_unit", (q) => q.eq("unitId", unit._id))
        .collect()

      lessons.sort((a, b) => a.order - b.order)

      for (const lesson of lessons) {
        const challenges = await ctx.db
          .query("challenges")
          .withIndex("by_lesson", (q) => q.eq("lessonId", lesson._id))
          .collect()

        for (const challenge of challenges) {
          const progress = await ctx.db
            .query("challengeProgress")
            .withIndex("by_user_challenge", (q) =>
              q.eq("userId", identity.subject).eq("challengeId", challenge._id),
            )
            .first()
          if (!progress || !progress.completed) {
            activeLessonId = lesson._id
            break outer
          }
        }
      }
    }

    if (!activeLessonId) return 0

    const challenges = await ctx.db
      .query("challenges")
      .withIndex("by_lesson", (q) => q.eq("lessonId", activeLessonId))
      .collect()

    if (challenges.length === 0) return 0

    const completedCount = (
      await Promise.all(
        challenges.map(async (challenge) => {
          const progress = await ctx.db
            .query("challengeProgress")
            .withIndex("by_user_challenge", (q) =>
              q.eq("userId", identity.subject).eq("challengeId", challenge._id),
            )
            .first()
          return progress?.completed === true
        }),
      )
    ).filter(Boolean).length

    return Math.round((completedCount / challenges.length) * 100)
  },
})

/**
 * Returns the user's active course with all data needed for the learn page.
 */
export const getActiveCourse = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return null

    const userProgress = await ctx.db
      .query("userProgress")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .first()

    if (!userProgress?.activeCourseId) return null

    return ctx.db.get(userProgress.activeCourseId)
  },
})

/**
 * Returns the user's subscription with isActive flag.
 */
export const getUserSubscription = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return null

    const sub = await ctx.db
      .query("userSubscription")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .first()

    if (!sub) return null

    const DAY_IN_MS = 86_400_000
    const isActive = sub.stripePriceId && sub.stripeCurrentPeriodEnd + DAY_IN_MS > Date.now()

    return { ...sub, isActive: !!isActive }
  },
})
