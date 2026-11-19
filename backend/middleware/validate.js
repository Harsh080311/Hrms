/**
 * Form Validation rules adhering strictly to coding challenge specifications:
 * - Name: Min 20 characters, Max 60 characters
 * - Address: Max 400 characters
 * - Password: 8-16 characters, at least one uppercase letter, at least one special character
 * - Email: Standard email format
 */

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;

function validateUserPayload(data, isUpdatePasswordOnly = false) {
  const errors = {};

  if (!isUpdatePasswordOnly) {
    // Validate Name
    if (!data.name || typeof data.name !== 'string') {
      errors.name = 'Name is required.';
    } else {
      const trimmedName = data.name.trim();
      if (trimmedName.length < 20 || trimmedName.length > 60) {
        errors.name = `Name must be between 20 and 60 characters (currently ${trimmedName.length} characters).`;
      }
    }

    // Validate Email
    if (!data.email || typeof data.email !== 'string') {
      errors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(data.email.trim())) {
      errors.email = 'Invalid email address format.';
    }

    // Validate Address
    if (!data.address || typeof data.address !== 'string') {
      errors.address = 'Address is required.';
    } else if (data.address.trim().length > 400) {
      errors.address = `Address cannot exceed 400 characters (currently ${data.address.trim().length} characters).`;
    }
  }

  // Validate Password (if provided)
  if (data.password !== undefined) {
    if (!data.password || typeof data.password !== 'string') {
      errors.password = 'Password is required.';
    } else if (!PASSWORD_REGEX.test(data.password)) {
      errors.password = 'Password must be 8-16 characters, contain at least one uppercase letter and at least one special character.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

function validateStorePayload(data) {
  const errors = {};

  if (!data.name || typeof data.name !== 'string') {
    errors.name = 'Store name is required.';
  } else {
    const trimmed = data.name.trim();
    if (trimmed.length < 3 || trimmed.length > 100) {
      errors.name = 'Store name must be between 3 and 100 characters.';
    }
  }

  if (!data.email || typeof data.email !== 'string') {
    errors.email = 'Store email is required.';
  } else if (!EMAIL_REGEX.test(data.email.trim())) {
    errors.email = 'Invalid store email address format.';
  }

  if (!data.address || typeof data.address !== 'string') {
    errors.address = 'Store address is required.';
  } else if (data.address.trim().length > 400) {
    errors.address = 'Store address cannot exceed 400 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

function validateRatingPayload(rating) {
  const num = parseInt(rating, 10);
  if (isNaN(num) || num < 1 || num > 5) {
    return {
      isValid: false,
      error: 'Rating must be an integer between 1 and 5.'
    };
  }
  return { isValid: true, rating: num };
}

module.exports = {
  validateUserPayload,
  validateStorePayload,
  validateRatingPayload,
  PASSWORD_REGEX,
  EMAIL_REGEX
};
