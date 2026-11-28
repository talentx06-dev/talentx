import { prisma } from "../src/server/lib/prisma";

async function seedPlacements() {
  console.log("Checking existing placement applications...");
  const count = await (prisma as any).placementApplication.count();
  if (count > 0) {
    console.log(`Already have ${count} placement applications.`);
    return;
  }

  const sampleTracking = [
    {
      company: "Cognizant Technology Solutions",
      role: "GenC Next Developer",
      appliedDate: "November 10, 2026",
      status: "Selected",
      round: "Offer Letter Released",
      package: "₹7.5 LPA",
      feedback: "Demonstrated exceptional problem-solving in cognitive assessment & technical coding round.",
      studentName: "Rahul Sharma",
      studentEmail: "student@talentx.com",
    },
    {
      company: "Amazon Web Services",
      role: "Cloud Support Associate",
      appliedDate: "October 28, 2026",
      status: "Pending",
      round: "Technical Interview Round 2 Scheduled",
      package: "₹14 LPA",
      feedback: "Awaiting final round panel schedule.",
      studentName: "Rahul Sharma",
      studentEmail: "student@talentx.com",
    },
    {
      company: "TCS Digital",
      role: "Systems Engineer",
      appliedDate: "October 15, 2026",
      status: "Rejected",
      round: "Technical Screening Round",
      package: "₹7.0 LPA",
      feedback: "Did not meet the cutoff in quantitative aptitude section. Recommended revision in speed math and ratios.",
      studentName: "Rahul Sharma",
      studentEmail: "student@talentx.com",
    },
  ];

  for (const item of sampleTracking) {
    const created = await (prisma as any).placementApplication.create({
      data: item,
    });
    console.log(`Created placement record: ${created.company} - ${created.role} (Status: ${created.status})`);
  }

  console.log("Seeding placement applications completed!");
}

seedPlacements()
  .catch((e) => {
    console.error("Error seeding placements:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
