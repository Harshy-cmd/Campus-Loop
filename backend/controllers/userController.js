const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { AppError, sendSuccess, asyncHandler } = require('../utils/apiResponse');
const { updateProfileSchema, createOrganizerSchema } = require('../validators/schemas');

exports.getProfile = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    data: { user: req.user.toSafeObject() }
  });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const updates = updateProfileSchema.parse(req.body);
  const allowed = {};
  if (updates.fullName !== undefined) allowed.fullName = updates.fullName;
  if (updates.department !== undefined) allowed.department = updates.department;
  if (updates.year !== undefined) allowed.year = updates.year;
  if (updates.USN !== undefined) allowed.USN = updates.USN.toUpperCase();
  if (updates.profileImage !== undefined) allowed.profileImage = updates.profileImage;

  const updated = await User.findByIdAndUpdate(req.user._id, allowed, {
    new: true,
    runValidators: true
  });

  sendSuccess(res, {
    message: 'Profile updated successfully.',
    data: { user: updated.toSafeObject() }
  });
});

exports.listUsers = asyncHandler(async (req, res) => {
  const { role, status, search, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (role && ['student', 'organizer', 'admin'].includes(role)) filter.role = role;
  if (status && ['active', 'deactivated'].includes(status)) filter.accountStatus = status;
  if (search) {
    const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ fullName: rx }, { email: rx }, { USN: rx }, { department: rx }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    User.countDocuments(filter)
  ]);

  sendSuccess(res, {
    data: { users: users.map(u => u.toSafeObject()) },
    meta: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) }
  });
});

exports.getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found.', 404);
  sendSuccess(res, { data: { user: user.toSafeObject() } });
});

exports.updateUserStatus = asyncHandler(async (req, res) => {
  const { accountStatus } = req.body;
  if (!['active', 'deactivated'].includes(accountStatus)) {
    throw new AppError('Invalid accountStatus. Must be active or deactivated.', 400);
  }
  if (req.params.id === req.user._id.toString() && accountStatus === 'deactivated') {
    throw new AppError('Administrators cannot deactivate their own account.', 400);
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { accountStatus },
    { new: true, runValidators: true }
  );
  if (!user) throw new AppError('User not found.', 404);

  sendSuccess(res, {
    message: `Account ${accountStatus === 'active' ? 'activated' : 'deactivated'} successfully.`,
    data: { user: user.toSafeObject() }
  });
});

exports.createPrivilegedUser = asyncHandler(async (req, res) => {
  const data = createOrganizerSchema.parse(req.body);
  const existing = await User.findOne({ email: data.email.toLowerCase() });
  if (existing) throw new AppError('An account with this email already exists.', 409);

  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = await User.create({
    fullName: data.fullName,
    email: data.email.toLowerCase(),
    passwordHash,
    department: data.department,
    USN: (data.USN || 'ORG').toUpperCase(),
    year: data.year || 'Staff',
    role: data.role,
    accountStatus: 'active'
  });

  sendSuccess(res, {
    statusCode: 201,
    message: `${data.role} account created successfully.`,
    data: { user: user.toSafeObject() }
  });
});
