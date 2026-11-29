const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegisterInput(body = {}) {
  const errors = {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const studentOrStaffId =
    typeof body.student_or_staff_id === 'string' ? body.student_or_staff_id.trim() : '';

  if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters';
  }
  if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address';
  }
  if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }
  if (studentOrStaffId.length < 2) {
    errors.student_or_staff_id = 'Student or Staff ID is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      name,
      email,
      password,
      student_or_staff_id: studentOrStaffId,
    },
  };
}

function validateLoginInput(body = {}) {
  const errors = {};
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address';
  }
  if (!password) {
    errors.password = 'Password is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { email, password },
  };
}

module.exports = {
  validateRegisterInput,
  validateLoginInput,
};
