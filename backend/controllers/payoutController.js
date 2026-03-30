const CommissionLedger = require('../models/CommissionLedger');
const Payout = require('../models/Payout');
const Hotel = require('../models/Hotel');
const User = require('../models/User');
const { sendPayoutNotification } = require('../utils/email');

const COMMISSION_RATE = 15;

const { syncLedger } = require('../utils/syncLedger');

// GET /api/payouts/admin/ledger
exports.getAdminLedger = async (req, res) => {
  try {
    await syncLedger();
    const ledger = await CommissionLedger.find()
      .populate('bookingId', 'checkIn checkOut bookingStatus couponCode')
      .populate('hotelId', 'name location')
      .populate('partnerId', 'name email')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    const activeLedger = ledger.filter(l => l.paymentStatus !== 'refunded');
    const totalOriginal      = activeLedger.reduce((s, l) => s + (Number(l.originalPrice) || 0), 0);
    const totalDiscount      = activeLedger.reduce((s, l) => s + (Number(l.discountAmount) || 0), 0);
    const totalFinalPaid     = activeLedger.reduce((s, l) => s + (Number(l.finalPaidAmount) || 0), 0);
    const totalCommission    = activeLedger.reduce((s, l) => s + (Number(l.commissionAmount) || 0), 0);
    const totalHotelEarnings = activeLedger.reduce((s, l) => s + (Number(l.hotelEarnings) || 0), 0);
    const totalPlatformRev   = activeLedger.reduce((s, l) => s + (Number(l.platformRevenue) || 0), 0);

    // pendingPayout = total hotel earnings minus all actual Payout records
    const allPayouts = await Payout.find();
    const totalActuallyPaidOut = allPayouts.reduce((s, p) => s + (Number(p.totalEarnings) || 0), 0);
    const pendingPayout = Math.max(0, totalHotelEarnings - totalActuallyPaidOut);

    const stats = { totalOriginal, totalDiscount, totalFinalPaid, totalCommission, totalHotelEarnings, totalPlatformRev, pendingPayout, commissionRate: COMMISSION_RATE };

    res.json({ success: true, ledger, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/payouts/admin/pending-payouts
exports.getPendingPayouts = async (req, res) => {
  try {
    // Get all partners who have ledger entries
    const allLedger = await CommissionLedger.aggregate([
      { $match: { paymentStatus: { $ne: 'refunded' } } },
      { $group: {
          _id: '$partnerId',
          totalEarnings: { $sum: '$hotelEarnings' },
          bookingCount:  { $sum: 1 },
          ledgerEntries: { $push: { _id: '$_id', createdAt: '$createdAt', hotelEarnings: '$hotelEarnings', paymentStatus: '$paymentStatus' } }
      }},
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'partner' }},
      { $unwind: '$partner' },
      { $project: { partnerId: '$_id', totalEarnings: 1, bookingCount: 1, ledgerEntries: 1,
          partnerName: '$partner.name', partnerEmail: '$partner.email',
          bankDetails: '$partner.bankDetails' }}
    ]);

    // For each partner, subtract actual paid out from Payout records
    const pending = [];
    for (const p of allLedger) {
      const payouts = await Payout.find({ partnerId: p.partnerId });
      const totalPaidOut = payouts.reduce((s, x) => s + (Number(x.totalEarnings) || 0), 0);
      const pendingAmount = p.totalEarnings - totalPaidOut;
      if (pendingAmount > 0) {
        pending.push({
          ...p,
          totalEarnings: pendingAmount,
          ledgerEntries: p.ledgerEntries.filter(e => e.paymentStatus === 'pending')
        });
      }
    }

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
    await syncLedger();
    const ledger = await CommissionLedger.find({ partnerId: req.user._id })
      .populate('bookingId', 'checkIn checkOut bookingStatus couponCode discountApplied originalPrice')
      .populate('hotelId', 'name location')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    // Only exclude FULL refunds from stats (partial refunds are counted)
    const activeLedger = ledger.filter(l => l.paymentStatus !== 'refunded');
    
    const totalEarnings   = activeLedger.reduce((s, l) => s + (Number(l.hotelEarnings) || 0), 0);
    const paidOutEarnings = activeLedger.filter(l => l.paymentStatus === 'paid_out').reduce((s, l) => s + (Number(l.hotelEarnings) || 0), 0);
    const totalCommission = activeLedger.reduce((s, l) => s + (Number(l.commissionAmount) || 0), 0);
    const totalBookings   = activeLedger.length;

    // Pending balance = total earned minus what has actually been paid out via Payout records
    const payouts = await Payout.find({ partnerId: req.user._id });
    const totalActuallyPaidOut = payouts.reduce((s, p) => s + (Number(p.totalEarnings) || 0), 0);
    const pendingEarnings = Math.max(0, totalEarnings - totalActuallyPaidOut);

    res.json({ success: true, ledger, stats: { 
      pendingEarnings, 
      paidOutEarnings: totalActuallyPaidOut,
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

// ─── PAYOUT REQUESTS ─────────────────────────────────────────────────────────
const PayoutRequest = require('../models/PayoutRequest');
const Notification = require('../models/Notification');
const { createNotification } = require('./notificationController');
const { sendPayoutRequestEmail } = require('../utils/email');

// POST /api/payouts/partner/request — partner submits a payout request
exports.createPayoutRequest = async (req, res) => {
  try {
    const { reason, amount } = req.body;
    if (!reason || !amount)
      return res.status(400).json({ success: false, message: 'Reason and amount are required' });

    const ledger = await CommissionLedger.find({ partnerId: req.user._id, paymentStatus: { $ne: 'refunded' } });
    const totalEarnings = ledger.reduce((s, l) => s + (Number(l.hotelEarnings) || 0), 0);
    const payouts = await Payout.find({ partnerId: req.user._id });
    const totalPaidOut = payouts.reduce((s, p) => s + (Number(p.totalEarnings) || 0), 0);
    const pendingEarnings = Math.max(0, totalEarnings - totalPaidOut);

    if (amount > pendingEarnings)
      return res.status(400).json({ success: false, message: `Requested amount exceeds pending earnings of ₹${pendingEarnings}` });

    const request = await PayoutRequest.create({ partnerId: req.user._id, reason, amount });

    // Notify admin via in-app notification + email
    const admin = await User.findOne({ role: 'admin' });
    if (admin) {
      await createNotification(
        admin._id,
        'payout_request',
        'New Payout Request',
        `${req.user.name} has requested a payout of \u20b9${Number(amount).toLocaleString('en-IN')}. Reason: ${reason}`,
        request._id,
        'payout_request'
      );
      sendPayoutRequestEmail(admin.email, req.user, amount, reason, request._id).catch(() => {});
    }

    res.status(201).json({ success: true, message: 'Payout request submitted', request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/payouts/partner/requests — partner views their own requests
exports.getMyPayoutRequests = async (req, res) => {
  try {
    const requests = await PayoutRequest.find({ partnerId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/payouts/admin/requests — admin views all pending payout requests
exports.getAllPayoutRequests = async (req, res) => {
  try {
    const requests = await PayoutRequest.find()
      .populate('partnerId', 'name email bankDetails')
      .sort({ createdAt: -1 });
    res.json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/payouts/admin/requests/:id — admin approves or rejects a request
exports.resolvePayoutRequest = async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    if (!['approved', 'rejected'].includes(status))
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected' });

    const request = await PayoutRequest.findById(req.params.id).populate('partnerId');
    if (!request)
      return res.status(404).json({ success: false, message: 'Request not found' });

    request.status     = status;
    request.adminNote  = adminNote || '';
    request.resolvedAt = new Date();
    await request.save();

    // Notify partner via in-app notification
    await createNotification(
      request.partnerId._id,
      'payout_resolved',
      `Payout Request ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      status === 'approved'
        ? `Your payout request of \u20b9${Number(request.amount).toLocaleString('en-IN')} has been approved and is being processed.`
        : `Your payout request of \u20b9${Number(request.amount).toLocaleString('en-IN')} was rejected. ${adminNote ? 'Reason: ' + adminNote : ''}`,
      request._id,
      'payout_request'
    );

    // If approved — trigger actual payout processing + send email to partner
    if (status === 'approved') {
      const now   = new Date();
      const month = now.getMonth() + 1;
      const year  = now.getFullYear();

      const pendingLedger = await CommissionLedger.find({ partnerId: request.partnerId._id, paymentStatus: 'pending' });
      if (pendingLedger.length) {
        const payout = await Payout.create({
          partnerId:    request.partnerId._id,
          month, year,
          totalEarnings: request.amount,
          ledgerIds:    pendingLedger.map(l => l._id),
          status:       'paid',
          paidAt:       now,
          bankDetails:  request.partnerId.bankDetails || {}
        });

        await CommissionLedger.updateMany(
          { _id: { $in: pendingLedger.map(l => l._id) } },
          { paymentStatus: 'paid_out', payoutId: payout._id }
        );

        try { await sendPayoutNotification(request.partnerId, request.amount, month, year); } catch (e) {}
      }
    }

    res.json({ success: true, message: `Request ${status}`, request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
