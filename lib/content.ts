export const site = {
  name: "Vraj Shah",
  role: "AI Automation Developer",
  location: "Ahmedabad, India",
  email: "vrajshah803@gmail.com",
  phone: "+91 9016323930",
  linkedin: "https://linkedin.com/in/vraj-shah-28vbs",
  github: "https://github.com/your-github-username",
  intro: "I enjoy turning curious ideas into practical things people can use. Lately, that means building with Python, AI, RAG and thoughtful automation.",
  about: [
    "I'm a B.Tech student in Electronics and Communication Engineering at Vishwakarma Government Engineering College. I like learning how things work, then making something useful with what I learn.",
    "My current interests are Generative AI, agentic AI, retrieval-augmented generation and workflow automation. Outside the code, I speak Gujarati, Hindi and English, and enjoy exploring new tools and ideas."
  ],
  experiences: [
    { company: "Demaze Technologies", place: "Ahmedabad", role: "Python Programming in AI Intern", duration: "7 months", points: ["Worked with Generative AI, Agentic AI and deep learning to build practical applications.", "Built an Automatic Advertisement Generator, Auto-Cloud AI Chatbot and a RAG-based Knowledge Retrieval System.", "Developed AI-powered Customer Support Automation using n8n, API integrations and workflow automation."] },
    { company: "iTechnotion Pvt. Ltd.", place: "Ahmedabad", role: "Python Programming in AI Intern", duration: "1.5 months", points: ["Developed Python-based solutions and AI/ML applications using practical libraries and frameworks.", "Designed n8n automation workflows to bring AI-driven functionality into real applications."] }
  ],
  projects: [
    { slug: "vehicle-counting-classification", categories: ["AI / ML", "Computer Vision"], features: ["Detect and classify cars, bikes, trucks, and buses in video.", "Apply centroid tracking within the vehicle-counting workflow.", "Produce vehicle counts for traffic-monitoring use."], title: "Vehicle Counting & Classification", category: "Computer Vision", description: "A real-time OpenCV system that detects, counts and classifies cars, bikes, trucks and buses from video for traffic monitoring.", tech: ["Python", "OpenCV", "YOLOv4", "Centroid Tracking"], github: "https://github.com/your-github-username", demo: "#contact", number: "01", color: "peach", image: "/vehicle-counting.png" },
    { slug: "ai-resume-analyzer", categories: ["AI / ML"], features: ["Compare a resume with a job description.", "Provide an ATS-style score and skill-gap insights.", "Offer improvement suggestions based on the comparison."], title: "AI-Based Resume Analyzer", category: "NLP & Machine Learning", description: "A resume analysis tool that compares a resume with a job description and provides an ATS-style score, skill-gap insights and improvement suggestions.", tech: ["Python", "NLP", "Scikit-learn", "TF-IDF"], github: "https://github.com/your-github-username", demo: "#contact", number: "02", color: "lavender", image: "/resume-analyzer.png" },
    { slug: "customer-support-automation", categories: ["Generative AI", "Automation"], features: ["Automate common support-query workflows with n8n.", "Connect AI responses with API integrations.", "Reduce repetitive manual support handling."], title: "Intelligent Customer Support Automation", category: "AI Automation", description: "An AI-powered support workflow that connects AI responses and APIs to handle common queries and reduce repetitive manual work.", tech: ["n8n", "Python", "APIs", "Generative AI"], github: "https://github.com/your-github-username", demo: "#contact", number: "03", color: "mint", image: "/customer-support.png" },
    { slug: "rag-knowledge-retrieval", categories: ["AI / ML", "Generative AI", "RAG"], features: ["Use a retrieval-augmented approach to knowledge retrieval.", "Explore the combination of retrieval and Generative AI.", "Developed as part of internship work at Demaze Technologies."], title: "RAG Knowledge Retrieval System", category: "Generative AI & RAG", description: "A RAG-based Knowledge Retrieval System built as part of my internship work at Demaze Technologies.", tech: ["Generative AI", "RAG"], github: "", demo: "", number: "04", color: "peach", image: "/rag-knowledge-system.png" }
  ],
  skills: [
    { group: "Programming", items: ["Python", "C"] },
    { group: "AI & Machine Learning", items: ["Machine Learning", "Deep Learning", "Generative AI", "Agentic AI", "NLP", "Computer Vision", "RAG"] },
    { group: "Frameworks & Libraries", items: ["TensorFlow", "Scikit-learn", "FastAPI", "LangChain", "OpenCV", "NumPy", "Pandas", "Matplotlib", "Streamlit"] },
    { group: "Tools", items: ["MySQL", "n8n", "VS Code", "Excel", "API Integration", "Workflow Automation"] }
  ],
  education: [
    { school: "Vishwakarma Government Engineering College", degree: "B.Tech · Electronics and Communication Engineering", detail: "GPA 7.10 / 10 · Expected April 2026" },
    { school: "R.C. Technical Institute", degree: "Diploma · Computer Engineering", detail: "GPA 7.90 / 10 · July 2023" }
  ],
  certifications: ["Microsoft Certified: Azure AI Fundamentals", "AWS Certified Machine Learning Engineer – Associate", "Programming Languages (C, C++, Java & Python) — Promise Academy"],
  languages: ["Gujarati", "Hindi", "English"],
  curiosity: {
    topics: [
      { name: "Python", group: "In my toolbox" },
      { name: "AI / ML", group: "In my toolbox" },
      { name: "LLMs", group: "Exploration area" },
      { name: "Generative AI", group: "In my toolbox" },
      { name: "Agentic AI", group: "In my toolbox" },
      { name: "RAG", group: "In my toolbox" },
      { name: "LangChain", group: "In my toolbox" },
      { name: "LangGraph", group: "Exploration area" },
      { name: "n8n", group: "In my toolbox" },
      { name: "AI Automation", group: "In my toolbox" },
      { name: "FastAPI", group: "In my toolbox" },
      { name: "Vector databases", group: "Exploration area" },
    ],
    experiments: [
      { title: "Knowledge retrieval", detail: "Built a RAG-based Knowledge Retrieval System during my internship at Demaze Technologies.", color: "purple" },
      { title: "Support workflows", detail: "Worked on AI-powered customer support automation with n8n and API integrations.", color: "green" },
      { title: "Generative media", detail: "Built an Automatic Advertisement Generator as part of my applied AI work.", color: "yellow" },
    ],
    learningPath: [
      { title: "Computer Engineering", detail: "R.C. Technical Institute · GPA 7.90 / 10 · July 2023" },
      { title: "Electronics & Communication Engineering", detail: "Vishwakarma Government Engineering College · GPA 7.10 / 10 · Expected April 2026" },
      { title: "Applied AI internships", detail: "Demaze Technologies · 7 months; iTechnotion Pvt. Ltd. · 1.5 months" },
    ],
    ideas: [
      "How could retrieval make an AI assistant's answer easier to verify?",
      "Which repetitive workflow would benefit most from a human-in-the-loop step?",
      "What would make a small AI experiment genuinely useful to someone?",
      "How might an agent know when it should stop and ask for help?",
      "What is the simplest way to evaluate a generated answer against its source?",
    ],
  }
};


export const playground = {
  country: "India",
  state: "Gujarat",
  city: "Ahmedabad, India",
  timeZone: "Asia/Kolkata",
  timeZoneLabel: "IST · UTC+5:30",
  locationDescription: "Proudly building from Ahmedabad, India.",
  latitude: 23.0225,
  longitude: 72.5714,
  nowBuilding: "A small collection of useful AI experiments.",
  deskImage: "",
  technologies: ["Python", "LLMs", "RAG", "LangChain", "LangGraph", "n8n", "Generative AI"],
  heightStart: 173
};
