// Products catalog (level 2 sample)
const PRODUCTS = [
  { id: 1, title: "Maths Workbook - Primary", price: 1200, cat: "Primary", rating: 4.8,
    images: ["#",""], teacher: "Aisha Bello", format: "PDF", desc: "Complete workbook for primary maths.", curriculum:["Numbers","Algebra","Geometry"], downloads: 120 },
  { id: 2, title: "English Grammar Pack", price: 900, cat: "Primary", rating: 4.6,
    images: ["#",""], teacher: "Emeka Okoro", format: "PDF", desc: "Grammar exercises and answers.", curriculum:["Tenses","Comprehension"], downloads: 85 },
  { id: 3, title: "WAEC Past Questions (2010-2024)", price: 3000, cat: "WAEC", rating: 4.9,
    images: ["#","#","#"], teacher: "ExamBoard", format: "PDF", desc: "Consolidated WAEC past papers.", curriculum:["Past Questions"], downloads: 420 },
  { id: 4, title: "JAMB CBT Guide", price: 2500, cat: "JAMB", rating: 4.7,
    images: ["#"], teacher: "ExamCoach", format: "PDF", desc: "Mock tests and explanations.", curriculum:["Mock Tests"], downloads: 300 },
  { id: 5, title: "Science Experiment Kit (Teacher)", price: 4200, cat: "Secondary", rating: 4.5,
    images: ["#"], teacher: "Funke Ade", format: "Kit", desc: "Practical experiments resources.", curriculum:["Physics","Biology"], downloads: 60 },
  { id: 6, title: "Teacher Lesson Notes - All Subjects", price: 1800, cat: "Teachers", rating: 4.4,
    images: ["#"], teacher: "Various", format: "DOCX", desc: "Lesson-ready notes for teachers.", curriculum:["Syllabus"], downloads: 210 },
  { id: 7, title: "Handwriting Practice Book", price: 800, cat: "Primary", rating: 4.3,
    images: ["#"], teacher: "Manuals", format: "PDF", desc: "Beginner handwriting exercises.", curriculum:["Skills"], downloads: 40 },
  { id: 8, title: "Science Bundle (SS1)", price: 1800, cat: "Secondary", rating: 4.6,
    images: ["#"], teacher: "ScienceDept", format: "PDF", desc: "Bundle for SS1 science topics.", curriculum:["Chemistry","Biology"], downloads: 200 },
  { id: 9, title: "Mathematics Worksheets - JSS", price: 1500, cat: "Secondary", rating: 4.5,
    images: ["#"], teacher: "Aisha Bello", format: "PDF", desc: "JSS math practice worksheets.", curriculum:["Algebra","Ratio"], downloads: 110 }
];

// categories derived
const CATS = Array.from(new Set(PRODUCTS.map(p => p.cat))).sort();
