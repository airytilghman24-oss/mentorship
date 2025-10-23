import { db } from "./db";
import { jobs, trainingPrograms, mentors, communities } from "@shared/schema";

async function seed() {
  try {
    console.log("Seeding database...");

    // Seed jobs
    await db.insert(jobs).values([
      {
        title: "Junior Software Developer",
        company: "TechStart Inc.",
        location: "Indian Head, MD",
        type: "full-time",
        description: "Join our growing team as a Junior Software Developer! Perfect opportunity for recent graduates or career changers. We provide mentorship, training, and a supportive environment to help you grow your skills.",
        requirements: ["Basic programming knowledge", "Problem-solving skills", "Eagerness to learn", "Team player"],
        salary: "$45,000 - $60,000",
      },
      {
        title: "Marketing Intern",
        company: "Creative Solutions",
        location: "Washington, DC",
        type: "internship",
        description: "Gain hands-on experience in digital marketing, social media management, and content creation. This internship offers college credit and potential for full-time employment.",
        requirements: ["Currently enrolled in college", "Strong communication skills", "Social media savvy", "Creative mindset"],
        salary: "$15/hour",
      },
      {
        title: "Retail Sales Associate",
        company: "Community Market",
        location: "Waldorf, MD",
        type: "part-time",
        description: "Flexible part-time position perfect for students. Learn customer service skills while earning money. Weekend and evening shifts available.",
        requirements: ["Customer service attitude", "Reliability", "Basic math skills"],
        salary: "$14 - $16/hour",
      },
      {
        title: "IT Support Technician",
        company: "Digital Solutions LLC",
        location: "La Plata, MD",
        type: "full-time",
        description: "Entry-level IT position helping local businesses with tech support. Training provided for the right candidate. Great stepping stone into the tech industry.",
        requirements: ["Computer literacy", "Problem-solving skills", "Good communication", "Willingness to learn"],
        salary: "$40,000 - $50,000",
      },
      {
        title: "Youth Program Coordinator",
        company: "Community Center",
        location: "Indian Head, MD",
        type: "part-time",
        description: "Help organize and lead activities for local youth programs. Make a difference in your community while building leadership and event planning skills.",
        requirements: ["Experience working with youth", "Organizational skills", "Background check required"],
        salary: "$18/hour",
      },
    ]);

    // Seed training programs
    await db.insert(trainingPrograms).values([
      {
        title: "Professional Resume Writing Workshop",
        organization: "Career Development Center",
        type: "workshop",
        description: "Learn how to create a compelling resume that gets noticed by employers. Cover formatting, keyword optimization, and tailoring your resume for specific jobs.",
        duration: "2 hours",
        skills: ["Resume writing", "Job search", "Professional branding"],
        isOnline: true,
        startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      },
      {
        title: "Web Development Bootcamp",
        organization: "Code Academy",
        type: "course",
        description: "12-week intensive program teaching HTML, CSS, JavaScript, and React. Build real-world projects and prepare for entry-level developer positions.",
        duration: "12 weeks",
        skills: ["HTML", "CSS", "JavaScript", "React", "Git"],
        isOnline: false,
        location: "Washington, DC",
        startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      },
      {
        title: "Interview Skills Masterclass",
        organization: "Resilient Youth of Tomorrow",
        type: "workshop",
        description: "Practice answering common interview questions, learn body language tips, and build confidence for your job interviews. Mock interviews included!",
        duration: "4 hours",
        skills: ["Interview techniques", "Communication", "Confidence building"],
        isOnline: true,
        startDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      },
      {
        title: "Digital Marketing Fundamentals",
        organization: "Marketing Institute",
        type: "course",
        description: "Learn the basics of digital marketing including social media, email campaigns, SEO, and analytics. Perfect for beginners looking to start a marketing career.",
        duration: "6 weeks",
        skills: ["Social media marketing", "SEO", "Email marketing", "Analytics"],
        isOnline: true,
        startDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      },
      {
        title: "CompTIA A+ Certification Prep",
        organization: "Tech Training Center",
        type: "certification",
        description: "Prepare for the CompTIA A+ certification exam. Covers hardware, software, networking, and troubleshooting. Includes practice exams and hands-on labs.",
        duration: "8 weeks",
        skills: ["Computer hardware", "Networking", "Troubleshooting", "IT fundamentals"],
        isOnline: false,
        location: "Waldorf, MD",
        startDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      },
    ]);

    // Seed communities
    await db.insert(communities).values([
      {
        name: "Tech Career Starters",
        description: "Connect with other young professionals starting their tech careers. Share job leads, learning resources, and support each other's growth in the technology industry.",
        category: "Tech",
        memberCount: 42,
      },
      {
        name: "Creative Entrepreneurs",
        description: "A community for young creatives building businesses in art, design, music, and other creative fields. Share your work, get feedback, and learn from each other.",
        category: "Creative",
        memberCount: 28,
      },
      {
        name: "First Job Success",
        description: "Navigating your first job can be challenging. This group offers advice, tips, and support for young professionals in their first year of employment.",
        category: "Career",
        memberCount: 67,
      },
      {
        name: "College to Career",
        description: "Bridge the gap between college and your career. Discuss internships, networking, career planning, and transitioning from student to professional.",
        category: "Career",
        memberCount: 53,
      },
      {
        name: "Side Hustle Hub",
        description: "Building a side business while working your main job? Connect with others doing the same. Share strategies, celebrate wins, and stay motivated.",
        category: "Business",
        memberCount: 35,
      },
      {
        name: "Local Youth Network - DMV",
        description: "Connect with other young professionals in the DC, Maryland, and Virginia area. Organize meetups, share local opportunities, and build your professional network.",
        category: "Career",
        memberCount: 89,
      },
    ]);

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}

seed();
