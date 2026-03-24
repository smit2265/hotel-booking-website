const CommissionLedger = require('../models/CommissionLedger');
const Payout = require('../models/Payout');
const Hotel = require('../models/Hotel');
const User = require('../models/User');
const { sendPayoutNotification } = require('../utils/email');

const COMMISSION_RATE = 15;

const calcStats = (ledger) => {
  // Only exclude FULL refunds from commission stats
  // Partial refunds and no-refund cancellations are counted
  if (!ledger || ledger.length === 0) {
    return { 
      totalOriginal: 0, totalDiscount: 0, totalFinalPaid: 0, totalCommission: 0, 
      totalHotelEarnings: 0, totalPlatformRev: 0, pendingPayout: 0, fullRefundCount: 0,
      commissionRate: COMMISSION_RATE 
    };
  }
  
  const activeLedger = ledger.filter(l => l.paymentStatus !== 'refunded');
  
  const totalOriginal      = activeLedger.reduce((s, l) => s + (Number(l.originalPrice) || 0), 0);
  const totalDiscount      = activeLedger.reduce((s, l) => s + (Number(l.discountAmount) || 0), 0);
  const totalFinalPaid     = activeLedger.reduce((s, l) => s + (Number(l.finalPaidAmount) || 0), 0);
  const totalCommission    = activeLedger.reduce((s, l) => s + (Number(l.commissionAmount) || 0), 0);
  const totalHotelEarnings = activeLedger.reduce((s, l) => s + (Number(l.hotelEarnings) || 0), 0);
  const totalPlatformRev   = activeLedger.reduce((s, l) => s + (Number(l.platformRevenue) || 0), 0);
  const pendingPayout      = activeLedger.filter(l => l.paymentStatus === 'pending').reduce((s, l) => s + (Number(l.hotelEarnings) || 0), 0);
  const fullRefundCount    = ledger.filter(l => l.paymentStatus === 'refunded').length;
  
  return { 
    totalOriginal, totalDiscount, totalFinalPaid, totalCommission, 
    totalHotelEarnings, totalPlatformRev, pendingPayout, fullRefundCount,
    commissionRate: COMMISSION_RATE 
  };
};

// ─── ADMIN ────────────────────────────────────────────────────────────────────

// GET /api/payouts/admin/ledger
exports.getAdminLedger = async (req, res) => {
  try {
    const ledger = await CommissionLedger.find()
      .populate('bookingId', 'checkIn checkOut bookingStatus couponCode')
      .populate('hotelId', 'name location')
      .populate('partnerId', 'name email')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, ledger, stats: calcStats(ledger) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/payouts/admin/pending-payouts
exports.getPendingPayouts = async (req, res) => {
  try {
    const pending = await CommissionLedger.aggregate([
      { $match: { paymentStatus: 'pending' } },
      { $group: {
          _id: '$partnerId',
          totalEarnings:  { $sum: '$hotelEarnings' },
          bookingCount:   { $sum: 1 },
          ledgerEntries:  { $push: { _id: '$_id', createdAt: '$createdAt', hotelEarnings: '$hotelEarnings' } }
      }},
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'partner' }},
      { $unwind: '$partner' },
      { $project: { partnerId: '$_id', totalEarnings: 1, bookingCount: 1, ledgerEntries: 1,
          partnerName: '$partner.name', partnerEmail: '$partner.email',
          bankDetails: '$partner.bankDetails' }}
    ]);
    res.json({ success: true, pending });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/payouts/admin/process/:partnerId
exports.processPayout = async (req, res) => {
  try {
    const { partnerId } = req.params;
    const { cutoffDate } = req.body; // Optional: date to filter earnings till
    
    const now   = new Date();
    const month = now.getMonth() + 1;
    const year  = now.getFullYear();

    // Build query for pending earnings
    const query = { partnerId, paymentStatus: 'pending' };
    
    // If cutoff date provided, only include earnings up to that date
    if (cutoffDate) {
      query.createdAt = { $lte: new Date(cutoffDate) };
    }

    const pendingLedger = await CommissionLedger.find(query);
    if (!pendingLedger.length)
      return res.status(400).json({ success: false, message: 'No pending earnings for this partner' });

    const totalEarnings = pendingLedger.reduce((s, l) => s + l.hotelEarnings, 0);
    const partner = await User.findById(partnerId);

    const payout = await Payout.create({
      partnerId, month, year, totalEarnings,
      ledgerIds: pendingLedger.map(l => l._id),
      status: 'paid', paidAt: now,
      bankDetails: partner.bankDetails || {}
    });

    await CommissionLedger.updateMany(
      { _id: { $in: pendingLedger.map(l => l._id) } },
      { paymentStatus: 'paid_out', payoutId: payout._id }
    );

    try { await sendPayoutNotification(partner, totalEarnings, month, year); } catch (e) {}

    res.json({ success: true, message: 'Payout processed successfully', payout });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/payouts/admin/all-payouts
exports.getAllPayouts = async (req, res) => {
  try {
    const payouts = await Payout.find().populate('partnerId', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, payouts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/payouts/admin/monthly-report
exports.getMonthlyReport = async (req, res) => {
  try {
    const report = await CommissionLedger.aggregate([
      { $match: { paymentStatus: { $ne: 'refunded' } } },
      { $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          totalOriginal:       { $sum: { $ifNull: ['$originalPrice', '$totalAmount'] } },
          totalDiscount:       { $sum: { $ifNull: ['$discountAmount', 0] } },
          totalFinalPaid:      { $sum: { $ifNull: ['$finalPaidAmount', '$totalAmount'] } },
          totalCommission:     { $sum: '$commissionAmount' },
          totalHotelEarnings:  { $sum: '$hotelEarnings' },
          totalPlatformRev:    { $sum: { $ifNull: ['$platformRevenue', 0] } },
          bookingCount:        { $sum: 1 }
      }},
      { $sort: { '_id.year': -1, '_id.month': -1 } }
    ]);
    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── PARTNER ──────────────────────────────────────────────────────────────────

// GET /api/payouts/partner/earnings
exports.getPartnerEarnings = async (req, res) => {
  try {
    const ledger = await CommissionLedger.find({ partnerId: req.user._id })
      .populate('bookingId', 'checkIn checkOut bookingStatus couponCode discountApplied originalPrice')
      .populate('hotelId', 'name location')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    // Only exclude FULL refunds from stats (partial refunds are counted)
    const activeLedger = ledger.filter(l => l.paymentStatus !== 'refunded');
    
    const pendingEarnings = activeLedger.filter(l => l.paymentStatus === 'pending').reduce((s, l) => s + (Number(l.hotelEarnings) || 0), 0);
    const paidOutEarnings = activeLedger.filter(l => l.paymentStatus === 'paid_out').reduce((s, l) => s + (Number(l.hotelEarnings) || 0), 0);
    const totalEarnings   = activeLedger.reduce((s, l) => s + (Number(l.hotelEarnings) || 0), 0);
    const totalCommission = activeLedger.reduce((s, l) => s + (Number(l.commissionAmount) || 0), 0);
    const totalBookings   = activeLedger.length;

    res.json({ success: true, ledger, stats: { 
      pendingEarnings, 
      paidOutEarnings,
      totalEarnings, 
      totalEarned: totalEarnings, 
      pendingBalance: pendingEarnings, 
      totalCommission, 
      totalBookings, 
      commissionRate: COMMISSION_RATE 
    } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/payouts/partner/payout-history
exports.getPartnerPayoutHistory = async (req, res) => {
  try {
    const payouts = await Payout.find({ partnerId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, payouts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
