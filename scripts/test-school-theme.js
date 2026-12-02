const assert = require('node:assert/strict');
const { SchoolSettings, StudentEnrollmentSnapshot } = require('../src/models');
const { validateSchoolLogo } = require('../src/services/school-logo');

function createSettings(primaryColor, schoolLogoOffsetX, schoolLogoOffsetY) {
  return new SchoolSettings({
    schoolId: 'school-test',
    key: 'global',
    schoolName: 'Test School',
    academicYear: '2026/2027',
    term: 'First Term',
    language: 'English',
    timezone: 'UTC',
    ...(primaryColor === undefined ? {} : { primaryColor }),
    ...(schoolLogoOffsetX === undefined ? {} : { schoolLogoOffsetX }),
    ...(schoolLogoOffsetY === undefined ? {} : { schoolLogoOffsetY })
  });
}

assert.equal(createSettings().primaryColor, '#16a34a');
assert.equal(createSettings().schoolLogoOffsetX, 0);
assert.equal(createSettings().schoolLogoOffsetY, 0);
assert.equal(createSettings('#123ABC').validateSync(), undefined);
assert.ok(createSettings('red').validateSync().errors.primaryColor);
assert.equal(createSettings(undefined, -25, 25).validateSync(), undefined);
assert.ok(createSettings(undefined, 26, 0).validateSync().errors.schoolLogoOffsetX);
assert.ok(createSettings(undefined, 0, 1.5).validateSync().errors.schoolLogoOffsetY);
assert.equal(new StudentEnrollmentSnapshot({
  schoolId: 'school-test',
  academicYear: '2026/2027',
  studentCount: 3
}).validateSync(), undefined);
assert.ok(new StudentEnrollmentSnapshot({
  schoolId: 'school-test',
  academicYear: '2026/2027',
  studentCount: -1
}).validateSync().errors.studentCount);
assert.equal(validateSchoolLogo(''), '');
assert.equal(validateSchoolLogo('data:image/png;base64,iVBORw0KGgo='), 'data:image/png;base64,iVBORw0KGgo=');
assert.throws(() => validateSchoolLogo('data:image/png;base64,YWJj'), /contents do not match/);
assert.throws(() => validateSchoolLogo('data:image/svg+xml;base64,PHN2Zz4='), /PNG, JPEG, or WebP/);
const oversizedPng = Buffer.concat([
  Buffer.from('89504e470d0a1a0a', 'hex'),
  Buffer.alloc(1024 * 1024 - 7)
]).toString('base64');
assert.throws(() => validateSchoolLogo(`data:image/png;base64,${oversizedPng}`), /no larger than 1 MB/);

console.log('School theme model checks passed.');
