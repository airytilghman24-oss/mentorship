import { db } from "./db";
import { partners } from "@shared/schema";

async function seedPartners() {
  try {
    console.log("Seeding partners...");

    await db.insert(partners).values([
      {
        name: "Charles County Public Schools",
        type: "school",
        description: "Partnering to provide career pathways, internships, and mentorship opportunities for high school students preparing for college and careers.",
        contactName: "Dr. Sarah Johnson",
        contactEmail: "sjohnson@ccps.org",
        contactPhone: "(301) 555-1234",
        address: "5980 Radio Station Rd, La Plata, MD 20646",
        website: "https://www.ccboe.com",
        status: "active",
        servicesOffered: ["Internships", "Career counseling", "Job shadowing", "Skill workshops"],
      },
      {
        name: "Maryland Juvenile Services",
        type: "court-service",
        description: "Working together to help justice-involved youth successfully reintegrate into society through job training, education support, and life skills development.",
        contactName: "Marcus Williams",
        contactEmail: "marcus.williams@djs.maryland.gov",
        contactPhone: "(410) 555-5678",
        address: "One Center Plaza, 120 W Fayette St, Baltimore, MD 21201",
        website: "https://djs.maryland.gov",
        status: "active",
        servicesOffered: ["Case management", "Job readiness training", "Educational support", "Life skills coaching"],
      },
      {
        name: "Southern Maryland WORKS",
        type: "nonprofit",
        description: "A nonprofit workforce development organization connecting youth with employment opportunities, job training programs, and career resources in Southern Maryland.",
        contactName: "Jennifer Martinez",
        contactEmail: "jmartinez@somdworks.org",
        contactPhone: "(301) 555-9012",
        address: "46940 South Shangri-La Dr, Lexington Park, MD 20653",
        website: "https://www.somdworks.org",
        status: "active",
        servicesOffered: ["Job placement", "Resume assistance", "Interview prep", "Employer connections"],
      },
      {
        name: "Charles County Department of Social Services",
        type: "government",
        description: "Providing comprehensive support services to youth and families, including career development resources, educational assistance, and community programs.",
        contactName: "Robert Chen",
        contactEmail: "robert.chen@maryland.gov",
        contactPhone: "(301) 555-3456",
        address: "200 Kent Ave, La Plata, MD 20646",
        status: "active",
        servicesOffered: ["Social services", "Educational grants", "Career counseling", "Emergency assistance"],
      },
      {
        name: "Boys & Girls Club of Southern Maryland",
        type: "nonprofit",
        description: "Empowering young people through after-school programs, mentorship, leadership development, and college and career readiness initiatives.",
        contactName: "Angela Thompson",
        contactEmail: "athompson@bgcsmd.org",
        contactPhone: "(301) 555-7890",
        address: "11335 Pembrooke Square, Waldorf, MD 20603",
        website: "https://www.bgcsmd.org",
        status: "active",
        servicesOffered: ["After-school programs", "Mentorship", "Leadership training", "College prep"],
      },
      {
        name: "Community College of Southern Maryland",
        type: "school",
        description: "Offering accessible higher education, workforce training, and career development programs designed to prepare students for success in today's job market.",
        contactName: "Dr. Patricia Lee",
        contactEmail: "plee@csmd.edu",
        contactPhone: "(301) 555-2468",
        address: "8730 Mitchell Rd, La Plata, MD 20646",
        website: "https://www.csmd.edu",
        status: "active",
        servicesOffered: ["Workforce training", "Degree programs", "Career services", "Apprenticeships"],
      },
    ]);

    console.log("Partners seeded successfully!");
  } catch (error) {
    console.error("Error seeding partners:", error);
  }
}

seedPartners();
