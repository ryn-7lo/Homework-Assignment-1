// Client-side rules mirror the Mongoose schemas so users get instant feedback.
// The server re-validates everything.

export function normalizeCourseId(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ').toUpperCase();
}

export function validateStudent({ name, studentId, phone, zip }) {
  const errors = {};
  const n = name.trim();
  const id = studentId.trim();
  const p = phone.trim();
  const z = zip.trim();

  if (!n) errors.name = 'Name is required.';
  else if (n.length > 100) errors.name = 'Name must be 100 characters or fewer.';

  if (!id) errors.studentId = 'Student ID is required.';
  else if (!/^\d{1,10}$/.test(id)) errors.studentId = 'Student ID must be 1 to 10 digits.';

  if (!p) errors.phone = 'Phone number is required.';
  else if (!/^[0-9()+.\-\s]{7,20}$/.test(p) || (p.match(/\d/g) || []).length < 7) {
    errors.phone = 'Phone must contain at least 7 digits (e.g. 555-1234).';
  }

  if (!z) errors.zip = 'ZIP code is required.';
  else if (!/^\d{5}(-\d{4})?$/.test(z)) errors.zip = 'ZIP code must be 5 digits (or ZIP+4, e.g. 77001-1234).';

  return errors;
}

export function validateCourse({ courseId, courseName }) {
  const errors = {};
  const id = normalizeCourseId(courseId);
  const n = courseName.trim();

  if (!id) errors.courseId = 'Course ID is required.';
  else if (!/^[A-Z0-9][A-Z0-9 -]{0,19}$/.test(id)) {
    errors.courseId = 'Use letters, numbers, spaces or hyphens (max 20), e.g. CIS 3339.';
  }

  if (!n) errors.courseName = 'Course name is required.';
  else if (n.length > 150) errors.courseName = 'Course name must be 150 characters or fewer.';

  return errors;
}
