const CommissionLedger = require('../models/CommissionLedger');
const Booking = require('../models/Booking');
const { calcCommission } = require('./commission');

const syncLedger = async () => {
  try {
    const entries = await CommissionLedger.find();

    for (const entry of entries) {
      const booking = await Booking.findById(entry.bookingId);
      if (!booking) continue;

      const originalPrice   = booking.originalPrice  || entry.originalPrice  || 0;
      const discountAmount  = booking.discountApplied || entry.discountAmount || 0;
      const finalPaidAmount = booking.totalPrice      || entry.finalPaidAmount || originalPrice;

      let refundType = 'none';
      if (booking.bookingStatus === 'cancelled') {
        refundType = booking.refundType || 'none';
      }

      const { commissionAmount, hotelEarnings, platformRevenue } = calcCommission({
        originalPrice, discountAmount, finalPaidAmount, refundType
      });

      // Only update paymentStatus for refund — paid_out stays paid_out, pending stays pending
      let paymentStatus = entry.paymentStatus;
      if (refundType === 'full') paymentStatus = 'refunded';
      else if (paymentStatus === 'refunded' && refundType !== 'full') paymentStatus = 'pending';

      await CommissionLedger.findByIdAndUpdate(entry._id, {
        originalPrice, discountAmount, finalPaidAmount,
        commissionAmount, hotelEarnings, platformRevenue,
        paymentStatus
      });
    }
  } catch (err) {
    console.error('syncLedger error:', err.message);
  }
};

module.exports = { syncLedger };
