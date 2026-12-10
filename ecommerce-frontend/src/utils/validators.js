export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim())

export const validateContact = (values) => {
  const errors = {}
  if (!values.name.trim() || values.name.trim().length < 2) errors.name = 'Please enter your name (at least 2 characters).'
  if (!isEmail(values.email)) errors.email = 'Please enter a valid email address.'
  if (!values.subject.trim() || values.subject.trim().length < 3) errors.subject = 'Please add a subject (at least 3 characters).'
  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = 'Please write a message of at least 10 characters.'
  } else if (values.message.length > 2000) {
    errors.message = 'Message must be 2000 characters or fewer.'
  }
  return errors
}

export const validateLogin = ({ email, password }) => {
  const errors = {}
  if (!email.trim()) errors.email = 'Email is required.'
  else if (!isEmail(email)) errors.email = 'Please enter a valid email address.'
  if (!password) errors.password = 'Password is required.'
  return errors
}

export const validateRegister = ({ name, email, password, confirmPassword, accepted }) => {
  const errors = {}
  if (!name.trim() || name.trim().length < 2) errors.name = 'Please enter your full name.'
  if (!isEmail(email)) errors.email = 'Please enter a valid email address.'
  if (!password || password.length < 6) errors.password = 'Password must be at least 6 characters.'
  if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.'
  if (!accepted) errors.accepted = 'Please accept the terms to create an account.'
  return errors
}

export const validateCheckout = (values) => {
  const errors = {}
  if (!values.fullName.trim() || values.fullName.trim().length < 2) errors.fullName = 'Full name is required.'
  if (!values.street.trim()) errors.street = 'Street address is required.'
  if (!values.city.trim()) errors.city = 'City is required.'
  if (!values.state.trim()) errors.state = 'State / province is required.'
  if (!values.postalCode.trim()) errors.postalCode = 'Postal code is required.'
  if (!values.country.trim()) errors.country = 'Country is required.'
  if (!['COD', 'Card', 'UPI'].includes(values.paymentMethod)) errors.paymentMethod = 'Choose a payment method.'
  return errors
}

export const validateProduct = (values) => {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Product name is required.'
  if (!values.description.trim()) errors.description = 'Description is required.'
  if (values.price === '' || Number(values.price) < 0 || Number.isNaN(Number(values.price))) {
    errors.price = 'Enter a valid price (0 or more).'
  }
  if (!values.category.trim()) errors.category = 'Category is required.'
  if (values.stock === '' || !Number.isInteger(Number(values.stock)) || Number(values.stock) < 0) {
    errors.stock = 'Stock must be a whole number (0 or more).'
  }
  if (values.rating !== '' && (Number(values.rating) < 0 || Number(values.rating) > 5)) {
    errors.rating = 'Rating must be between 0 and 5.'
  }
  return errors
}
