import type { LanguageCode } from "@/types";

export interface UIStrings {
  appName: string;
  tagline: string;
  nav: {
    home: string;
    about: string;
    academics: string;
    departments: string;
    admissions: string;
    facilities: string;
    campusLife: string;
    studentCorner: string;
    resources: string;
    notices: string;
    contact: string;
    login: string;
    register: string;
    dashboard: string;
    facultyPortal: string;
    adminPanel: string;
  };
  hero: {
    heading: string;
    description: string;
    searchPlaceholder: string;
    academicsCta: string;
    admissionsCta: string;
  };
  workbook: {
    marksLabel: string;
    reviewedBadge: string;
    sampleBadge: string;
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
    appName: "Kasturi College of Engineering",
    tagline: "Engineering Education, Structured Learning & Campus Innovation",
    nav: {
      home: "Home",
      about: "About",
      academics: "Academics",
      departments: "Departments",
      admissions: "Admissions",
      facilities: "Facilities",
      campusLife: "Campus Life",
      studentCorner: "Student Corner",
      resources: "Study Resources",
      notices: "Notices",
      contact: "Contact",
      login: "Login",
      register: "Register",
      dashboard: "Student Portal",
      facultyPortal: "Faculty Portal",
      adminPanel: "Admin Dashboard",
    },
    hero: {
      heading: "Welcome to Kasturi College of Engineering",
      description:
        "Explore engineering programs, department laboratories, structured study resources, student and faculty portals, and campus updates in one unified academic platform.",
      searchPlaceholder: "Search departments, courses, subjects, questions, faculty, notices, or resources...",
      academicsCta: "Explore Academics",
      admissionsCta: "Admissions Information",
    },
    workbook: {
      marksLabel: "Marks",
      reviewedBadge: "Faculty Reviewed (Demo Workflow)",
      sampleBadge: "Demo Sample Answer (Not Official)",
      pendingBadge: "Pending Review",
      demoNotice:
        "Demonstration Resource Notice: Sample answers and study materials are illustrative examples and are not official university/college examination documents.",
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
    appName: "Kasturi College of Engineering",
    tagline: "इंजीनियरिंग शिक्षा, संरचित अध्ययन और परिसर नवाचार",
    nav: {
      home: "होम",
      about: "परिचय",
      academics: "शैक्षणिक",
      departments: "विभाग",
      admissions: "प्रवेश",
      facilities: "सुविधाएं",
      campusLife: "कैंपस जीवन",
      studentCorner: "छात्र कॉर्नर",
      resources: "अध्ययन संसाधन",
      notices: "सूचनाएं",
      contact: "संपर्क",
      login: "लॉगिन",
      register: "पंजीकरण",
      dashboard: "छात्र पोर्टल",
      facultyPortal: "संकाय पोर्टल",
      adminPanel: "प्रशासन डैशबोर्ड",
    },
    hero: {
      heading: "Welcome to Kasturi College of Engineering",
      description:
        "इंजीनियरिंग पाठ्यक्रम, विभाग प्रयोगशालाएं, संरचित अध्ययन सामग्री, छात्र और संकाय पोर्टल, तथा परिसर सूचनाएं एक ही स्थान पर देखें।",
      searchPlaceholder: "विभाग, पाठ्यक्रम, विषय, प्रश्न, संकाय, सूचना या संसाधन खोजें...",
      academicsCta: "शैक्षणिक जानकारी देखें",
      admissionsCta: "प्रवेश जानकारी",
    },
    workbook: {
      marksLabel: "अंक",
      reviewedBadge: "संकाय समीक्षित (डेमो कार्यप्रवाह)",
      sampleBadge: "डेमो नमूना उत्तर (आधिकारिक नहीं)",
      pendingBadge: "समीक्षा लंबित",
      demoNotice:
        "प्रदर्शन सामग्री सूचना: ये नमूना उत्तर केवल अध्ययन संरचना दिखाने के लिए हैं, आधिकारिक परीक्षा दस्तावेज नहीं हैं।",
      keywords: "प्रमुख शब्द (Keywords)",
      examTip: "परीक्षा लेखन सुझाव",
      formulas: "प्रमुख सूत्र और प्रतीक",
      diagrams: "नामांकित आरेख",
      examples: "उदाहरण",
      applications: "व्यावहारिक उपयोग",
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
    appName: "Kasturi College of Engineering",
    tagline: "अभियांत्रिकी शिक्षण, संरचित अभ्यास आणि कॅम्पस नवोपक्रम",
    nav: {
      home: "मुख्यपृष्ठ",
      about: "माहिती",
      academics: "शैक्षणिक",
      departments: "विभाग",
      admissions: "प्रवेश",
      facilities: "सुविधा",
      campusLife: "कॅम्पस जीवन",
      studentCorner: "विद्यार्थी कॉर्नर",
      resources: "अभ्यास संसाधने",
      notices: "सूचना",
      contact: "संपर्क",
      login: "लॉगिन",
      register: "नोंदणी",
      dashboard: "विद्यार्थी पोर्टल",
      facultyPortal: "प्राध्यापक पोर्टल",
      adminPanel: "प्रशासन डॅशबोर्ड",
    },
    hero: {
      heading: "Welcome to Kasturi College of Engineering",
      description:
        "अभियांत्रिकी अभ्यासक्रम, विभाग प्रयोगशाळा, संरचित अभ्यास साहित्य, विद्यार्थी व प्राध्यापक पोर्टल आणि महाविद्यालयीन सूचना एकाच ठिकाणी पहा.",
      searchPlaceholder: "विभाग, अभ्यासक्रम, विषय, प्रश्न, प्राध्यापक किंवा सूचना शोधा...",
      academicsCta: "शैक्षणिक माहिती पहा",
      admissionsCta: "प्रवेश माहिती",
    },
    workbook: {
      marksLabel: "गुण",
      reviewedBadge: "प्राध्यापक तपासलेले (डेमो प्रक्रिया)",
      sampleBadge: "डेमो नमुना उत्तर (अधिकृत नाही)",
      pendingBadge: "तपासणी प्रलंबित",
      demoNotice:
        "प्रात्यक्षिक साहित्य सूचना: ही नमुना उत्तरे अभ्यासासाठी उदाहरण म्हणून आहेत, अधिकृत परीक्षा कागदपत्रे नाहीत.",
      keywords: "महत्त्वाचे शब्द (Keywords)",
      examTip: "परीक्षा लेखन टीप",
      formulas: "महत्त्वाची सूत्रे आणि चिन्हे",
      diagrams: "नामनिर्देशित आकृत्या",
      examples: "सोडवलेली उदाहरणे",
      applications: "व्यावहारिक उपयोग",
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
