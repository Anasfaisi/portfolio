
const portfolio = {
  profile: {
    name: "ANAS",
    initials: "C",
    greeting: "Hi, I'm Anas C, I'm a Devops Enthusiast",
    roles: [
      "Devops Engineer",
      "MERN stack",
    ],
    bio: "I'm a passionate DevOps Enthusiast with a knack for building robust, scalable, and efficient systems. I combine hands-on experience in DevOps tools and technologies with a strong understanding of MERN stack to bridge the gap between development and operations. My goal is to streamline workflows, enhance collaboration, and deliver high-quality solutions that drive real business value.",
    location: "Palakkad,Keralam,India",
    resumeUrl: "/resume.pdf",
    email: "anasofficial008@gmail.com",
  },
  socials: [
    { label: "GitHub", href: "https://github.com/Anasfaisi" },
    { label: "LinkedIn", href: "https://linkedin.com/in/anasc01" },
    { label: "X", href: "https://x.com/Anasc008" },
  ],
  nav: [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Experience", href: "#experience" },
    { label: "Projects", href: "#projects" },
    { label: "Contact", href: "#contact" },
  ],
  experience: [
    {
      role: "Devops Engineer Intern",
      company: "Kubenine",
      period: "Sep 2026 — Dec 2026",
      bullets: ["understanding oriented Internship.Hands on aws infra."],
      tags: ["AWS","Docker","Kubernetes","Terraform","Helm","AI Powered Devops"],
    },
  ],
  education: [
    {
      institute: "Brototype",
      credential: "Web development using MERN",
      years: "2024 — 2025",
      description: "Completed a intensive web development program focusing on MERN stack with hands on projects.",
    },
    {
      college: "Lement College of Advanced Studies",
      credential: "BSc Chemistry",
      years: "2020 — 2023",
      description: "Completed a General BSc Chemistry.",
    },
  ],
  skillFilters: ["All", "Cloud", "DevOps", "Tools"],
  skills: [
    { name: " AWS", group: "Cloud" },
    { name: "Docker", group: "Cloud" },
    { name: "Kubernetes", group: "DevOps" },
    { name: "Git", group: "Tools" },
    { name: "Ansible", group: "Tools" },
    { name: "Postman", group: "Tools" },
    { name: "Javascript", group: "Language" },
    { name: "ExpressJS", group: "Framework" },
    { name: "React", group: "Library" },
    { name: "DSA", group: "Logic" },
    { name: "MongoDB", group: "Database" },
    { name: "PostreSQL", group: "Database" },

  ],
  // Services shown in the "What I do" section (order pairs with icons in About.jsx).
  services: [
    {
      title: "Scalable Cloud Hosting & DevOps",
      description:
        "Deploying and hosting applications on scalable cloud infrastructure using AWS, Docker, Kubernetes, and DevOps automation.",
    },
    {
      title: "End-to-End Application Development",
      description:
        "Building full-stack web applications from database design and backend APIs to responsive front-end interfaces with the MERN stack.",
    },
  ],
  projects: {
    featured: [
      {
        title: "Efficacy - a Productivity app for gaining focus",
        summary: "This app is for gaining productivity by analysing where the time goes and mitigate those. Mentorship guidance is one of the major support provided in the app",
        features: ["Mentorship booking, Journal, todo, calender, focus-timer"],
        tech: ["React, MongoDB, ExpressJS, Redux, simple-peer.js"],
        live: "https://example.com",
        repo: "https://github.com/Anasfaisi/Efficacy",
        image: "/projects/featured.png",
      },
    ],
    other: [
      {
        title: "Sneakify",
        description: "A shoe E-commerce application.",
        tech: ["EJS,MongoDB,ExpressJS"],
        live: "https://example.com",
        repo: "https://github.com/Anasfaisi/sneakify",
      },
    ],
  },
  contact: {
    email: "anasofficial008@gmail.com",
    location: "Palakkad, kerala, India",
    pitch: "I'm a DevOps enthusiast with a knack for building robust, scalable, and efficient systems. I combine hands-on experience in DevOps tools and technologies with a strong understanding of MERN stack to bridge the gap between development and operations. My goal is to streamline workflows, enhance collaboration, and deliver high-quality solutions that drive real business value.",
    // Leave empty for mailto: fallback. Add a Web3Forms access key later to submit directly.
    accessKey: "",
  },
};

export default portfolio;
