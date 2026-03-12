import { mutation, query } from "./_generated/server"
import { v } from "convex/values"

/**
 * Called when the user selects a course from the courses page.
 * Creates or updates the userProgress record with the given activeCourseId.
 */
export const upsertUserProgress = mutation({
  args: { activeCourseId: v.id("courses") },
  handler: async (ctx, { activeCourseId }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Unauthorized")

    // Verify course exists and has content
    const course = await ctx.db.get(activeCourseId)
    if (!course) throw new Error("Course not found")

    const existing = await ctx.db
      .query("userProgress")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .first()

    if (existing) {
      await ctx.db.patch(existing._id, {
        activeCourseId,
        userName: identity.name ?? existing.userName,
        userImageSrc: (identity as any).pictureUrl ?? existing.userImageSrc,
      })
    } else {
      await ctx.db.insert("userProgress", {
        userId: identity.subject,
        activeCourseId,
        userName: identity.name ?? "User",
        userImageSrc: (identity as any).pictureUrl ?? "/mascot.svg",
        hearts: 5,
        points: 0,
      })
    }
  },
})

/**
 * Reduces the user's hearts by 1 (on wrong answer).
 * Returns error strings for special cases the client handles.
 */
export const reduceHearts = mutation({
  args: { challengeId: v.id("challenges") },
  handler: async (ctx, { challengeId }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Unauthorized")

    const userProgress = await ctx.db
      .query("userProgress")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .first()

    const userSubscription = await ctx.db
      .query("userSubscription")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .first()

    // Check if user has active subscription
    const DAY_IN_MS = 86_400_000
    const isActive =
      userSubscription &&
      userSubscription.stripePriceId &&
      userSubscription.stripeCurrentPeriodEnd + DAY_IN_MS > Date.now()

    if (isActive) {
      return { error: "subscription" }
    }

    // Check if this is a practice (challenge already completed before)
    const existingProgress = await ctx.db
      .query("challengeProgress")
      .withIndex("by_user_challenge", (q) =>
        q.eq("userId", identity.subject).eq("challengeId", challengeId),
      )
      .first()

    if (existingProgress) {
      return { error: "practice" }
    }

    if (!userProgress) throw new Error("User progress not found")

    if (userProgress.hearts === 0) {
      return { error: "hearts" }
    }

    await ctx.db.patch(userProgress._id, {
      hearts: Math.max(userProgress.hearts - 1, 0),
    })

    return {}
  },
})

/**
 * Refills the user's hearts to 5 by spending POINTS_TO_REFILL points.
 */
export const refillHearts = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Unauthorized")

    const POINTS_TO_REFILL = 10

    const userProgress = await ctx.db
      .query("userProgress")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .first()

    if (!userProgress) throw new Error("User progress not found")
    if (userProgress.hearts === 5) throw new Error("Hearts are already full")
    if (userProgress.points < POINTS_TO_REFILL) throw new Error("Not enough points")

    await ctx.db.patch(userProgress._id, {
      hearts: 5,
      points: userProgress.points - POINTS_TO_REFILL,
    })
  },
})

/**
 * Marks a challenge as completed and awards points.
 * If it was already completed (practice mode), also restores 1 heart.
 */
export const upsertChallengeProgress = mutation({
  args: { challengeId: v.id("challenges") },
  handler: async (ctx, { challengeId }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Unauthorized")

    const userProgress = await ctx.db
      .query("userProgress")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .first()

    if (!userProgress) throw new Error("User progress not found")

    const userSubscription = await ctx.db
      .query("userSubscription")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .first()

    const DAY_IN_MS = 86_400_000
    const isActive =
      userSubscription &&
      userSubscription.stripePriceId &&
      userSubscription.stripeCurrentPeriodEnd + DAY_IN_MS > Date.now()

    const existingProgress = await ctx.db
      .query("challengeProgress")
      .withIndex("by_user_challenge", (q) =>
        q.eq("userId", identity.subject).eq("challengeId", challengeId),
      )
      .first()

    const isPractice = !!existingProgress

    if (userProgress.hearts === 0 && !isPractice && !isActive) {
      return { error: "hearts" }
    }

    if (isPractice) {
      await ctx.db.patch(existingProgress._id, { completed: true })
      await ctx.db.patch(userProgress._id, {
        hearts: Math.min(userProgress.hearts + 1, 5),
        points: userProgress.points + 10,
      })
    } else {
      await ctx.db.insert("challengeProgress", {
        userId: identity.subject,
        challengeId,
        completed: true,
      })
      await ctx.db.patch(userProgress._id, {
        points: userProgress.points + 10,
      })
    }

    return {}
  },
})
