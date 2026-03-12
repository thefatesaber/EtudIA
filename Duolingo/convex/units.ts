import { query } from "./_generated/server"
import { v } from "convex/values"

export const getByCourse = query({
  args: { courseId: v.id("courses") },
  handler: async (ctx, { courseId }) => {
    return ctx.db
      .query("units")
      .withIndex("by_course", (q) => q.eq("courseId", courseId))
      .collect()
  },
})
