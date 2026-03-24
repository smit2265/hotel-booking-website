const Coupon = require('../models/Coupon');
const CouponUsage = require('../models/CouponUsage');

// @desc    Get active coupons (public - for home page)
// @route   GET /api/coupons
// @access  Public
exports.getActiveCoupons = async (req, res) => {
  try {
    const now = new Date();
    const coupons = await Coupon.find({
      isActive: true,
      validUntil: { $gte: now },
      validFrom: { $lte: now },
      $or: [
        { usageLimit: null },
        { $expr: { $lt: ['$usageCount', '$usageLimit'] } }
      ]
    }).select('code description discountType discountValue minBookingAmount validUntil perUserLimit');

    res.json({
      success: true,
      coupons
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Validate coupon
// @route   POST /api/coupons/validate
// @access  Public
exports.validateCoupon = async (req, res) => {
  try {
    const { code, totalAmount } = req.body;
    const userId = req.user._id;
    
    const coupon = await Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Invalid coupon code'
      });
    }

    const now = new Date();
    if (now < coupon.validFrom || now > coupon.validUntil) {
      return res.status(400).json({
        success: false,
        message: 'Coupon has expired'
      });
    }

    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return res.status(400).json({
        success: false,
        message: 'Coupon usage limit reached'
      });
    }

    if (totalAmount < coupon.minBookingAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum booking amount ₹${coupon.minBookingAmount} required for this coupon`
      });
    }

    // Check per-user usage if userId is provided and perUserLimit is set
    if (userId && coupon.perUserLimit) {
      const userUsageCount = await CouponUsage.countDocuments({
        userId,
        couponId: coupon._id
      });
      
      if (userUsageCount >= coupon.perUserLimit) {
        return res.status(400).json({
          success: false,
          message: coupon.perUserLimit === 1 
            ? 'You have already used this coupon' 
            : `You can only use this coupon ${coupon.perUserLimit} times`
        });
      }
    }

    let discount = 0;
    if (coupon.discountType === 'percentage') {
      discount = (totalAmount * coupon.discountValue) / 100;
      if (coupon.maxDiscountAmount && discount > coupon.maxDiscountAmount) {
        discount = coupon.maxDiscountAmount;
      }
    } else {
      discount = coupon.discountValue;
    }

    res.json({
      success: true,
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discount,
        perUserLimit: coupon.perUserLimit
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Record coupon usage
// @route   POST /api/coupons/use
// @access  Private
exports.useCoupon = async (req, res) => {
  try {
    const { couponId, userId, bookingId, discountApplied } = req.body;

    // Check if user has already used this coupon
    const existingUsage = await CouponUsage.findOne({ userId, couponId });
    if (existingUsage) {
      return res.status(400).json({
        success: false,
        message: 'You have already used this coupon'
      });
    }

    // Create usage record
    await CouponUsage.create({
      userId,
      couponId,
      bookingId,
      discountApplied
    });

    // Increment coupon usage count
    await Coupon.findByIdAndUpdate(couponId, { $inc: { usageCount: 1 } });

    res.json({
      success: true,
      message: 'Coupon used successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all coupons (admin)
// @route   GET /api/admin/coupons
// @access  Private (Admin)
exports.getAllCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      coupons
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create coupon (admin)
// @route   POST /api/admin/coupons
// @access  Private (Admin)
exports.createCoupon = async (req, res) => {
  try {
    const { code, description, discountType, discountValue, minBookingAmount, maxDiscountAmount, validFrom, validUntil, usageLimit, perUserLimit, isActive } = req.body;

    const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (existingCoupon) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code already exists'
      });
    }

    const coupon = new Coupon({
      code,
      description,
      discountType,
      discountValue,
      minBookingAmount: minBookingAmount || 0,
      maxDiscountAmount,
      validFrom: validFrom || Date.now(),
      validUntil,
      usageLimit,
      perUserLimit: perUserLimit || 1, // Default to 1 (once per user)
      isActive: isActive !== false
    });

    await coupon.save();

    res.status(201).json({
      success: true,
      coupon
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update coupon (admin)
// @route   PUT /api/admin/coupons/:id
// @access  Private (Admin)
exports.updateCoupon = async (req, res) => {
  try {
    const { description, discountType, discountValue, minBookingAmount, maxDiscountAmount, validFrom, validUntil, usageLimit, perUserLimit, isActive } = req.body;

    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
    }

    coupon.description = description || coupon.description;
    coupon.discountType = discountType || coupon.discountType;
    coupon.discountValue = discountValue || coupon.discountValue;
    coupon.minBookingAmount = minBookingAmount !== undefined ? minBookingAmount : coupon.minBookingAmount;
    coupon.maxDiscountAmount = maxDiscountAmount !== undefined ? maxDiscountAmount : coupon.maxDiscountAmount;
    coupon.validFrom = validFrom || coupon.validFrom;
    coupon.validUntil = validUntil || coupon.validUntil;
    coupon.usageLimit = usageLimit !== undefined ? usageLimit : coupon.usageLimit;
    coupon.perUserLimit = perUserLimit !== undefined ? perUserLimit : coupon.perUserLimit;
    coupon.isActive = isActive !== undefined ? isActive : coupon.isActive;

    await coupon.save();

    res.json({
      success: true,
      coupon
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete coupon (admin)
// @route   DELETE /api/admin/coupons/:id
// @access  Private (Admin)
exports.deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
    }

    await coupon.deleteOne();

    res.json({
      success: true,
      message: 'Coupon deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
