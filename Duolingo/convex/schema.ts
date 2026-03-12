import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({
  courses: defineTable({
    title: v.string(),
    imageSrc: v.string(),
  }),

  units: defineTable({
    title: v.string(),
    description: v.string(),
    courseId: v.id("courses"),
    order: v.number(),
  }).index("by_course", ["courseId"]),

  lessons: defineTable({
    title: v.string(),
    unitId: v.id("units"),
    order: v.number(),
  }).index("by_unit", ["unitId"]),

  challenges: defineTable({
    lessonId: v.id("lessons"),
    type: v.union(v.literal("SELECT"), v.literal("ASSIST")),
    question: v.string(),
    order: v.number(),
  }).index("by_lesson", ["lessonId"]),

  challengeOptions: defineTable({
    challengeId: v.id("challenges"),
    text: v.string(),
    correct: v.boolean(),
    imageSrc: v.optional(v.string()),
    audioSrc: v.optional(v.string()),
  }).index("by_challenge", ["challengeId"]),

  challengeProgress: defineTable({
    userId: v.string(),
    challengeId: v.id("challenges"),
    completed: v.boolean(),
  })
    .index("by_user", ["userId"])
    .index("by_user_challenge", ["userId", "challengeId"]),

  userProgress: defineTable({
    userId: v.string(),
    userName: v.string(),
    userImageSrc: v.string(),
    activeCourseId: v.optional(v.id("courses")),
    hearts: v.number(),
    points: v.number(),
  }).index("by_user", ["userId"]),

  userSubscription: defineTable({
    userId: v.string(),
    stripeCustomerId: v.string(),
    stripeSubscriptionId: v.string(),
    stripePriceId: v.string(),
    stripeCurrentPeriodEnd: v.number(),
  }).index("by_user", ["userId"]),

  // Agenda
  agendaEvents: defineTable({
    userId: v.string(),
    title: v.string(),
    description: v.optional(v.string()),
    date: v.string(),
    time: v.optional(v.string()),
    type: v.union(
      v.literal("exam"),
      v.literal("assignment"),
      v.literal("study"),
      v.literal("reminder"),
      v.literal("other"),
    ),
    courseTitle: v.optional(v.string()),
    completed: v.boolean(),
  })
    .index("by_user", ["userId"])
    .index("by_user_date", ["userId", "date"]),
})
