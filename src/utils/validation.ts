export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

const MAX_PDF_BYTES = 25 * 1024 * 1024; // 25 MB

export function validatePdfFile(file: {
  name: string;
  type: string;
  size: number;
}): FileValidationResult {
  const lowerName = file.name.toLowerCase();
  const hasPdfExt = lowerName.endsWith('.pdf');
  const hasPdfMime = file.type === 'application/pdf' || file.type === '';

  if (!hasPdfExt || (!hasPdfMime && !lowerName.endsWith('.pdf'))) {
    return {
      valid: false,
      error: `"${file.name}" is not a valid PDF file. Please upload a .pdf research paper.`,
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: `"${file.name}" appears to be empty.`,
    };
  }

  if (file.size > MAX_PDF_BYTES) {
    return {
      valid: false,
      error: `"${file.name}" exceeds the 25 MB browser storage limit.`,
    };
  }

  return { valid: true };
}

export interface AuthValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLoginForm(email: string, password: string): AuthValidationResult {
  const errors: Record<string, string> = {};
  if (!email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Enter a valid academic or personal email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateRegisterForm(input: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  institution: string;
}): AuthValidationResult {
  const errors: Record<string, string> = {};

  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }
  if (!input.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(input.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!input.password) {
    errors.password = 'Password is required.';
  } else if (input.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  }
  if (input.password !== input.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  if (!input.institution.trim()) {
    errors.institution = 'University or research organization is required.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^_+|_+$/g, '') || 'summary';
}
