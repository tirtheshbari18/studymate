import Link from "next/link";
import { BookOpenCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="no-print border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070d18] text-slate-600 dark:text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f2942] dark:bg-blue-600 text-white">
                <BookOpenCheck className="h-4 w-4" />
              </div>
              <span className="text-base font-extrabold text-[#0f2942] dark:text-white">
                ExamEase
              </span>
            </div>
            <p className="text-xs leading-relaxed">
              Study Smarter. Write Better. Score Better. Free chapter-wise and marks-wise
              examination answer workbook platform built for school, diploma, and engineering
              students.
            </p>
            <p className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">
              Nirman Lab Showcase • Demonstration content clearly labeled.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Explore Workbooks
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/browse" className="hover:text-blue-600">
                  Browse All Workbooks
                </Link>
              </li>
              <li>
                <Link href="/universities/mumbai-university" className="hover:text-blue-600">
                  Mumbai University (Demo)
                </Link>
              </li>
              <li>
                <Link href="/universities/maharashtra-state-board" className="hover:text-blue-600">
                  Maharashtra State Board (Demo)
                </Link>
              </li>
              <li>
                <Link href="/subjects" className="hover:text-blue-600">
                  All Subjects
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-blue-600">
                  Global Search
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Student Tools
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/tools?tab=revision" className="hover:text-blue-600">
                  Quick Revision Mode
                </Link>
              </li>
              <li>
                <Link href="/tools?tab=practice" className="hover:text-blue-600">
                  Answer Practice Mode
                </Link>
              </li>
              <li>
                <Link href="/tools?tab=mock" className="hover:text-blue-600">
                  Mock Test Engine
                </Link>
              </li>
              <li>
                <Link href="/tools?tab=formulas" className="hover:text-blue-600">
                  Formula Library
                </Link>
              </li>
              <li>
                <Link href="/tools?tab=guide" className="hover:text-blue-600">
                  Answer Writing Guide
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Platform & Governance
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/about" className="hover:text-blue-600">
                  About ExamEase
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-blue-600">
                  Contact & Feedback
                </Link>
              </li>
              <li>
                <Link href="/dashboard" prefetch={false} className="hover:text-blue-600">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link href="/teacher" prefetch={false} className="hover:text-blue-600">
                  Teacher Portal
                </Link>
              </li>
              <li>
                <Link href="/admin" prefetch={false} className="hover:text-blue-600">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-6 text-xs sm:flex-row">
          <p>© {new Date().getFullYear()} ExamEase Educational Platform. Free & Open Access.</p>
          <p>
            Sample curricula are illustrative demonstration datasets — verify against official
            university/board syllabi.
          </p>
        </div>
      </div>
    </footer>
  );
}
