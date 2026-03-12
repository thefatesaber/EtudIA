import { query } from "./_generated/server"
import { v } from "convex/values"

export const getByUnit = query({
  args: { unitId: v.id("units") },
  handler: async (ctx, { unitId }) => {
    return ctx.db
      .query("lessons")
      .withIndex("by_unit", (q) => q.eq("unitId", unitId))
      .collect()
  },
})

export const get = query({
  args: { lessonId: v.id("lessons") },
  handler: async (ctx, { lessonId }) => {
    return ctx.db.get(lessonId)
  },
})
