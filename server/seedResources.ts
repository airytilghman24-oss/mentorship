import { db } from "./db";
import { resources, users } from "@shared/schema";

async function seedResources() {
  try {
    console.log("Seeding resources...");

    // Get the first user to use as author
    const allUsers = await db.select().from(users).limit(1);
    const authorId = allUsers[0]?.id || "default-user";
    const authorName = allUsers[0] ? `${allUsers[0].firstName} ${allUsers[0].lastName}` : "Career Mentor";

    await db.insert(resources).values([
      {
        title: "How to Write a Professional Resume",
        description: "A comprehensive guide covering resume structure, formatting, keywords, and common mistakes to avoid. Perfect for anyone starting their job search.",
        category: "resume",
        fileUrl: "https://example.com/resume-guide",
        tags: ["resume writing", "beginners", "job search"],
        authorId,
        authorName,
        isMentorResource: true,
      },
      {
        title: "Interview Questions Cheat Sheet",
        description: "50+ common interview questions with sample answers and tips on how to structure your responses using the STAR method.",
        category: "interview",
        fileUrl: "https://example.com/interview-guide",
        tags: ["interviews", "preparation", "STAR method"],
        authorId,
        authorName,
        isMentorResource: true,
      },
      {
        title: "Networking for Introverts",
        description: "Practical strategies for building professional connections even if you're shy or introverted. Includes email templates and conversation starters.",
        category: "networking",
        fileUrl: "https://example.com/networking-guide",
        tags: ["networking", "communication", "career growth"],
        authorId,
        authorName,
        isMentorResource: true,
      },
      {
        title: "Top 10 Skills Employers Want in 2025",
        description: "Research-based guide on the most in-demand skills across industries. Learn what employers are looking for and how to develop these skills.",
        category: "skills",
        tags: ["skills", "career development", "market trends"],
        authorId,
        authorName,
        isMentorResource: true,
      },
      {
        title: "Creating an Effective Cover Letter",
        description: "Step-by-step guide to writing cover letters that get noticed. Includes templates and examples for different industries.",
        category: "resume",
        fileUrl: "https://example.com/cover-letter-guide",
        tags: ["cover letter", "job applications", "templates"],
        authorId,
        authorName,
        isMentorResource: true,
      },
      {
        title: "Building Your Professional LinkedIn Profile",
        description: "Optimize your LinkedIn presence with these proven strategies. Learn how to write a compelling headline, summary, and showcase your achievements.",
        category: "networking",
        tags: ["LinkedIn", "personal branding", "networking"],
        authorId,
        authorName,
        isMentorResource: true,
      },
    ]);

    console.log("Resources seeded successfully!");
  } catch (error) {
    console.error("Error seeding resources:", error);
  }
}

seedResources();
