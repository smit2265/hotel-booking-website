const User = require('../models/User');
const { generateToken } = require('../middleware/auth');
const { sendPasswordResetOTP, sendNewPartnerNotification, sendPartnerApprovalNotification, sendUserRegistrationEmail, sendPartnerRegistrationEmail } = require('../utils/email');
const crypto = require('crypto');

const passwordValid = p => p.length >= 8 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p);
const PASSWORD_MSG = 'Password must be at least 8 characters and include uppercase, lowercase, digit, and special character';

const serverError = (res, error) => res.status(500).json({
  success: false,
  message: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
});

// @desc    Register new user
// @route   POST /api/auth/signup
// @access  Public
exports.signup = async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }

    if (!passwordValid(password))
      return res.status(400).json({ success: false, message: PASSWORD_MSG });

    // Check if user exists
    const userExists = await User.findOne({ email: email.toLowerCase().trim() });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create user
    const isPartnerRole = ['user', 'partner'].includes(role) ? role : 'user';
    const user = await User.create({
      name,
      email,
      password,
      role: isPartnerRole,
      phone,
      isApproved: isPartnerRole === 'partner' ? false : true,
      approvalStatus: isPartnerRole === 'partner' ? 'pending' : 'approved'
    });

    if (user) {
      // If partner, send notification to admin
      if (user.role === 'partner') {
        // Send notification to admin
        sendNewPartnerNotification(user).catch(err => console.error('Failed to send admin notification:', err));
        // Send registration email to partner
        sendPartnerRegistrationEmail(user).catch(err => console.error('Failed to send partner registration email:', err));
        res.status(201).json({
          success: true,
          message: 'Partner registration successful! Your account is pending approval from admin.',
          token: generateToken(user._id),
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            approvalStatus: user.approvalStatus
          }
        });
      } else {
        // Send registration email to user
        sendUserRegistrationEmail(user).catch(err => console.error('Failed to send registration email:', err));
        
        res.status(201).json({
          success: true,
          token: generateToken(user._id),
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone
          }
        });
      }
    }
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Register new user (by partner/admin)
// @route   POST /api/auth/register-user
// @access  Private (Partner/Admin)
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Validate role - only admin can create admin users
    let userRole = 'user';
    if (req.user.role === 'admin' && role) {
      if (['user', 'partner', 'admin'].includes(role)) {
        userRole = role;
      }
    } else if (req.user.role === 'partner' && role === 'partner') {
      userRole = 'partner';
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: userRole,
      phone
    });

    if (user) {
      res.status(201).json({
        success: true,
        message: 'User created successfully',
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone
        }
      });
    }
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Register new partner (by partner/admin)
// @route   POST /api/auth/register-partner
// @access  Private (Partner/Admin)
exports.registerPartner = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create user with 'partner' role
    const user = await User.create({
      name,
      email,
      password,
      role: 'partner',
      phone
    });

    if (user) {
      res.status(201).json({
        success: true,
        message: 'Partner created successfully',
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone
        }
      });
    }
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    // Check if user exists
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if blocked
    if (user.isBlocked) {
      const blockMessage = user.role === 'partner' 
        ? 'Your partner account has been blocked. Please contact admin for assistance.' 
        : 'Your account has been blocked. Please contact admin for assistance.';
      return res.status(401).json({
        success: false,
        message: blockMessage
      });
    }

    // Check if partner is approved
    if (user.role === 'partner' && user.approvalStatus === 'pending') {
      return res.status(401).json({
        success: false,
        message: 'Your partner account is pending approval. Please wait for admin to approve your account.'
      });
    }

    if (user.role === 'partner' && user.approvalStatus === 'rejected') {
      return res.status(401).json({
        success: false,
        message: 'Your partner account has been rejected. Please contact admin for assistance.'
      });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    res.json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        bankDetails: user.bankDetails,
        approvalStatus: user.approvalStatus
      }
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    // Check if user is blocked
    if (user.isBlocked) {
      const blockMessage = user.role === 'partner' 
        ? 'Your partner account has been blocked. Please contact admin for assistance.' 
        : 'Your account has been blocked. Please contact admin for assistance.';
      return res.status(401).json({
        success: false,
        message: blockMessage
      });
    }
    
    res.json({
      success: true,
      user
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    // Check if user is blocked
    if (user.isBlocked) {
      const blockMessage = user.role === 'partner' 
        ? 'Your partner account has been blocked. Please contact admin for assistance.' 
        : 'Your account has been blocked. Please contact admin for assistance.';
      return res.status(401).json({
        success: false,
        message: blockMessage
      });
    }
    
    res.json({
      success: true,
      user
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, bankDetails } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }

    const updateData = { name: name.trim(), phone: phone?.trim() || '' };
    if (bankDetails) updateData.bankDetails = bankDetails;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({ success: true, user });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Forgot password — send OTP
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+resetOtp +resetOtpExpiry');
    if (!user) return res.status(404).json({ success: false, message: 'No account found with this email' });

    const otp = crypto.randomInt(100000, 999999).toString();
    user.resetOtp = otp;
    user.resetOtpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 min
    await user.save({ validateBeforeSave: false });

    await sendPasswordResetOTP(user.email, user.name, otp);

    res.json({ success: true, message: 'OTP sent to your email' });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Reset password with OTP
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword)
      return res.status(400).json({ success: false, message: 'Email, OTP and new password are required' });

    if (!passwordValid(newPassword))
      return res.status(400).json({ success: false, message: PASSWORD_MSG });

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password +resetOtp +resetOtpExpiry');
    if (!user) return res.status(404).json({ success: false, message: 'No account found with this email' });

    if (!user.resetOtp || user.resetOtp !== otp)
      return res.status(400).json({ success: false, message: 'Invalid OTP' });

    if (!user.resetOtpExpiry || user.resetOtpExpiry < new Date())
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one' });

    user.password = newPassword;
    user.resetOtp = undefined;
    user.resetOtpExpiry = undefined;
    await user.save();

    res.json({ success: true, message: 'Password reset successfully. You can now log in.' });
  } catch (error) {
    return serverError(res, error);
  }
};

// @route   PUT /api/auth/password
// @access  Private
exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current and new password are required' });
    }

    if (!passwordValid(newPassword))
      return res.status(400).json({ success: false, message: PASSWORD_MSG });

    const user = await User.findById(req.user._id).select('+password');

    // Check current password
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    return serverError(res, error);
  }
};

