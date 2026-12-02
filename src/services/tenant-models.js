const {
  Announcement,
  Assignment,
  AssignmentSubmission,
  Attendance,
  BorrowedBook,
  ClassRecord,
  FeeRecord,
  Grade,
  Invoice,
  LibraryBook,
  LessonPlan,
  Message,
  Payment,
  Report,
  SchoolSettings,
  Student,
  StudentEnrollmentSnapshot,
  Teacher,
  TimetableEntry,
  User
} = require('../models');

const tenantModels = [
  Announcement,
  Assignment,
  AssignmentSubmission,
  Attendance,
  BorrowedBook,
  ClassRecord,
  FeeRecord,
  Grade,
  Invoice,
  LibraryBook,
  LessonPlan,
  Message,
  Payment,
  Report,
  SchoolSettings,
  Student,
  StudentEnrollmentSnapshot,
  Teacher,
  TimetableEntry,
  User
];

module.exports = { tenantModels };
