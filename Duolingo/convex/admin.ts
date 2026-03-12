import { internalMutation, internalQuery } from "./_generated/server"
import { v } from "convex/values"

// ── Courses ────────────────────────────────────────────────────────────────

export const listCourses = internalQuery({
  args: {},
  handler: async (ctx) => ctx.db.query("courses").collect(),
})

export const getCourse = internalQuery({
  args: { id: v.id("courses") },
  handler: async (ctx, { id }) => ctx.db.get(id),
})

export const createCourse = internalMutation({
  args: { title: v.string(), imageSrc: v.string() },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("courses", args)
    return ctx.db.get(id)
  },
})

export const updateCourse = internalMutation({
  args: { id: v.id("courses"), title: v.optional(v.string()), imageSrc: v.optional(v.string()) },
  handler: async (ctx, { id, ...fields }) => {
    await ctx.db.patch(id, fields)
    return ctx.db.get(id)
  },
})

export const deleteCourse = internalMutation({
  args: { id: v.id("courses") },
  handler: async (ctx, { id }) => {
    const doc = await ctx.db.get(id)
    await ctx.db.delete(id)
    return doc
  },
})

// ── Units ──────────────────────────────────────────────────────────────────

export const listUnits = internalQuery({
  args: {},
  handler: async (ctx) => ctx.db.query("units").collect(),
})

export const getUnit = internalQuery({
  args: { id: v.id("units") },
  handler: async (ctx, { id }) => ctx.db.get(id),
})

export const createUnit = internalMutation({
  args: {
    title: v.string(),
    description: v.string(),
    courseId: v.id("courses"),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("units", args)
    return ctx.db.get(id)
  },
})

export const updateUnit = internalMutation({
  args: {
    id: v.id("units"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    courseId: v.optional(v.id("courses")),
    order: v.optional(v.number()),
  },
  handler: async (ctx, { id, ...fields }) => {
    await ctx.db.patch(id, fields)
    return ctx.db.get(id)
  },
})

export const deleteUnit = internalMutation({
  args: { id: v.id("units") },
  handler: async (ctx, { id }) => {
    const doc = await ctx.db.get(id)
    await ctx.db.delete(id)
    return doc
  },
})

// ── Lessons ────────────────────────────────────────────────────────────────

export const listLessons = internalQuery({
  args: {},
  handler: async (ctx) => ctx.db.query("lessons").collect(),
})

export const getLesson = internalQuery({
  args: { id: v.id("lessons") },
  handler: async (ctx, { id }) => ctx.db.get(id),
})

export const createLesson = internalMutation({
  args: {
    title: v.string(),
    unitId: v.id("units"),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("lessons", args)
    return ctx.db.get(id)
  },
})

export const updateLesson = internalMutation({
  args: {
    id: v.id("lessons"),
    title: v.optional(v.string()),
    unitId: v.optional(v.id("units")),
    order: v.optional(v.number()),
  },
  handler: async (ctx, { id, ...fields }) => {
    await ctx.db.patch(id, fields)
    return ctx.db.get(id)
  },
})

export const deleteLesson = internalMutation({
  args: { id: v.id("lessons") },
  handler: async (ctx, { id }) => {
    const doc = await ctx.db.get(id)
    await ctx.db.delete(id)
    return doc
  },
})

// ── Challenges ─────────────────────────────────────────────────────────────

export const listChallenges = internalQuery({
  args: {},
  handler: async (ctx) => ctx.db.query("challenges").collect(),
})

export const getChallenge = internalQuery({
  args: { id: v.id("challenges") },
  handler: async (ctx, { id }) => ctx.db.get(id),
})

export const createChallenge = internalMutation({
  args: {
    lessonId: v.id("lessons"),
    type: v.union(v.literal("SELECT"), v.literal("ASSIST")),
    question: v.string(),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("challenges", args)
    return ctx.db.get(id)
  },
})

export const updateChallenge = internalMutation({
  args: {
    id: v.id("challenges"),
    lessonId: v.optional(v.id("lessons")),
    type: v.optional(v.union(v.literal("SELECT"), v.literal("ASSIST"))),
    question: v.optional(v.string()),
    order: v.optional(v.number()),
  },
  handler: async (ctx, { id, ...fields }) => {
    await ctx.db.patch(id, fields)
    return ctx.db.get(id)
  },
})

export const deleteChallenge = internalMutation({
  args: { id: v.id("challenges") },
  handler: async (ctx, { id }) => {
    const doc = await ctx.db.get(id)
    await ctx.db.delete(id)
    return doc
  },
})

// ── Challenge Options ──────────────────────────────────────────────────────

export const listChallengeOptions = internalQuery({
  args: {},
  handler: async (ctx) => ctx.db.query("challengeOptions").collect(),
})

export const getChallengeOption = internalQuery({
  args: { id: v.id("challengeOptions") },
  handler: async (ctx, { id }) => ctx.db.get(id),
})

export const createChallengeOption = internalMutation({
  args: {
    challengeId: v.id("challenges"),
    text: v.string(),
    correct: v.boolean(),
    imageSrc: v.optional(v.string()),
    audioSrc: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("challengeOptions", args)
    return ctx.db.get(id)
  },
})

export const updateChallengeOption = internalMutation({
  args: {
    id: v.id("challengeOptions"),
    challengeId: v.optional(v.id("challenges")),
    text: v.optional(v.string()),
    correct: v.optional(v.boolean()),
    imageSrc: v.optional(v.string()),
    audioSrc: v.optional(v.string()),
  },
  handler: async (ctx, { id, ...fields }) => {
    await ctx.db.patch(id, fields)
    return ctx.db.get(id)
  },
})

export const deleteChallengeOption = internalMutation({
  args: { id: v.id("challengeOptions") },
  handler: async (ctx, { id }) => {
    const doc = await ctx.db.get(id)
    await ctx.db.delete(id)
    return doc
  },
})

// ── User Subscription (for Stripe webhook) ─────────────────────────────────

export const upsertUserSubscription = internalMutation({
  args: {
    userId: v.string(),
    stripeCustomerId: v.string(),
    stripeSubscriptionId: v.string(),
    stripePriceId: v.string(),
    stripeCurrentPeriodEnd: v.number(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("userSubscription")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first()
    if (existing) {
      await ctx.db.patch(existing._id, args)
    } else {
      await ctx.db.insert("userSubscription", args)
    }
  },
})

export const updateUserSubscriptionByStripeId = internalMutation({
  args: {
    stripeSubscriptionId: v.string(),
    stripePriceId: v.string(),
    stripeCurrentPeriodEnd: v.number(),
  },
  handler: async (ctx, { stripeSubscriptionId, stripePriceId, stripeCurrentPeriodEnd }) => {
    const all = await ctx.db.query("userSubscription").collect()
    const record = all.find((r) => r.stripeSubscriptionId === stripeSubscriptionId)
    if (record) {
      await ctx.db.patch(record._id, { stripePriceId, stripeCurrentPeriodEnd })
    }
  },
})
