export type CaseStudyNode = {
  title: string;
  detail: string;
};

export type ProjectCaseStudy = {
  overview: string;
  problem: string;
  objectives: string[];
  technologyRoles: Record<string, string>;
  architecture: CaseStudyNode[];
  workflow: string[];
  implementation: string[];
  challenges: string;
  learnings: string[];
  gallery: {
    title: string;
    caption: string;
    nodes: CaseStudyNode[];
  }[];
};

export const projectCaseStudies: Record<string, ProjectCaseStudy> = {
  "vehicle-counting-classification": {
    overview:
      "A computer-vision project that detects, classifies, and counts vehicles in video for traffic-monitoring use. Its listed stack combines Python and OpenCV with YOLOv4 detection and centroid tracking.",
    problem:
      "Counting and classifying vehicles from video by hand is repetitive and difficult to keep consistent. This project applies computer vision and tracking to automate that monitoring workflow.",
    objectives: [
      "Detect vehicles in video and distinguish the listed vehicle types.",
      "Use centroid tracking as part of the counting workflow.",
      "Provide vehicle counts for traffic-monitoring scenarios.",
    ],
    technologyRoles: {
      Python: "The programming language listed for the project.",
      OpenCV: "The computer-vision library used in the video-based system.",
      YOLOv4: "The listed vehicle-detection model.",
      "Centroid Tracking": "Tracks detected objects as part of the counting workflow.",
    },
    architecture: [
      { title: "Video", detail: "Traffic footage is the system input." },
      { title: "OpenCV", detail: "The project processes video for computer-vision analysis." },
      { title: "YOLOv4", detail: "Vehicles are detected and classified in the video." },
      { title: "Centroid tracking", detail: "Detections are tracked to support counting." },
      { title: "Vehicle counts", detail: "Counts support the stated traffic-monitoring use." },
    ],
    workflow: [
      "Provide video footage to the computer-vision workflow.",
      "Process the footage with OpenCV and detect vehicles with YOLOv4.",
      "Classify the listed vehicle types and track detections with centroid tracking.",
      "Use the tracked detections to count vehicles for traffic monitoring.",
    ],
    implementation: [
      "The documented implementation uses Python, OpenCV, YOLOv4, and centroid tracking.",
      "The project description confirms video-based detection, classification, and counting for traffic monitoring.",
      "Additional details such as a user interface, deployment environment, or data storage are not documented in the available project notes.",
    ],
    challenges:
      "The available project notes do not record specific implementation blockers or how they were resolved. Those details are left out rather than guessed.",
    learnings: [
      "Combining object detection and tracking in a video-counting workflow.",
      "Applying computer vision to a practical traffic-monitoring task.",
    ],
    gallery: [
      {
        title: "Detection-to-count flow",
        caption: "An original workflow illustration based on the documented project stack; not an application screenshot.",
        nodes: [
          { title: "Video", detail: "Traffic footage" },
          { title: "YOLOv4", detail: "Vehicle detection" },
          { title: "Centroid tracking", detail: "Track detections" },
          { title: "Counts", detail: "Traffic monitoring" },
        ],
      },
      {
        title: "Computer-vision components",
        caption: "A simplified view of the named components; not a screenshot of the running project.",
        nodes: [
          { title: "Python", detail: "Project language" },
          { title: "OpenCV", detail: "Video processing" },
          { title: "YOLOv4", detail: "Detection model" },
          { title: "Vehicle types", detail: "Classification output" },
        ],
      },
    ],
  },
  "ai-resume-analyzer": {
    overview:
      "A resume-analysis tool that compares a resume with a job description. The documented output includes an ATS-style score, skill-gap insights, and improvement suggestions, using Python, NLP, scikit-learn, and TF-IDF.",
    problem:
      "Manually comparing a resume with a job description can make it hard to spot relevant gaps and improvement areas quickly. This project uses NLP techniques to support that comparison.",
    objectives: [
      "Compare resume content with a job description.",
      "Provide an ATS-style score and skill-gap insights.",
      "Offer improvement suggestions based on the comparison.",
    ],
    technologyRoles: {
      Python: "The programming language listed for the project.",
      NLP: "The listed approach for analyzing resume and job-description text.",
      "Scikit-learn": "The machine-learning library listed in the project stack.",
      "TF-IDF": "The listed text representation technique used in the analysis.",
    },
    architecture: [
      { title: "Resume", detail: "One of the two comparison inputs." },
      { title: "Job description", detail: "The role requirements used for comparison." },
      { title: "NLP + TF-IDF", detail: "The documented text-analysis approach." },
      { title: "Scikit-learn", detail: "A listed library in the analysis stack." },
      { title: "Score + insights", detail: "ATS-style score, skill gaps, and suggestions." },
    ],
    workflow: [
      "Provide a resume and a job description for comparison.",
      "Analyze the text using the project's NLP and TF-IDF approach.",
      "Compare the resume against the role description.",
      "Present an ATS-style score, skill-gap insights, and improvement suggestions.",
    ],
    implementation: [
      "The documented stack is Python, NLP, scikit-learn, and TF-IDF.",
      "The project description confirms resume-to-job-description comparison and the resulting score, skill-gap insights, and suggestions.",
      "Specific parsing libraries, scoring formulas, and interface details are not documented in the available project notes.",
    ],
    challenges:
      "The available project notes do not describe specific implementation challenges or their resolutions. No additional technical details are assumed here.",
    learnings: [
      "Using NLP and TF-IDF in a text-comparison use case.",
      "Turning a resume-to-role comparison into score, gap, and improvement feedback.",
    ],
    gallery: [
      {
        title: "Resume comparison flow",
        caption: "An original illustration of the documented comparison workflow; not a product screenshot.",
        nodes: [
          { title: "Resume", detail: "Candidate experience" },
          { title: "Job description", detail: "Role requirements" },
          { title: "NLP + TF-IDF", detail: "Text comparison" },
          { title: "Feedback", detail: "Score and insights" },
        ],
      },
      {
        title: "Analysis outputs",
        caption: "A conceptual summary of the documented outputs; not a screenshot of the running project.",
        nodes: [
          { title: "Comparison", detail: "Resume vs. role" },
          { title: "ATS-style score", detail: "Analysis result" },
          { title: "Skill gaps", detail: "Areas to review" },
          { title: "Suggestions", detail: "Improvement feedback" },
        ],
      },
    ],
  },
  "customer-support-automation": {
    overview:
      "An AI-powered support workflow for handling common queries and reducing repetitive manual work. The project information names n8n, Python, API integrations, and Generative AI as its building blocks.",
    problem:
      "Common customer-support queries can require repetitive manual handling. This project explores AI response automation and API-connected workflows to streamline that work.",
    objectives: [
      "Automate workflows for common support queries.",
      "Connect AI-generated responses with API integrations.",
      "Reduce repetitive manual support handling.",
    ],
    technologyRoles: {
      n8n: "The workflow-automation platform listed for the project.",
      Python: "A programming language listed in the project stack.",
      APIs: "Integrations connecting the workflow to external services.",
      "Generative AI": "The listed technology used for AI response automation.",
    },
    architecture: [
      { title: "Support query", detail: "A common customer question enters the workflow." },
      { title: "n8n workflow", detail: "The project uses workflow automation." },
      { title: "AI response", detail: "Generative AI supports response automation." },
      { title: "API integrations", detail: "The documented workflow connects to APIs." },
      { title: "Support handling", detail: "The goal is to reduce repetitive manual work." },
    ],
    workflow: [
      "A common support query enters an automated workflow.",
      "The n8n workflow coordinates the documented automation steps.",
      "Generative AI supports the response, with API integrations connecting the workflow.",
      "The workflow helps reduce repetitive manual handling of common queries.",
    ],
    implementation: [
      "The documented technologies are n8n, Python, APIs, and Generative AI.",
      "The project description confirms AI response automation and API integrations for common support queries.",
      "Specific API providers, CRM or database connections, and workflow branching rules are not documented in the available project notes.",
    ],
    challenges:
      "The available project notes do not list specific integration or response-quality challenges and their solutions. Those implementation details are not inferred.",
    learnings: [
      "Connecting workflow automation with API integrations and AI responses.",
      "Applying automation to reduce repetitive customer-support work.",
    ],
    gallery: [
      {
        title: "Support automation flow",
        caption: "An original illustration of the documented workflow; not a product screenshot.",
        nodes: [
          { title: "Support query", detail: "Common question" },
          { title: "n8n", detail: "Workflow automation" },
          { title: "Generative AI", detail: "Response automation" },
          { title: "API integrations", detail: "Connected services" },
        ],
      },
      {
        title: "Project building blocks",
        caption: "A visual summary of the listed project technologies; not a screenshot of the running project.",
        nodes: [
          { title: "Python", detail: "Listed language" },
          { title: "n8n", detail: "Workflow platform" },
          { title: "APIs", detail: "Integrations" },
          { title: "AI responses", detail: "Common-query support" },
        ],
      },
    ],
  },
  "rag-knowledge-retrieval": {
    overview:
      "A RAG-based Knowledge Retrieval System built during an internship at Demaze Technologies. The available project record identifies Generative AI and RAG as the technologies, without specifying the underlying retrieval components.",
    problem:
      "The project explores knowledge retrieval with a retrieval-augmented generation approach. The source portfolio record does not provide further detail on the knowledge sources or retrieval implementation.",
    objectives: [
      "Build a knowledge-retrieval system using a RAG approach.",
      "Explore the combination of retrieval and Generative AI.",
      "Apply the work in the context of an AI internship at Demaze Technologies.",
    ],
    technologyRoles: {
      "Generative AI": "The AI field listed for the project.",
      RAG: "The retrieval-augmented generation approach named in the project description.",
    },
    architecture: [
      { title: "Knowledge query", detail: "A conceptual entry point for knowledge retrieval." },
      { title: "RAG approach", detail: "The named retrieval-augmented generation method." },
      { title: "Generative AI", detail: "The other documented project technology." },
      { title: "Knowledge retrieval", detail: "The system's documented purpose." },
    ],
    workflow: [
      "The project is identified as a RAG-based knowledge-retrieval system.",
      "Retrieval and Generative AI are the two documented technology concepts.",
      "The work was completed as part of an internship at Demaze Technologies.",
      "Specific ingestion, retrieval, and response steps are not described in the available project record.",
    ],
    implementation: [
      "The available project information confirms a RAG-based Knowledge Retrieval System and lists Generative AI and RAG.",
      "The project was built as part of internship work at Demaze Technologies.",
      "Document loading, text splitting, embedding models, vector stores, APIs, and interface details are not specified in the available project notes.",
    ],
    challenges:
      "The source portfolio record does not include specific implementation challenges or solutions for this project. The detail page therefore avoids attributing undocumented components or decisions to it.",
    learnings: [
      "Applying a retrieval-augmented generation approach to knowledge retrieval.",
      "Exploring Generative AI as part of internship project work.",
    ],
    gallery: [
      {
        title: "RAG concept flow",
        caption: "An original high-level illustration of the named RAG approach; not a product screenshot or a claim about specific components.",
        nodes: [
          { title: "Knowledge query", detail: "Conceptual input" },
          { title: "RAG", detail: "Named approach" },
          { title: "Generative AI", detail: "Listed technology" },
          { title: "Knowledge retrieval", detail: "Documented purpose" },
        ],
      },
      {
        title: "Documented project scope",
        caption: "A summary limited to the information in the portfolio record; not a screenshot of the running project.",
        nodes: [
          { title: "Internship work", detail: "Demaze Technologies" },
          { title: "RAG", detail: "Listed approach" },
          { title: "Generative AI", detail: "Listed technology" },
          { title: "Knowledge system", detail: "Project outcome" },
        ],
      },
    ],
  },
};
