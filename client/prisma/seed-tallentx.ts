import path from "node:path";
import { loadEnvConfig } from "@next/env";
loadEnvConfig(path.resolve(__dirname, ".."));

import bcrypt from "bcryptjs";

const BCRYPT_COST = 12;

async function seed() {
  const { prisma } = await import("../src/server/lib/prisma");
  console.log("🚀 Starting TallentX database seeding...");

  // 1. Clean up old personal and outdated email accounts if present
  await prisma.user.deleteMany({
    where: {
      email: {
        in: ["shripathibhat86@gmail.com", "customer@labelapsare.com", "admin@labelapsare.com"]
      }
    }
  }).catch(() => {});

  // 2. Seed or Update Admin User
  const adminPasswordHash = await bcrypt.hash("Admin@123", BCRYPT_COST);
  const admin = await prisma.user.upsert({
    where: { email: "admin@talentx.com" },
    update: {
      fullName: "TalentX Administrator",
      mobile: "9999000001",
      role: "ADMIN",
      isActive: true,
      passwordHash: adminPasswordHash,
    },
    create: {
      fullName: "TalentX Administrator",
      email: "admin@talentx.com",
      mobile: "9999000001",
      role: "ADMIN",
      isActive: true,
      passwordHash: adminPasswordHash,
    },
  });
  console.log(`✅ Admin account created/updated: ${admin.email}`);

  // 3. Seed or Update Student User
  const studentPasswordHash = await bcrypt.hash("Student@123", BCRYPT_COST);
  const student = await prisma.user.upsert({
    where: { email: "student@talentx.com" },
    update: {
      fullName: "Rahul Sharma",
      mobile: "9999000002",
      role: "STUDENT",
      isActive: true,
      passwordHash: studentPasswordHash,
    },
    create: {
      fullName: "Rahul Sharma",
      email: "student@talentx.com",
      mobile: "9999000002",
      role: "STUDENT",
      isActive: true,
      passwordHash: studentPasswordHash,
    },
  });

  // Seed Student Profile
  await prisma.studentProfile.upsert({
    where: { userId: student.id },
    update: {
      course: "B.Tech Computer Science & Engineering",
      department: "Computer Science",
      rollNumber: "TX2026CSE042",
      cgpa: 8.85,
      graduationYear: 2026,
      backlogs: 0,
      dob: new Date("2003-08-15"),
      bio: "Final year B.Tech student aiming for software engineering roles. Actively practicing full stack development, algorithms, and cognitive reasoning.",
    },
    create: {
      userId: student.id,
      course: "B.Tech Computer Science & Engineering",
      department: "Computer Science",
      rollNumber: "TX2026CSE042",
      cgpa: 8.85,
      graduationYear: 2026,
      backlogs: 0,
      dob: new Date("2003-08-15"),
      bio: "Final year B.Tech student aiming for software engineering roles. Actively practicing full stack development, algorithms, and cognitive reasoning.",
    },
  });
  console.log(`✅ Student account & profile created/updated: ${student.email}`);

  // 3. Learning Categories
  const generalSkillsCat = await prisma.learningCategory.upsert({
    where: { slug: "general-skills" },
    update: {
      name: "General Skills",
      moduleType: "GENERAL_SKILLS",
      icon: "Brain",
      description: "Foundational aptitude, logical reasoning and critical thinking assessments essential for campus placement screenings.",
      sortOrder: 1,
    },
    create: {
      name: "General Skills",
      slug: "general-skills",
      moduleType: "GENERAL_SKILLS",
      icon: "Brain",
      description: "Foundational aptitude, logical reasoning and critical thinking assessments essential for campus placement screenings.",
      sortOrder: 1,
    },
  });

  const technicalSkillsCat = await prisma.learningCategory.upsert({
    where: { slug: "technical-skills" },
    update: {
      name: "Technical Skills",
      moduleType: "TECHNICAL_SKILLS",
      icon: "Code",
      description: "Hands-on engineering tracks: Web Development, Python & Data Science, Database Management, and Cloud systems.",
      sortOrder: 2,
    },
    create: {
      name: "Technical Skills",
      slug: "technical-skills",
      moduleType: "TECHNICAL_SKILLS",
      icon: "Code",
      description: "Hands-on engineering tracks: Web Development, Python & Data Science, Database Management, and Cloud systems.",
      sortOrder: 2,
    },
  });

  const employabilitySkillsCat = await prisma.learningCategory.upsert({
    where: { slug: "employability-skills" },
    update: {
      name: "Employability Skills",
      moduleType: "EMPLOYABILITY_SKILLS",
      icon: "Briefcase",
      description: "Corporate readiness: Communication, Group Discussions, AI Interviews, Workplace Etiquette, and Leadership.",
      sortOrder: 3,
    },
    create: {
      name: "Employability Skills",
      slug: "employability-skills",
      moduleType: "EMPLOYABILITY_SKILLS",
      icon: "Briefcase",
      description: "Corporate readiness: Communication, Group Discussions, AI Interviews, Workplace Etiquette, and Leadership.",
      sortOrder: 3,
    },
  });

  // 4. Subcategories
  // General Skills Subcategories
  const subAptitude = await prisma.learningSubcategory.upsert({
    where: { slug: "aptitude" },
    update: { name: "Aptitude", categoryId: generalSkillsCat.id, icon: "Calculator", description: "Quantitative analysis, arithmetic, percentages, speed-time-distance and data interpretation.", sortOrder: 1 },
    create: { name: "Aptitude", slug: "aptitude", categoryId: generalSkillsCat.id, icon: "Calculator", description: "Quantitative analysis, arithmetic, percentages, speed-time-distance and data interpretation.", sortOrder: 1 },
  });

  const subLogical = await prisma.learningSubcategory.upsert({
    where: { slug: "logical-reasoning" },
    update: { name: "Logical Reasoning", categoryId: generalSkillsCat.id, icon: "Puzzle", description: "Deductive logic, pattern recognition, series completion, blood relations and syllogisms.", sortOrder: 2 },
    create: { name: "Logical Reasoning", slug: "logical-reasoning", categoryId: generalSkillsCat.id, icon: "Puzzle", description: "Deductive logic, pattern recognition, series completion, blood relations and syllogisms.", sortOrder: 2 },
  });

  const subCritical = await prisma.learningSubcategory.upsert({
    where: { slug: "critical-thinking" },
    update: { name: "Critical Thinking", categoryId: generalSkillsCat.id, icon: "Compass", description: "Advanced analytical assessments, evaluating arguments, assumption identification and fallacy detection.", sortOrder: 3 },
    create: { name: "Critical Thinking", slug: "critical-thinking", categoryId: generalSkillsCat.id, icon: "Compass", description: "Advanced analytical assessments, evaluating arguments, assumption identification and fallacy detection.", sortOrder: 3 },
  });

  // Technical Subcategories
  const subWebDev = await prisma.learningSubcategory.upsert({
    where: { slug: "web-development" },
    update: { name: "Full Stack Web Development", categoryId: technicalSkillsCat.id, icon: "Globe", description: "Modern React 19, Next.js, Node.js API development, TypeScript and database integration.", sortOrder: 1 },
    create: { name: "Full Stack Web Development", slug: "web-development", categoryId: technicalSkillsCat.id, icon: "Globe", description: "Modern React 19, Next.js, Node.js API development, TypeScript and database integration.", sortOrder: 1 },
  });

  const subPython = await prisma.learningSubcategory.upsert({
    where: { slug: "python-data-science" },
    update: { name: "Python & Data Science", categoryId: technicalSkillsCat.id, icon: "Terminal", description: "Python programming, NumPy, Pandas, exploratory data analysis and ML models.", sortOrder: 2 },
    create: { name: "Python & Data Science", slug: "python-data-science", categoryId: technicalSkillsCat.id, icon: "Terminal", description: "Python programming, NumPy, Pandas, exploratory data analysis and ML models.", sortOrder: 2 },
  });

  const subSql = await prisma.learningSubcategory.upsert({
    where: { slug: "database-sql" },
    update: { name: "Database Management & SQL", categoryId: technicalSkillsCat.id, icon: "Database", description: "Relational database schema design, complex joins, subqueries, indexing and ACID compliance.", sortOrder: 3 },
    create: { name: "Database Management & SQL", slug: "database-sql", categoryId: technicalSkillsCat.id, icon: "Database", description: "Relational database schema design, complex joins, subqueries, indexing and ACID compliance.", sortOrder: 3 },
  });

  // Employability Subcategories
  const subCommunication = await prisma.learningSubcategory.upsert({
    where: { slug: "communication-skills" },
    update: { name: "Communication Skills", categoryId: employabilitySkillsCat.id, icon: "MessageSquare", description: "Verbal clarity, corporate presentation skills, email communication, and professional articulation.", sortOrder: 1 },
    create: { name: "Communication Skills", slug: "communication-skills", categoryId: employabilitySkillsCat.id, icon: "MessageSquare", description: "Verbal clarity, corporate presentation skills, email communication, and professional articulation.", sortOrder: 1 },
  });

  const subInterviewPrep = await prisma.learningSubcategory.upsert({
    where: { slug: "interview-preparation" },
    update: { name: "Interview Preparation", categoryId: employabilitySkillsCat.id, icon: "UserCheck", description: "Behavioral questions, STAR technique, technical interview walkthroughs and common HR traps.", sortOrder: 2 },
    create: { name: "Interview Preparation", slug: "interview-preparation", categoryId: employabilitySkillsCat.id, icon: "UserCheck", description: "Behavioral questions, STAR technique, technical interview walkthroughs and common HR traps.", sortOrder: 2 },
  });

  const subGd = await prisma.learningSubcategory.upsert({
    where: { slug: "group-discussion" },
    update: { name: "Group Discussion", categoryId: employabilitySkillsCat.id, icon: "Users", description: "GD tactics, effective initiation, counter-arguments, body language and summarizing rounds.", sortOrder: 3 },
    create: { name: "Group Discussion", slug: "group-discussion", categoryId: employabilitySkillsCat.id, icon: "Users", description: "GD tactics, effective initiation, counter-arguments, body language and summarizing rounds.", sortOrder: 3 },
  });

  const subAiInterview = await prisma.learningSubcategory.upsert({
    where: { slug: "ai-interviews" },
    update: { name: "AI Interviews", categoryId: employabilitySkillsCat.id, icon: "Bot", description: "Automated video interview simulations, algorithmic speech analysis, eye contact and phrasing.", sortOrder: 4 },
    create: { name: "AI Interviews", slug: "ai-interviews", categoryId: employabilitySkillsCat.id, icon: "Bot", description: "Automated video interview simulations, algorithmic speech analysis, eye contact and phrasing.", sortOrder: 4 },
  });

  console.log("✅ Seeded categories and subcategories");

  // 5. Seed Training Videos
  const videos = [
    // Resume Builder videos
    {
      title: "Mastering the Modern Resume: Structure & Impact",
      description: "Learn how top recruiters scan resumes in 6 seconds and structure your sections for maximum impact.",
      videoUrl: "https://www.youtube.com/embed/BYUy1yvjHxE",
      thumbnailUrl: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=600&auto=format&fit=crop&q=80",
      duration: "14:20",
      moduleType: "RESUME_BUILDER" as const,
      sortOrder: 1,
    },
    {
      title: "ATS Optimization: Beating the Applicant Tracking System",
      description: "Step-by-step guidance on formatting, keyword mapping, font selections, and ATS compatibility checks.",
      videoUrl: "https://www.youtube.com/embed/Tt08KmFfIYQ",
      thumbnailUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&auto=format&fit=crop&q=80",
      duration: "18:45",
      moduleType: "RESUME_BUILDER" as const,
      sortOrder: 2,
    },
    {
      title: "Writing Action Verbs & Quantifiable Metric Bullets",
      description: "Transform passive responsibility statements into high-converting achievement bullets using the Google XYZ formula.",
      videoUrl: "https://www.youtube.com/embed/y8YH0Qbu5h4",
      thumbnailUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&auto=format&fit=crop&q=80",
      duration: "12:10",
      moduleType: "RESUME_BUILDER" as const,
      sortOrder: 3,
    },
    // General Skills videos
    {
      title: "Critical Thinking Masterclass: Syllogisms & Inferences",
      description: "Master inductive and deductive logic, syllogisms, and how to spot misleading arguments.",
      videoUrl: "https://www.youtube.com/embed/9oYJ5_3yRGo",
      thumbnailUrl: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80",
      duration: "16:15",
      moduleType: "GENERAL_SKILLS" as const,
      categoryId: generalSkillsCat.id,
      subcategoryId: subCritical.id,
      sortOrder: 1,
    },
    {
      title: "Quantitative Aptitude: Speed Math & Percentages",
      description: "High-speed mental math techniques for competitive placement screening tests.",
      videoUrl: "https://www.youtube.com/embed/U33zZ3xK_Zk",
      thumbnailUrl: "https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=600&auto=format&fit=crop&q=80",
      duration: "21:30",
      moduleType: "GENERAL_SKILLS" as const,
      categoryId: generalSkillsCat.id,
      subcategoryId: subAptitude.id,
      sortOrder: 2,
    },
    // Technical videos
    {
      title: "Full Stack Web Architecture in 2026",
      description: "Overview of Next.js App Router, Server Components, Route Handlers, and PostgreSQL.",
      videoUrl: "https://www.youtube.com/embed/wm5gMKuwSYk",
      thumbnailUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=80",
      duration: "25:40",
      moduleType: "TECHNICAL_SKILLS" as const,
      categoryId: technicalSkillsCat.id,
      subcategoryId: subWebDev.id,
      sortOrder: 1,
    },
    // Employability videos
    {
      title: "Acing the AI & Video Interview Round",
      description: "Learn how AI scoring systems rate your eye contact, voice cadence, sentiment, and structured answers.",
      videoUrl: "https://www.youtube.com/embed/1mHjMNZZvFo",
      thumbnailUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format&fit=crop&q=80",
      duration: "15:10",
      moduleType: "EMPLOYABILITY_SKILLS" as const,
      categoryId: employabilitySkillsCat.id,
      subcategoryId: subAiInterview.id,
      sortOrder: 1,
    },
  ];

  for (const v of videos) {
    const existing = await prisma.trainingVideo.findFirst({ where: { title: v.title } });
    if (!existing) {
      await prisma.trainingVideo.create({ data: v });
    }
  }
  console.log("✅ Seeded training videos");

  // 6. Seed Resume Templates
  const templates = [
    {
      title: "Modern Software Engineer Resume",
      description: "Single-column, high-ATS-scoring template optimized for backend, frontend, and full-stack campus placements.",
      category: "Technical",
      targetRole: "Software Engineer / Full Stack Developer",
      fileUrl: "/sample-resumes/software-engineer-resume.pdf",
      previewImageUrl: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=500&auto=format&fit=crop&q=80",
      downloadCount: 142,
    },
    {
      title: "Data Analyst & Business Intelligence Format",
      description: "Designed for data engineering and analytics roles. Prominently highlights Python, SQL, Tableau, and statistical models.",
      category: "Technical",
      targetRole: "Data Analyst / BI Engineer",
      fileUrl: "/sample-resumes/data-analyst-resume.pdf",
      previewImageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&auto=format&fit=crop&q=80",
      downloadCount: 98,
    },
    {
      title: "Management & Business Trainee Resume",
      description: "Professional corporate layout for MBA, BBA, and management campus hiring rounds.",
      category: "Management",
      targetRole: "Management Trainee / Business Analyst",
      fileUrl: "/sample-resumes/management-trainee-resume.pdf",
      previewImageUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=500&auto=format&fit=crop&q=80",
      downloadCount: 76,
    },
    {
      title: "Campus Fresher Standard Format",
      description: "Clean academic-first layout for entry-level university graduates highlighting coursework, mini-projects, and certifications.",
      category: "Fresher",
      targetRole: "Entry Level Graduate Trainee",
      fileUrl: "/sample-resumes/fresher-standard-resume.pdf",
      previewImageUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=500&auto=format&fit=crop&q=80",
      downloadCount: 230,
    },
  ];

  for (const t of templates) {
    const existing = await prisma.resumeTemplate.findFirst({ where: { title: t.title } });
    if (!existing) {
      await prisma.resumeTemplate.create({ data: t });
    }
  }
  console.log("✅ Seeded resume templates");

  // 7. Seed Learning Materials
  const materials = [
    {
      title: "Critical Thinking & Cognitive Reasoning Guide",
      description: "Comprehensive PDF handbook covering syllogistic reasoning, identifying fallacies, and decision models.",
      fileUrl: "/sample-resumes/critical-thinking-guide.pdf",
      fileType: "PDF",
      fileSize: "2.4 MB",
      moduleType: "GENERAL_SKILLS" as const,
      categoryId: generalSkillsCat.id,
      subcategoryId: subCritical.id,
      downloadCount: 185,
    },
    {
      title: "Quantitative Aptitude Formulas & Shortcut Cheat Sheet",
      description: "Quick revision formula sheet for time & work, permutations, probability, and percentages.",
      fileUrl: "/sample-resumes/aptitude-formula-sheet.pdf",
      fileType: "PDF",
      fileSize: "1.8 MB",
      moduleType: "GENERAL_SKILLS" as const,
      categoryId: generalSkillsCat.id,
      subcategoryId: subAptitude.id,
      downloadCount: 310,
    },
    {
      title: "Full Stack Interview Handbook & System Design Primer",
      description: "Top 100 web development technical interview questions with code examples and architecture patterns.",
      fileUrl: "/sample-resumes/fullstack-handbook.pdf",
      fileType: "PDF",
      fileSize: "4.2 MB",
      moduleType: "TECHNICAL_SKILLS" as const,
      categoryId: technicalSkillsCat.id,
      subcategoryId: subWebDev.id,
      downloadCount: 220,
    },
    {
      title: "Corporate Communication & Group Discussion Playbook",
      description: "Best practices, phrases to lead discussions, and body language cues for campus placement rounds.",
      fileUrl: "/sample-resumes/gd-playbook.pdf",
      fileType: "PDF",
      fileSize: "1.5 MB",
      moduleType: "EMPLOYABILITY_SKILLS" as const,
      categoryId: employabilitySkillsCat.id,
      subcategoryId: subGd.id,
      downloadCount: 140,
    },
  ];

  for (const m of materials) {
    const existing = await prisma.learningMaterial.findFirst({ where: { title: m.title } });
    if (!existing) {
      await prisma.learningMaterial.create({ data: m });
    }
  }
  console.log("✅ Seeded learning materials");

  // 8. Seed the Critical Thinking Assessment (Matching the uploaded UI Reference!)
  const criticalThinkingAssessment = await prisma.assessment.upsert({
    where: { slug: "critical-thinking" },
    update: {
      title: "Critical Thinking",
      categoryId: generalSkillsCat.id,
      subcategoryId: subCritical.id,
      skillCategory: "Cognitive ability",
      summary: "This online Critical Thinking skills assessment evaluates candidates' skills in critical thinking through inductive and deductive reasoning problems. This pre-employment aptitude test helps you identify candidates who can evaluate information and make sound judgments using logic and analytical skills.",
      coveredSkills: [
        "Analyzing syllogisms",
        "Recognizing assumptions and fallacies",
        "Making inferences",
        "Weighing arguments",
      ],
      durationMinutes: 12,
      difficulty: "ADVANCED",
      language: "English +6",
      badgeText: "AI fluency",
      trainingVideoUrl: "https://www.youtube.com/embed/9oYJ5_3yRGo",
      passingScore: 60,
    },
    create: {
      title: "Critical Thinking",
      slug: "critical-thinking",
      categoryId: generalSkillsCat.id,
      subcategoryId: subCritical.id,
      skillCategory: "Cognitive ability",
      summary: "This online Critical Thinking skills assessment evaluates candidates' skills in critical thinking through inductive and deductive reasoning problems. This pre-employment aptitude test helps you identify candidates who can evaluate information and make sound judgments using logic and analytical skills.",
      coveredSkills: [
        "Analyzing syllogisms",
        "Recognizing assumptions and fallacies",
        "Making inferences",
        "Weighing arguments",
      ],
      durationMinutes: 12,
      difficulty: "ADVANCED",
      language: "English +6",
      badgeText: "AI fluency",
      trainingVideoUrl: "https://www.youtube.com/embed/9oYJ5_3yRGo",
      passingScore: 60,
    },
  });

  // Questions for Critical Thinking
  const ctQuestions = [
    {
      questionText: "All innovators are forward-thinkers. Some forward-thinkers are data scientists. Which of the following conclusions logically follows with certainty?",
      marks: 1,
      explanation: "Syllogistic fallacy of the undistributed middle. While some forward-thinkers are data scientists and all innovators are forward-thinkers, the two subsets might not overlap at all.",
      sortOrder: 1,
      options: [
        { optionText: "All data scientists are innovators", isCorrect: false, sortOrder: 1 },
        { optionText: "Some innovators are data scientists", isCorrect: false, sortOrder: 2 },
        { optionText: "None of the above necessarily follows", isCorrect: true, sortOrder: 3 },
        { optionText: "All forward-thinkers are innovators", isCorrect: false, sortOrder: 4 },
      ],
    },
    {
      questionText: "Statement: 'Our engineering department increased unit test coverage to 90%, and customer-reported bugs dropped by 40%. Therefore, increasing test coverage was the sole cause of improved software stability.' What assumption or fallacy is most prominent in this argument?",
      marks: 1,
      explanation: "Correlation does not prove single causality (Post hoc fallacy). Other confounding factors such as release cycles, senior hiring, or concurrent refactoring might also have influenced bug counts.",
      sortOrder: 2,
      options: [
        { optionText: "False Analogy", isCorrect: false, sortOrder: 1 },
        { optionText: "Post hoc ergo propter hoc / Ignoring confounding variables", isCorrect: true, sortOrder: 2 },
        { optionText: "Ad Hominem", isCorrect: false, sortOrder: 3 },
        { optionText: "Slippery Slope", isCorrect: false, sortOrder: 4 },
      ],
    },
    {
      questionText: "Premise: Whenever the CI/CD pipeline fails, an automated alert is triggered. An automated alert was NOT triggered. What valid deduction can be made?",
      marks: 1,
      explanation: "Modus Tollens: If P then Q. Not Q, therefore Not P. The CI/CD pipeline did not fail.",
      sortOrder: 3,
      options: [
        { optionText: "The CI/CD pipeline failed", isCorrect: false, sortOrder: 1 },
        { optionText: "The CI/CD pipeline did not fail", isCorrect: true, sortOrder: 2 },
        { optionText: "An automated alert was silenced", isCorrect: false, sortOrder: 3 },
        { optionText: "The tests timed out", isCorrect: false, sortOrder: 4 },
      ],
    },
    {
      questionText: "A technology firm claims that because their remote employees report higher job satisfaction, full-time remote work increases engineering productivity. Which of the following, if true, most seriously weakens this argument?",
      marks: 1,
      explanation: "Direct evidence that productivity (velocity) actually declined directly contradicts the premise that higher satisfaction caused increased productivity.",
      sortOrder: 4,
      options: [
        { optionText: "Satisfaction scores were measured anonymously", isCorrect: false, sortOrder: 1 },
        { optionText: "Sprint velocity and feature delivery rates declined by 18% over the same period", isCorrect: true, sortOrder: 2 },
        { optionText: "Some engineers purchased their own ergonomic chairs", isCorrect: false, sortOrder: 3 },
        { optionText: "Other companies in the sector allow hybrid work models", isCorrect: false, sortOrder: 4 },
      ],
    },
    {
      questionText: "Which of the following statements represents an inductive inference rather than a deductive conclusion?",
      marks: 1,
      explanation: "Inductive reasoning generalizes from historical observations to an uncertain future prediction, whereas deductive reasoning is logically guaranteed if premises hold.",
      sortOrder: 5,
      options: [
        { optionText: "All squares have four equal sides; Shape A is a square, so Shape A has four equal sides.", isCorrect: false, sortOrder: 1 },
        { optionText: "In the last 15 product releases, zero critical downtime incidents occurred on Tuesdays; therefore, the upcoming Tuesday release will not encounter downtime.", isCorrect: true, sortOrder: 2 },
        { optionText: "If a number is divisible by 6, it is divisible by 2; 18 is divisible by 6, so 18 is divisible by 2.", isCorrect: false, sortOrder: 3 },
        { optionText: "Either server A or server B handled the request; server A was offline, so server B handled the request.", isCorrect: false, sortOrder: 4 },
      ],
    },
  ];

  // Insert or update questions for Critical Thinking
  for (const q of ctQuestions) {
    let question = await prisma.question.findFirst({
      where: { assessmentId: criticalThinkingAssessment.id, sortOrder: q.sortOrder },
    });
    if (!question) {
      question = await prisma.question.create({
        data: {
          assessmentId: criticalThinkingAssessment.id,
          questionText: q.questionText,
          marks: q.marks,
          explanation: q.explanation,
          sortOrder: q.sortOrder,
        },
      });
    } else {
      await prisma.question.update({
        where: { id: question.id },
        data: {
          questionText: q.questionText,
          marks: q.marks,
          explanation: q.explanation,
        },
      });
      await prisma.questionOption.deleteMany({ where: { questionId: question.id } });
    }

    for (const opt of q.options) {
      await prisma.questionOption.create({
        data: {
          questionId: question.id,
          optionText: opt.optionText,
          isCorrect: opt.isCorrect,
          sortOrder: opt.sortOrder,
        },
      });
    }
  }

  // 9. Additional Assessment: Quantitative Aptitude
  const aptitudeAssessment = await prisma.assessment.upsert({
    where: { slug: "quantitative-aptitude" },
    update: {
      title: "Quantitative Aptitude",
      categoryId: generalSkillsCat.id,
      subcategoryId: subAptitude.id,
      skillCategory: "Numerical Ability",
      summary: "Evaluates numerical reasoning, business arithmetic, ratios, percentages, time-speed-distance, and data interpretation for campus recruitment tests.",
      coveredSkills: [
        "Percentages & Profit Loss",
        "Speed, Time & Distance",
        "Ratios & Proportions",
        "Data Interpretation",
      ],
      durationMinutes: 15,
      difficulty: "INTERMEDIATE",
      language: "English",
      badgeText: "Campus Core",
      passingScore: 60,
    },
    create: {
      title: "Quantitative Aptitude",
      slug: "quantitative-aptitude",
      categoryId: generalSkillsCat.id,
      subcategoryId: subAptitude.id,
      skillCategory: "Numerical Ability",
      summary: "Evaluates numerical reasoning, business arithmetic, ratios, percentages, time-speed-distance, and data interpretation for campus recruitment tests.",
      coveredSkills: [
        "Percentages & Profit Loss",
        "Speed, Time & Distance",
        "Ratios & Proportions",
        "Data Interpretation",
      ],
      durationMinutes: 15,
      difficulty: "INTERMEDIATE",
      language: "English",
      badgeText: "Campus Core",
      passingScore: 60,
    },
  });

  const aptQuestions = [
    {
      questionText: "A train running at 72 km/h crosses a 200-meter-long platform in 22 seconds. What is the length of the train?",
      marks: 1,
      explanation: "Speed = 72 * (5/18) = 20 m/s. Total distance = speed * time = 20 * 22 = 440 m. Train length = 440 - 200 = 240 m.",
      sortOrder: 1,
      options: [
        { optionText: "220 meters", isCorrect: false, sortOrder: 1 },
        { optionText: "240 meters", isCorrect: true, sortOrder: 2 },
        { optionText: "260 meters", isCorrect: false, sortOrder: 3 },
        { optionText: "280 meters", isCorrect: false, sortOrder: 4 },
      ],
    },
    {
      questionText: "If the price of a commodity increases by 25%, by what percentage must a household reduce its consumption so that total expenditure remains unchanged?",
      marks: 1,
      explanation: "Reduction % = [r / (100 + r)] * 100 = [25 / 125] * 100 = 20%.",
      sortOrder: 2,
      options: [
        { optionText: "20%", isCorrect: true, sortOrder: 1 },
        { optionText: "25%", isCorrect: false, sortOrder: 2 },
        { optionText: "16.67%", isCorrect: false, sortOrder: 3 },
        { optionText: "18.5%", isCorrect: false, sortOrder: 4 },
      ],
    },
  ];

  for (const q of aptQuestions) {
    let question = await prisma.question.findFirst({
      where: { assessmentId: aptitudeAssessment.id, sortOrder: q.sortOrder },
    });
    if (!question) {
      question = await prisma.question.create({
        data: {
          assessmentId: aptitudeAssessment.id,
          questionText: q.questionText,
          marks: q.marks,
          explanation: q.explanation,
          sortOrder: q.sortOrder,
        },
      });
    }
    await prisma.questionOption.deleteMany({ where: { questionId: question.id } });
    for (const opt of q.options) {
      await prisma.questionOption.create({
        data: {
          questionId: question.id,
          optionText: opt.optionText,
          isCorrect: opt.isCorrect,
          sortOrder: opt.sortOrder,
        },
      });
    }
  }

  // 10. Pre-seed a sample completed quiz attempt for the demo student
  const existingAttempt = await prisma.quizAttempt.findFirst({
    where: { userId: student.id, assessmentId: criticalThinkingAssessment.id },
  });
  if (!existingAttempt) {
    await prisma.quizAttempt.create({
      data: {
        assessmentId: criticalThinkingAssessment.id,
        userId: student.id,
        score: 4,
        totalMarks: 5,
        percentage: 80.0,
        isPassed: true,
        timeSpentSeconds: 420,
      },
    });
  }

  console.log("🎉 TallentX Database Seeding Completed Successfully!");
}

seed()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
