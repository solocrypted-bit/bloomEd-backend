const { Student, StudentEnrollmentSnapshot } = require('../models');

async function captureEnrollmentSnapshot(academicYear) {
  if (typeof academicYear !== 'string' || !academicYear.trim()) {
    throw new TypeError('An academic year is required to record student enrollment.');
  }
  const studentCount = await Student.countDocuments({ status: { $ne: 'inactive' } });
  return StudentEnrollmentSnapshot.findOneAndUpdate(
    { academicYear: academicYear.trim() },
    { $set: { studentCount } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  ).lean();
}

module.exports = { captureEnrollmentSnapshot };
