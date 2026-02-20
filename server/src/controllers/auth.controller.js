import User from '../models/User.js';
import { generateTokens, verifyRefreshToken } from '../utils/jwt.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';
import { deleteOldAvatar } from '../middleware/upload.js';

// Helper function to create and send token response
const createSendToken = (user, statusCode, res) => {
  const tokens = generateTokens({
    id: user._id,
    role: user.role,
    email: user.email,
  });

  // Remove password from output
  user.password = undefined;

  res.status(statusCode).json({
    status: 'success',
    tokens,
    data: {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        isActive: user.isActive,
        isEmailVerified: user.isEmailVerified,
        createdAt: user.createdAt,
      },
    },
  });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const register = catchAsync(async (req, res, next) => {
  const {
    firstName,
    lastName,
    username,
    email,
    password,
    role,
    phone,
    address,
    dateOfBirth,
    employeeInfo,
    clientInfo,
  } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({
    $or: [{ email }, { username }],
  });

  if (existingUser) {
    if (existingUser.email === email) {
      return next(new AppError('Email already registered', 400));
    }
    if (existingUser.username === username) {
      return next(new AppError('Username already taken', 400));
    }
  }

  // Create user instance
  const user = new User({
    firstName,
    lastName,
    username,
    email,
    password, // Will be hashed below
    role: role || 'client',
    phone,
    address,
    dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
    employeeInfo,
    clientInfo,
  });

  // Hash password using the instance method
  user.password = await user.hashPassword(password);

  // Save user
  const newUser = await user.save();

  createSendToken(newUser, 201, res);
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = catchAsync(async (req, res, next) => {
  const { usernameOrEmail, password } = req.body;

  // 1) Check if username/email and password exist
  if (!usernameOrEmail || !password) {
    return next(new AppError('Please provide username/email and password', 400));
  }

  // 2) Find user by username or email
  const user = await User.findOne({
    $or: [
      { email: usernameOrEmail.toLowerCase() },
      { username: usernameOrEmail.toLowerCase() },
    ],
  }).select('+password');

  // 3) Check if user exists and password is correct
  if (!user || !(await user.comparePassword(password))) {
    // Increment login attempts if user exists
    if (user) {
      await user.incrementLoginAttempts();
    }
    return next(new AppError('Incorrect username/email or password', 401));
  }

  // 4) Check if account is locked
  if (user.isLocked()) {
    return next(
      new AppError(
        'Account is temporarily locked due to too many failed login attempts. Please try again later.',
        423
      )
    );
  }

  // 5) Check if account is active
  if (!user.isActive) {
    return next(
      new AppError('Your account has been deactivated. Please contact support.', 401)
    );
  }

  // 6) Reset login attempts on successful login
  if (user.loginAttempts > 0) {
    await user.updateOne({
      $set: { loginAttempts: 0 },
      $unset: { lockUntil: 1 },
    });
  }

  // 7) Update last login
  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  // 8) Increment login attempts
  user.loginAttempts = user.loginAttempts + 1;
  await user.save({ validateBeforeSave: false });

  // 9) Generate and send token
  createSendToken(user, 200, res);
});

// @desc    Refresh access token
// @route   POST /api/auth/refresh-token
// @access  Public
const refreshToken = catchAsync(async (req, res, next) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return next(new AppError('Refresh token is required', 400));
  }

  // Verify refresh token
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (error) {
    return next(new AppError('Invalid refresh token', 401));
  }

  // Find user
  const user = await User.findById(decoded.id);

  if (!user || !user.isActive) {
    return next(new AppError('User not found or inactive', 401));
  }

  // Generate new tokens
  const tokens = generateTokens({
    id: user._id,
    role: user.role,
    email: user.email,
  });

  res.status(200).json({
    status: 'success',
    tokens,
  });
});

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
        avatar: user.avatar,
        dateOfBirth: user.dateOfBirth,
        isActive: user.isActive,
        isEmailVerified: user.isEmailVerified,
        employeeInfo: user.employeeInfo,
        clientInfo: user.clientInfo,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    },
  });
});

// @desc    Update user profile
// @route   PATCH /api/auth/update-profile
// @access  Private
const updateProfile = catchAsync(async (req, res, next) => {
  const { firstName, lastName, phone, address, dateOfBirth, avatar } = req.body;

  // Build update object
  const updateData = {};
  if (firstName) updateData.firstName = firstName;
  if (lastName) updateData.lastName = lastName;
  if (phone !== undefined) updateData.phone = phone;
  if (address) updateData.address = address;
  if (dateOfBirth) updateData.dateOfBirth = new Date(dateOfBirth);
  if (avatar !== undefined) updateData.avatar = avatar;

  const user = await User.findByIdAndUpdate(
    req.user.id,
    updateData,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
        avatar: user.avatar,
        dateOfBirth: user.dateOfBirth,
        updatedAt: user.updatedAt,
      },
    },
  });
});

// @desc    Change password
// @route   POST /api/auth/change-password
// @access  Private
const changePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  // 1) Get user with password
  const user = await User.findById(req.user.id).select('+password');

  // 2) Check current password
  if (!(await user.comparePassword(currentPassword))) {
    return next(new AppError('Current password is incorrect', 401));
  }

  // 3) Hash and update password
  user.password = await user.hashPassword(newPassword);
  user.passwordChangedAt = Date.now() - 1000;
  await user.save();

  // 4) Generate new tokens
  createSendToken(user, 200, res);
});

// @desc    Upload avatar
// @route   POST /api/auth/upload-avatar
// @access  Private
const uploadAvatar = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please upload an image file', 400));
  }

  const user = await User.findById(req.user.id);

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  // Delete old avatar if exists
  if (user.avatar) {
    const oldAvatarPath = user.avatar.replace('/uploads/', 'uploads/');
    deleteOldAvatar(oldAvatarPath);
  }

  // Get the relative path for storage in DB
  const avatarUrl = `/uploads/avatars/${user.role}/${req.file.filename}`;
  
  // Update user with new avatar URL
  user.avatar = avatarUrl;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    status: 'success',
    message: 'Avatar uploaded successfully',
    data: {
      avatar: avatarUrl,
    },
  });
});

// @desc    Delete avatar
// @route   DELETE /api/auth/avatar
// @access  Private
const deleteAvatar = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  if (!user.avatar) {
    return next(new AppError('No avatar to delete', 400));
  }

  // Delete avatar file
  const avatarPath = user.avatar.replace('/uploads/', 'uploads/');
  deleteOldAvatar(avatarPath);

  // Remove avatar from user
  user.avatar = undefined;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    status: 'success',
    message: 'Avatar deleted successfully',
  });
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = catchAsync(async (req, res, next) => {
  // In a stateless JWT setup, the client is responsible for removing tokens
  // Here we can optionally blacklist tokens or just return success
  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully',
  });
});

export {
  register,
  login,
  refreshToken,
  getMe,
  updateProfile,
  changePassword,
  uploadAvatar,
  deleteAvatar,
  logout,
};
