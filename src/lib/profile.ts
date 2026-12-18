import type { Profile } from "./types";

// Single source of truth for the portfolio content. Edit this file to update the site.
export const profile: Profile = {
  name: "Oussama Bedoui",
  title: "Full Stack Engineer",
  location: "Lisbon, Portugal",
  yearsOfExperience: 6,
  summary:
    "I'm a Full Stack Engineer with 6 years of experience building and modernizing web applications across Portugal, Iceland and Tunisia. I specialize in Angular and Java/Spring Boot, and have recently led upgrades to Angular 21, Java 21 and Spring Boot 4, alongside CI/CD with GitLab, Docker and Kubernetes. I work in an AI-first way, using Claude agents and MCP servers to deliver faster and with higher quality. Beyond client work, I founded and built Tanitflow, a multi-tenant invoicing SaaS, from design to production, and earlier set up and led a small development team that delivered an ERP and a CRM.",
  contact: {
    email: "bedouioussama@gmail.com",
    phone: "+351 920 665 830",
    linkedin: "https://www.linkedin.com/in/oussama-bedoui-26167212b",
  },
  services: [
    {
      title: "Frontend Engineering",
      description:
        "Angular applications from first component to production, up to Angular 21: complex forms, map-driven interfaces and pixel-faithful UIs built from designer handoffs in HTML5 and SCSS.",
    },
    {
      title: "Backend & APIs",
      description:
        "Java 21 and Spring Boot 4 services exposing REST and SOAP APIs, secured with Keycloak and backed by PostgreSQL, MySQL or Oracle.",
    },
    {
      title: "Platform Modernization",
      description:
        "Upgrades of live platforms, from Angular 13/19 to 21 and from Java 17 / Spring Boot 3 to Java 21 / Spring Boot 4, handling breaking changes, dependency updates and regression testing.",
    },
    {
      title: "AI-first Delivery",
      description:
        "Claude agents and MCP servers built into the workflow to speed up coding, code reviews, migrations and debugging, connected to internal systems and documentation.",
    },
    {
      title: "SaaS from Scratch",
      description:
        "Multi-tenant products taken through modeling, design and development to production, like Tanitflow, the invoicing SaaS I founded and built.",
    },
    {
      title: "DevOps & Batch",
      description:
        "GitLab CI pipelines, Docker and Kubernetes deployments on AKS and AWS with SonarQube quality gates, plus scheduled Spring Batch jobs orchestrated with Control-M.",
    },
  ],
  focus: [
    "Angular",
    "Spring Boot",
    "Java",
    "Kubernetes",
    "AWS",
    "Microservices",
    "Docker",
  ],
  experience: [
    {
      role: "Full Stack Angular Java Engineer",
      company: "KLX",
      location: "Portugal",
      start: "2025-01",
      end: null,
      highlights: [
        "Contributed to multiple projects at the same time, owning end-to-end feature development, bug fixing and cross-system integration.",
        "Took part in a major platform modernization, upgrading the frontend from Angular 13/19 to Angular 21 and the backend from Java 17 / Spring Boot 3 to Java 21 / Spring Boot 4, handling breaking changes, dependency updates and regression testing.",
        "Adopted an AI-first development workflow, using Claude agents and MCP servers to speed up coding, code reviews, migrations and debugging, and to connect AI tooling to internal systems and documentation.",
        "Developed new modules and resolved functional and UI defects across frontend and backend.",
        "Built and maintained CI/CD pipelines with GitLab CI, Docker and Kubernetes, streamlining deployments across environments.",
        "Designed and maintained scheduled batch jobs with Spring Batch, orchestrated through Control-M for reliable automated execution.",
        "Worked in an Agile/Scrum setup with Jira, taking part in sprint planning, backlog grooming and iterative delivery.",
      ],
      stack: [
        "Angular 21",
        "Angular 19",
        "Java 21",
        "Spring Boot 4",
        "Spring Batch",
        "Control-M",
        "Claude agents",
        "MCP",
        "GitLab CI",
        "Docker",
        "Kubernetes",
        "AWS",
        "REST",
        "Jira",
        "Scrum",
      ],
    },
    {
      role: "Front End Freelance Engineer",
      company: "Teachica",
      location: "Tunisia",
      start: "2024-08",
      end: "2024-12",
      highlights: [
        "Developed the frontend of a teaching platform with Angular.",
        "Implemented designs provided by the team's professional designer in HTML5 and SCSS, improving the user interface and experience.",
        "Used GitHub for version control and CI/CD, and managed tasks in Trello following the Kanban methodology.",
      ],
      stack: ["Angular 14", "GitHub", "REST", "Kanban", "Trello"],
    },
    {
      role: "CEO & Independent Full Stack Engineer",
      company: "Tanitflow",
      location: "Tunisia",
      start: "2023-11",
      end: "2024-12",
      highlights: [
        "Developed an invoicing platform using Angular 14 for the frontend and Spring Boot 3 with MySQL for the backend.",
        "Built the multi-tenant SaaS from scratch, through modeling, design and development, to a final working product.",
      ],
      stack: ["Angular 14", "Spring Boot 3", "GitHub", "REST", "Kanban", "Trello"],
    },
    {
      role: "Front End Angular Engineer",
      company: "Locatify",
      location: "Iceland",
      start: "2022-02",
      end: "2024-07",
      highlights: [
        "Developed a CMS with another developer, starting with Angular 13 and upgrading to Angular 16, using advanced features of the Google Maps JavaScript API 3 and libraries such as Angular Material.",
        "Implemented designs provided by the team's professional designer in HTML5 and SCSS.",
        "Used GitLab for CI/CD and Agile methodologies: Scrum with Jira at first, then Kanban with Trello.",
      ],
      stack: ["Angular 16", "REST", "GitLab", "Scrum", "Kanban", "Jira", "Trello"],
    },
    {
      role: "Full Stack JS Developer",
      company: "DnD Serv",
      location: "Bizerte, Tunisia",
      start: "2020-01",
      end: "2022-01",
      highlights: [
        "Joined as the first developer of a company moving into software development, and built an ERP for its first client, based in Qatar, with Angular 7, Node.js, Express.js and MySQL.",
        "Hired two other developers to work with a second client on the same stack, building an internal CRM to track project statuses and staff confirmations.",
        "Used GitHub for CI/CD and Agile methodologies: Scrum with Jira at first, then Kanban with Trello.",
      ],
      stack: ["Angular 7", "Node.js", "GitHub", "Scrum", "Kanban", "REST", "Jira", "Trello"],
    },
  ],
  education: [
    {
      degree: "Computer Science Engineer",
      school: "SESAME University",
      start: 2019,
      end: 2022,
    },
    {
      degree: "Fundamental Degree in Computer Science applied to Management",
      school: "ISG Tunis",
      start: 2016,
      end: 2019,
    },
  ],
  skills: [
    {
      category: "Frontend",
      skills: ["Angular (up to 21)", "JavaScript", "HTML5", "SCSS", "Three.js"],
    },
    {
      category: "Backend",
      skills: [
        "Java (up to 21)",
        "Spring Boot 3 & 4",
        "Spring Batch",
        "Node.js",
        "Express.js",
        "Nest.js",
        "PHP",
      ],
    },
    {
      category: "Architecture & Integration",
      skills: ["Microservices", "REST", "SOAP", "XML", "RabbitMQ", "Keycloak"],
    },
    {
      category: "Databases",
      skills: ["MySQL", "PostgreSQL", "Oracle DB"],
    },
    {
      category: "DevOps & Cloud",
      skills: [
        "GitLab CI/CD",
        "Docker",
        "Kubernetes",
        "AKS",
        "AWS",
        "Control-M",
        "SonarQube",
      ],
    },
    {
      category: "AI Tooling & Methods",
      skills: ["Claude agents", "MCP servers", "Scrum", "Kanban", "Jira", "Trello"],
    },
  ],
  languages: [
    { name: "Arabic", level: "Native" },
    { name: "English", level: "C2" },
    { name: "French", level: "C2" },
  ],
};
