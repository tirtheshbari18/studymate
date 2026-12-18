import type { LanguageCode } from "@/types";

export interface UIStrings {
  appName: string;
  tagline: string;
  nav: {
    home: string;
    browse: string;
    subjects: string;
    tools: string;
    howItWorks: string;
    about: string;
    contact: string;
    login: string;
    register: string;
    dashboard: string;
    teacherPortal: string;
    adminPanel: string;
  };
  hero: {
    heading: string;
    description: string;
    searchPlaceholder: string;
    browseCta: string;
    exploreCta: string;
  };
  workbook: {
    marksLabel: string;
    verifiedBadge: string;
    pendingBadge: string;
    demoNotice: string;
    keywords: string;
    examTip: string;
    formulas: string;
    diagrams: string;
    examples: string;
    applications: string;
    conclusion: string;
    references: string;
    distractionFree: string;
    copyAnswer: string;
    printAnswer: string;
    downloadPdf: string;
    reportError: string;
  };
  languageNames: Record<LanguageCode, string>;
}

export const translations: Record<LanguageCode, UIStrings> = {
  en: {
    appName: "ExamEase",
    tagline: "Study Smarter. Write Better. Score Better.",
    nav: {
      home: "Home",
      browse: "Browse Workbooks",
      subjects: "Subjects",
      tools: "Study Tools",
      howItWorks: "How It Works",
      about: "About Us",
      contact: "Contact",
      login: "Login",
      register: "Register",
      dashboard: "Student Dashboard",
      teacherPortal: "Teacher Portal",
      adminPanel: "Admin Panel",
    },
    hero: {
      heading: "Your Smartest Way to Prepare for Exams.",
      description:
        "Find syllabus-based, marks-wise answers and learn exactly how to write them in your examinations.",
      searchPlaceholder: "Search questions, subjects, chapters, formulas, or keywords...",
      browseCta: "Browse Workbooks",
      exploreCta: "Explore Subjects",
    },
    workbook: {
      marksLabel: "Marks",
      verifiedBadge: "Teacher Reviewed (Demo Sample)",
      pendingBadge: "Pending Review",
      demoNotice:
        "Demonstration Content: This material illustrates ExamEase answer structuring. Always cross-check against your official syllabus.",
      keywords: "Important Keywords to Highlight",
      examTip: "Exam-Writing Tip",
      formulas: "Key Formulas & Symbols",
      diagrams: "Labeled Diagrams",
      examples: "Worked Examples",
      applications: "Practical Applications",
      conclusion: "Conclusion",
      references: "References & Attribution",
      distractionFree: "Reading Mode",
      copyAnswer: "Copy Answer",
      printAnswer: "Print",
      downloadPdf: "Download PDF",
      reportError: "Report Error",
    },
    languageNames: {
      en: "English",
      hi: "हिन्दी (Hindi)",
      mr: "मराठी (Marathi)",
    },
  },
  hi: {
    appName: "ExamEase",
    tagline: "स्मार्ट अध्ययन करें। बेहतर लिखें। अधिक अंक पाएं।",
    nav: {
      home: "होम",
      browse: "वर्कबुक ब्राउज़ करें",
      subjects: "विषय",
      tools: "अध्ययन उपकरण",
      howItWorks: "यह कैसे काम करता है",
      about: "हमारे बारे में",
      contact: "संपर्क",
      login: "लॉगिन",
      register: "पंजीकरण",
      dashboard: "छात्र डैशबोर्ड",
      teacherPortal: "शिक्षक पोर्टल",
      adminPanel: "एडमिन पैनल",
    },
    hero: {
      heading: "परीक्षा की तैयारी का आपका सबसे स्मार्ट तरीका।",
      description:
        "पाठ्यक्रम आधारित, अंक-वार उत्तर खोजें और जानें कि परीक्षा में उन्हें सही तरीके से कैसे लिखा जाए।",
      searchPlaceholder: "प्रश्न, विषय, अध्याय, सूत्र या मुख्य शब्द खोजें...",
      browseCta: "वर्कबुक देखें",
      exploreCta: "विषय देखें",
    },
    workbook: {
      marksLabel: "अंक",
      verifiedBadge: "शिक्षक समीक्षित (डेमो नमूना)",
      pendingBadge: "समीक्षा लंबित",
      demoNotice:
        "प्रदर्शन सामग्री: यह उत्तर प्रस्तुति दिखाने के लिए है। कृपया अपने आधिकारिक पाठ्यक्रम से मिलान करें।",
      keywords: "मुख्य शब्द (Keywords)",
      examTip: "परीक्षा लेखन सुझाव",
      formulas: "प्रमुख सूत्र और प्रतीक",
      diagrams: "नामांकित आरेख",
      examples: "उदाहरण",
      applications: "उपयोग",
      conclusion: "निष्कर्ष",
      references: "संदर्भ",
      distractionFree: "पठन मोड",
      copyAnswer: "उत्तर कॉपी करें",
      printAnswer: "प्रिंट",
      downloadPdf: "PDF डाउनलोड",
      reportError: "त्रुटि रिपोर्ट करें",
    },
    languageNames: {
      en: "English",
      hi: "हिन्दी (Hindi)",
      mr: "मराठी (Marathi)",
    },
  },
  mr: {
    appName: "ExamEase",
    tagline: "स्मार्ट अभ्यास करा. उत्तम लिहा. अधिक गुण मिळवा.",
    nav: {
      home: "मुख्यपृष्ठ",
      browse: "वर्कबुक पहा",
      subjects: "विषय",
      tools: "अभ्यास साधने",
      howItWorks: "कसे कार्य करते",
      about: "आमच्याबद्दल",
      contact: "संपर्क",
      login: "लॉगिन",
      register: "नोंदणी",
      dashboard: "विद्यार्थी डॅशबोर्ड",
      teacherPortal: "शिक्षक पोर्टल",
      adminPanel: "अॅडमिन पॅनेल",
    },
    hero: {
      heading: "परीक्षेच्या तयारीचा तुमचा सर्वात स्मार्ट मार्ग.",
      description:
        "अभ्यासक्रमावर आधारित, गुणांनुसार उत्तरे शोधा आणि परीक्षेत ती नेमकी कशी लिहावीत ते शिका.",
      searchPlaceholder: "प्रश्न, विषय, प्रकरण, सूत्रे किंवा महत्त्वाचे शब्द शोधा...",
      browseCta: "वर्कबुक पहा",
      exploreCta: "विषय पहा",
    },
    workbook: {
      marksLabel: "गुण",
      verifiedBadge: "शिक्षक तपासलेले (डेमो नमुना)",
      pendingBadge: "तपासणी प्रलंबित",
      demoNotice:
        "प्रात्यक्षिक साहित्य: हे उत्तर रचनेचे उदाहरण आहे. कृपया अधिकृत अभ्यासक्रमाशी पडताळणी करा.",
      keywords: "महत्त्वाचे शब्द (Keywords)",
      examTip: "परीक्षा लेखन टीप",
      formulas: "महत्त्वाची सूत्रे आणि चिन्हे",
      diagrams: "नामनिर्देशित आकृत्या",
      examples: "सोडवलेली उदाहरणे",
      applications: "उपयोग",
      conclusion: "निष्कर्ष",
      references: "संदर्भ",
      distractionFree: "वाचन मोड",
      copyAnswer: "उत्तर कॉपी करा",
      printAnswer: "प्रिंट",
      downloadPdf: "PDF डाउनलोड",
      reportError: "चूक कळवा",
    },
    languageNames: {
      en: "English",
      hi: "हिन्दी (Hindi)",
      mr: "मराठी (Marathi)",
    },
  },
};

export function getUIStrings(lang?: string | null): UIStrings {
  if (lang === "hi") return translations.hi;
  if (lang === "mr") return translations.mr;
  return translations.en;
}
