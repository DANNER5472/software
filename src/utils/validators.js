export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const validatePhone = (phone) => {
  const regex = /^[0-9]{8,15}$/;
  return regex.test(phone.replace(/\s/g, ''));
};

export const validateRequired = (value) => {
  return value && value.trim().length > 0;
};

export const validateMinLength = (value, minLength) => {
  return value && value.length >= minLength;
};

export const validateMaxLength = (value, maxLength) => {
  return value && value.length <= maxLength;
};

export const validateEventForm = (formData) => {
  const errors = {};

  if (!validateRequired(formData.title)) {
    errors.title = 'El título es requerido';
  }

  if (!validateRequired(formData.date)) {
    errors.date = 'La fecha es requerida';
  }

  if (!validateRequired(formData.client)) {
    errors.client = 'El cliente es requerido';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validateClientForm = (formData) => {
  const errors = {};

  if (!validateRequired(formData.name)) {
    errors.name = 'El nombre es requerido';
  }

  if (!validateRequired(formData.email)) {
    errors.email = 'El email es requerido';
  } else if (!validateEmail(formData.email)) {
    errors.email = 'El email no es válido';
  }

  if (formData.phone && !validatePhone(formData.phone)) {
    errors.phone = 'El teléfono no es válido';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};