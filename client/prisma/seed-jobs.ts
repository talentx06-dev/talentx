import { prisma } from "../src/server/lib/prisma";

async function seedJobs() {
  console.log("Checking existing jobs...");
  const count = await prisma.jobOpportunity.count();
  if (count > 0) {
    console.log(`Already have ${count} jobs in DB.`);
    return;
  }

  const sampleDrives = [
    {
      company: "Google / Alphabet",
      title: "Associate Software Engineer",
      package: "₹22 - 28 LPA",
      location: "Bengaluru / Hyderabad (Hybrid)",
      eligibility: "B.Tech CSE/IT, MCA • Minimum 8.0 CGPA • 0 Active Backlogs",
      driveDate: "December 15, 2026",
      status: "Upcoming Campus Drive",
      evaluatedSkills: ["Data Structures", "Algorithms", "System Design", "Cognitive Assessment 80%+"],
      description: "Join Google's engineering team to design, test, deploy, and maintain large-scale software applications and distributed systems.",
      assessmentSlug: "critical-thinking",
      isActive: true,
    },
    {
      company: "Microsoft",
      title: "Software Development Engineer (SDE-1)",
      package: "₹20 - 24 LPA",
      location: "Hyderabad / Noida",
      eligibility: "B.Tech All Branches, MCA • Minimum 7.5 CGPA • No Standing Arrears",
      driveDate: "December 20, 2026",
      status: "Registration Open",
      evaluatedSkills: ["C++ / Java / Python", "Web Technologies", "Logical Reasoning", "Data Structures"],
      description: "Build next-generation cloud infrastructure, enterprise applications, and developer productivity tools across Microsoft Core Services.",
      assessmentSlug: "web-development",
      isActive: true,
    },
    {
      company: "Amazon",
      title: "Cloud Support & Systems Associate",
      package: "₹16 - 22 LPA",
      location: "Bengaluru / Chennai",
      eligibility: "B.Tech / BE (CS, IT, ECE, EEE), MCA • 65% aggregate or 7.0 CGPA",
      driveDate: "January 5, 2027",
      status: "Upcoming Campus Drive",
      evaluatedSkills: ["Linux / Networking", "Cloud Fundamentals", "Problem Solving", "Aptitude"],
      description: "Drive cloud operations, troubleshoot mission-critical AWS customer architectures, and architect high-availability distributed solutions.",
      assessmentSlug: "database-sql",
      isActive: true,
    },
    {
      company: "Deloitte USI",
      title: "Business Technology Analyst",
      package: "₹10.5 - 13 LPA",
      location: "Bengaluru / Mumbai / Gurugram",
      eligibility: "B.Tech, MBA, MCA • Minimum 7.0 CGPA • Excellent Communication Skills",
      driveDate: "January 8, 2027",
      status: "Shortlisting Underway",
      evaluatedSkills: ["SQL", "Aptitude & Verbal", "Analytical Thinking", "Presentation"],
      description: "Work with global Fortune 500 clients to analyze technology requirements, architect ERP integrations, and present analytical findings.",
      assessmentSlug: "communication-skills",
      isActive: true,
    },
    {
      company: "Oracle",
      title: "Database & Cloud Platform Engineer",
      package: "₹14 - 18 LPA",
      location: "Bengaluru",
      eligibility: "B.Tech CSE/IT/ECE • Minimum 7.5 CGPA",
      driveDate: "January 14, 2027",
      status: "Registration Open",
      evaluatedSkills: ["Database & SQL", "Data Modeling", "Core Java", "Problem Solving"],
      description: "Develop enterprise Autonomous Database features, optimize mission-critical SQL query engines, and deploy cloud infrastructure.",
      assessmentSlug: "database-sql",
      isActive: true,
    },
  ];

  for (const drive of sampleDrives) {
    const created = await prisma.jobOpportunity.create({
      data: {
        company: drive.company,
        title: drive.title,
        package: drive.package,
        location: drive.location,
        eligibility: drive.eligibility,
        driveDate: drive.driveDate,
        status: drive.status,
        evaluatedSkills: drive.evaluatedSkills,
        description: drive.description,
        assessmentSlug: drive.assessmentSlug,
        isActive: drive.isActive,
      },
    });
    console.log(`Created job: ${created.company} - ${created.title} (ID: ${created.id})`);
  }

  console.log("Seeding jobs completed successfully!");
}

seedJobs()
  .catch((e) => {
    console.error("Error seeding jobs:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
