const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError, sendSuccess, asyncHandler } = require('../utils/apiResponse');
const { registerSchema, loginSchema } = require('../validators/schemas');

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function setAuthCookie(res, token) {
  res.cookie('campusloop_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

exports.register = asyncHandler(async (req, res) => {
  const data = registerSchema.parse(req.body);

  const existing = await User.findOne({ email: data.email.toLowerCase() });
  if (existing) {
    throw new AppError('An account with this college email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(data.password, 10);

  // Public registration always creates a student account
  const user = await User.create({
    fullName: data.fullName,
    email: data.email.toLowerCase(),
    USN: data.USN.toUpperCase(),
    passwordHash,
    department: data.department,
    year: data.year,
    role: 'student',
    accountStatus: 'active'
  });

  const token = signToken(user);
  setAuthCookie(res, token);

  sendSuccess(res, {
    statusCode: 201,
    message: 'Student account created successfully.',
    data: {
      token,
      user: user.toSafeObject()
    }
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);

  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (user.accountStatus !== 'active') {
    throw new AppError('This account has been deactivated. Please contact an administrator.', 403);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken(user);
  setAuthCookie(res, token);

  sendSuccess(res, {
    message: 'Logged in successfully.',
    data: {
      token,
      user: user.toSafeObject()
    }
  });
});

exports.logout = asyncHandler(async (req, res) => {
  res.clearCookie('campusloop_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  });
  sendSuccess(res, { message: 'Logged out successfully.' });
});

exports.me = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    message: 'Current user fetched.',
    data: { user: req.user.toSafeObject() }
  });
});
