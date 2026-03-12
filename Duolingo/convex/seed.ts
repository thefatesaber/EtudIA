import { mutation } from "./_generated/server"

/**
 * Run this once from the Convex dashboard (Functions > seed > seedAll) to
 * populate the database with starter courses, units, lessons and challenges.
 *
 * It is idempotent: if courses already exist it does nothing.
 */
export const seedAll = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("courses").first()
    if (existing) return { message: "Already seeded – skipping." }

    // ── Courses ────────────────────────────────────────────────────────────
    const esId = await ctx.db.insert("courses", { title: "Espagnol", imageSrc: "/es.svg" })
    const frId = await ctx.db.insert("courses", { title: "Français", imageSrc: "/fr.svg" })
    const itId = await ctx.db.insert("courses", { title: "Italien", imageSrc: "/it.svg" })
    const jpId = await ctx.db.insert("courses", { title: "Japonais", imageSrc: "/jp.svg" })
    const hrId = await ctx.db.insert("courses", { title: "Croate",  imageSrc: "/hr.svg" })

    // ── Spanish – Unité 1 ──────────────────────────────────────────────────
    const esU1 = await ctx.db.insert("units", {
      title: "Unité 1",
      description: "Apprenez les bases de l'espagnol",
      courseId: esId,
      order: 1,
    })

    const esL1 = await ctx.db.insert("lessons", { title: "Noms", unitId: esU1, order: 1 })
    const esL2 = await ctx.db.insert("lessons", { title: "Verbes", unitId: esU1, order: 2 })
    const esL3 = await ctx.db.insert("lessons", { title: "Phrases", unitId: esU1, order: 3 })
    const esL4 = await ctx.db.insert("lessons", { title: "Dialogue", unitId: esU1, order: 4 })

    // Lesson 1 – Noms
    const esC1 = await ctx.db.insert("challenges", {
      lessonId: esL1, type: "SELECT", question: "Lequel de ces mots signifie « homme » ?", order: 1,
    })
    await ctx.db.insert("challengeOptions", { challengeId: esC1, text: "el hombre", correct: true,  imageSrc: "/man.svg",   audioSrc: "/es_man.mp3" })
    await ctx.db.insert("challengeOptions", { challengeId: esC1, text: "la mujer",  correct: false, imageSrc: "/woman.svg", audioSrc: "/es_woman.mp3" })
    await ctx.db.insert("challengeOptions", { challengeId: esC1, text: "el robot",  correct: false, imageSrc: "/robot.svg", audioSrc: "/es_robot.mp3" })

    const esC2 = await ctx.db.insert("challenges", {
      lessonId: esL1, type: "SELECT", question: "Lequel de ces mots signifie « femme » ?", order: 2,
    })
    await ctx.db.insert("challengeOptions", { challengeId: esC2, text: "la mujer",  correct: true,  imageSrc: "/woman.svg", audioSrc: "/es_woman.mp3" })
    await ctx.db.insert("challengeOptions", { challengeId: esC2, text: "el chico",  correct: false, imageSrc: "/boy.svg",   audioSrc: "/es_boy.mp3" })
    await ctx.db.insert("challengeOptions", { challengeId: esC2, text: "el zombie", correct: false, imageSrc: "/zombie.svg",audioSrc: "/es_zombie.mp3" })

    const esC3 = await ctx.db.insert("challenges", {
      lessonId: esL1, type: "ASSIST", question: "« el robot »", order: 3,
    })
    await ctx.db.insert("challengeOptions", { challengeId: esC3, text: "le robot",   correct: true })
    await ctx.db.insert("challengeOptions", { challengeId: esC3, text: "l'homme",    correct: false })
    await ctx.db.insert("challengeOptions", { challengeId: esC3, text: "la fille",   correct: false })

    const esC4 = await ctx.db.insert("challenges", {
      lessonId: esL1, type: "SELECT", question: "Lequel de ces mots signifie « garçon » ?", order: 4,
    })
    await ctx.db.insert("challengeOptions", { challengeId: esC4, text: "el chico",  correct: true,  imageSrc: "/boy.svg",   audioSrc: "/es_boy.mp3" })
    await ctx.db.insert("challengeOptions", { challengeId: esC4, text: "la chica",  correct: false, imageSrc: "/girl.svg",  audioSrc: "/es_girl.mp3" })
    await ctx.db.insert("challengeOptions", { challengeId: esC4, text: "el zombie", correct: false, imageSrc: "/zombie.svg",audioSrc: "/es_zombie.mp3" })

    // Lesson 2 – Verbes
    const esC5 = await ctx.db.insert("challenges", {
      lessonId: esL2, type: "ASSIST", question: "« la mujer bebe agua »", order: 1,
    })
    await ctx.db.insert("challengeOptions", { challengeId: esC5, text: "la femme boit de l'eau", correct: true })
    await ctx.db.insert("challengeOptions", { challengeId: esC5, text: "la femme mange du pain",  correct: false })
    await ctx.db.insert("challengeOptions", { challengeId: esC5, text: "l'homme boit du café",    correct: false })

    const esC6 = await ctx.db.insert("challenges", {
      lessonId: esL2, type: "SELECT", question: "Comment dit-on « manger » en espagnol ?", order: 2,
    })
    await ctx.db.insert("challengeOptions", { challengeId: esC6, text: "comer",  correct: true })
    await ctx.db.insert("challengeOptions", { challengeId: esC6, text: "beber",  correct: false })
    await ctx.db.insert("challengeOptions", { challengeId: esC6, text: "dormir", correct: false })

    // Lesson 3 – Phrases
    const esC7 = await ctx.db.insert("challenges", {
      lessonId: esL3, type: "ASSIST", question: "« ¿Cómo te llamas? »", order: 1,
    })
    await ctx.db.insert("challengeOptions", { challengeId: esC7, text: "Comment t'appelles-tu ?", correct: true })
    await ctx.db.insert("challengeOptions", { challengeId: esC7, text: "Comment vas-tu ?",         correct: false })
    await ctx.db.insert("challengeOptions", { challengeId: esC7, text: "D'où viens-tu ?",          correct: false })

    const esC8 = await ctx.db.insert("challenges", {
      lessonId: esL3, type: "ASSIST", question: "« Buenos días »", order: 2,
    })
    await ctx.db.insert("challengeOptions", { challengeId: esC8, text: "Bonjour (matin)", correct: true })
    await ctx.db.insert("challengeOptions", { challengeId: esC8, text: "Bonne nuit",      correct: false })
    await ctx.db.insert("challengeOptions", { challengeId: esC8, text: "Bonsoir",         correct: false })

    // Lesson 4 – Dialogue
    const esC9 = await ctx.db.insert("challenges", {
      lessonId: esL4, type: "SELECT", question: "Comment répondre à « ¿Cómo estás? » ?", order: 1,
    })
    await ctx.db.insert("challengeOptions", { challengeId: esC9, text: "Estoy bien, gracias", correct: true })
    await ctx.db.insert("challengeOptions", { challengeId: esC9, text: "Me llamo Juan",        correct: false })
    await ctx.db.insert("challengeOptions", { challengeId: esC9, text: "Hasta luego",          correct: false })

    // ── French ─────────────────────────────────────────────────────────────
    const frU1 = await ctx.db.insert("units", {
      title: "Unité 1",
      description: "Les bases du français",
      courseId: frId,
      order: 1,
    })
    const frL1 = await ctx.db.insert("lessons", { title: "Salutations", unitId: frU1, order: 1 })

    const frC1 = await ctx.db.insert("challenges", {
      lessonId: frL1, type: "ASSIST", question: "« Bonjour »", order: 1,
    })
    await ctx.db.insert("challengeOptions", { challengeId: frC1, text: "Hello",    correct: true })
    await ctx.db.insert("challengeOptions", { challengeId: frC1, text: "Goodbye",  correct: false })
    await ctx.db.insert("challengeOptions", { challengeId: frC1, text: "Thank you",correct: false })

    // ── Italian ────────────────────────────────────────────────────────────
    const itU1 = await ctx.db.insert("units", {
      title: "Unità 1",
      description: "Le basi dell'italiano",
      courseId: itId,
      order: 1,
    })
    const itL1 = await ctx.db.insert("lessons", { title: "Saluti", unitId: itU1, order: 1 })

    const itC1 = await ctx.db.insert("challenges", {
      lessonId: itL1, type: "ASSIST", question: "« Ciao »", order: 1,
    })
    await ctx.db.insert("challengeOptions", { challengeId: itC1, text: "Salut",   correct: true })
    await ctx.db.insert("challengeOptions", { challengeId: itC1, text: "Au revoir",correct: false })
    await ctx.db.insert("challengeOptions", { challengeId: itC1, text: "Merci",   correct: false })

    // ── Japanese ───────────────────────────────────────────────────────────
    const jpU1 = await ctx.db.insert("units", {
      title: "ユニット 1",
      description: "日本語の基礎",
      courseId: jpId,
      order: 1,
    })
    const jpL1 = await ctx.db.insert("lessons", { title: "あいさつ", unitId: jpU1, order: 1 })

    const jpC1 = await ctx.db.insert("challenges", {
      lessonId: jpL1, type: "ASSIST", question: "「こんにちは」", order: 1,
    })
    await ctx.db.insert("challengeOptions", { challengeId: jpC1, text: "Bonjour",   correct: true })
    await ctx.db.insert("challengeOptions", { challengeId: jpC1, text: "Bonsoir",   correct: false })
    await ctx.db.insert("challengeOptions", { challengeId: jpC1, text: "Au revoir", correct: false })

    // ── Croatian ───────────────────────────────────────────────────────────
    const hrU1 = await ctx.db.insert("units", {
      title: "Jedinica 1",
      description: "Osnove hrvatskog",
      courseId: hrId,
      order: 1,
    })
    const hrL1 = await ctx.db.insert("lessons", { title: "Pozdravi", unitId: hrU1, order: 1 })

    const hrC1 = await ctx.db.insert("challenges", {
      lessonId: hrL1, type: "ASSIST", question: "« Zdravo »", order: 1,
    })
    await ctx.db.insert("challengeOptions", { challengeId: hrC1, text: "Bonjour",   correct: true })
    await ctx.db.insert("challengeOptions", { challengeId: hrC1, text: "Bonsoir",   correct: false })
    await ctx.db.insert("challengeOptions", { challengeId: hrC1, text: "Au revoir", correct: false })

    return { message: "Seed terminé avec succès !" }
  },
})
