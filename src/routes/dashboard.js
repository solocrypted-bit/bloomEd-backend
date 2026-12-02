/**
 * @openapi
 * /api/dashboard:
 *   get:
 *     tags: [Dashboard]
 *     summary: Fetch persisted school dashboard metrics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard overview returned successfully
 */
const express = require('express');
const { authenticate, authorize, asyncHandler } = require('../middleware/auth');
const {
  Student,
  Teacher,
  ClassRecord,
  FeeRecord,
  SchoolSettings,
  StudentEnrollmentSnapshot
} = require('../models');
const { captureEnrollmentSnapshot } = require('../services/enrollment-history');

const router = express.Router();

/**
 * @openapi
 * /api/dashboard/enrollment-history:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get student counts recorded for each academic session
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Enrollment snapshots
 */
router.get('/dashboard/enrollment-history', authenticate, authorize(['admin']), asyncHandler(async (req, res) => {
  const settings = await SchoolSettings.findOne({ key: 'global' }).select('academicYear').lean();
  if (!settings?.academicYear) {
    throw Object.assign(new Error('The school academic year has not been configured.'), { status: 409 });
  }
  await captureEnrollmentSnapshot(settings.academicYear);
  const history = await StudentEnrollmentSnapshot.find()
    .select('academicYear studentCount')
    .sort({ academicYear: 1 })
    .lean();
  return res.json(history.map(({ academicYear, studentCount }) => ({ academicYear, studentCount })));
}));

router.get('/', authenticate, authorize(['admin', 'teacher', 'student', 'parent']), asyncHandler(async (req, res) => {
  const [settings, totalStudents, totalTeachers, totalClasses, feeTotals] = await Promise.all([
    SchoolSettings.findOne({ key: 'global' }).lean(),
    Student.countDocuments(),
    Teacher.countDocuments(),
    ClassRecord.countDocuments(),
    req.user.role === 'admin'
      ? FeeRecord.aggregate([{ $group: { _id: null, balance: { $sum: '$balance' } } }])
      : Promise.resolve([])
  ]);

  res.json({
    overview: {
      schoolName: settings ? settings.schoolName : null,
      role: req.user.role,
      totalStudents,
      totalTeachers,
      totalClasses,
      feeBalance: req.user.role === 'admin'
        ? (feeTotals.length ? feeTotals[0].balance : 0)
        : null
    }
  });
}));

module.exports = router;
