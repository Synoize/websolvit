import { z } from 'zod';

// Common password validation
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

// Username validation
const usernameSchema = z
  .string()
  .min(3, 'Username must be at least 3 characters')
  .max(30, 'Username cannot exceed 30 characters')
  .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores');

// Email validation
const emailSchema = z
  .string()
  .email('Please provide a valid email address')
  .min(5, 'Email is too short')
  .max(100, 'Email cannot exceed 100 characters');

// Phone validation
const phoneSchema = z
  .string()
  .regex(/^\+?[\d\s-()]+$/, 'Please provide a valid phone number')
  .optional()
  .or(z.literal(''));

// Role validation
const roleSchema = z.enum(['admin', 'employee', 'client'], {
  errorMap: () => ({ message: 'Role must be admin, employee, or client' }),
});

// Address validation
const addressSchema = z.object({
  street: z.string().optional().or(z.literal('')),
  city: z.string().optional().or(z.literal('')),
  state: z.string().optional().or(z.literal('')),
  zipCode: z.string().optional().or(z.literal('')),
  country: z.string().optional().or(z.literal('')),
}).optional();

// Employee info validation
const employeeInfoSchema = z.object({
  department: z.string().optional().or(z.literal('')),
  position: z.string().optional().or(z.literal('')),
  employeeId: z.string().optional().or(z.literal('')),
  hireDate: z.string().datetime().optional().or(z.literal('')),
  salary: z.number().positive().optional(),
}).optional();

// Client info validation
const clientInfoSchema = z.object({
  companyName: z.string().optional().or(z.literal('')),
  companyWebsite: z.string().url().optional().or(z.literal('')),
  industry: z.string().optional().or(z.literal('')),
}).optional();

// Register validation schema
const registerSchema = z.object({
  firstName: z
    .string()
    .min(1, 'First name is required')
    .max(50, 'First name cannot exceed 50 characters')
    .trim(),
  lastName: z
    .string()
    .min(1, 'Last name is required')
    .max(50, 'Last name cannot exceed 50 characters')
    .trim(),
  username: usernameSchema,
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
  role: roleSchema.default('client'),
  phone: phoneSchema,
  address: addressSchema,
  dateOfBirth: z.string().optional().or(z.literal('')),
  employeeInfo: employeeInfoSchema,
  clientInfo: clientInfoSchema,
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

// Login validation schema
const loginSchema = z.object({
  usernameOrEmail: z
    .string()
    .min(1, 'Username or email is required'),
  password: z
    .string()
    .min(1, 'Password is required'),
});

// Refresh token validation schema
const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

// Change password validation schema
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordSchema,
  confirmNewPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: 'New passwords do not match',
  path: ['confirmNewPassword'],
});

// Update profile validation schema
const updateProfileSchema = z.object({
  firstName: z
    .string()
    .min(1, 'First name is required')
    .max(50, 'First name cannot exceed 50 characters')
    .optional(),
  lastName: z
    .string()
    .min(1, 'Last name is required')
    .max(50, 'Last name cannot exceed 50 characters')
    .optional(),
  phone: phoneSchema,
  address: addressSchema,
  dateOfBirth: z.string().optional().or(z.literal('')),
  avatar: z.string().url().optional().or(z.literal('')),
}).partial();

export {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  changePasswordSchema,
  updateProfileSchema,
};
