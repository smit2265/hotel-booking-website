/**
 * Single source of truth for commission calculation.
 *
 * FULL REFUND:
 *   refund to user = finalPaidAmount (what they paid)
 *   commission=0, hotelEarnings=0, platformRevenue=0
 *
 * 50% REFUND:
 *   refund to user = 50% of finalPaidAmount
 *   partnerBase    = 50% of originalPrice
 *   commission     = 15% of partnerBase
 *   hotelEarnings  = partnerBase - commission  (= 85% of partnerBase)
 *   platformRevenue = commission - discountAmount  (can be negative = admin loss)
 *
 * NO REFUND:
 *   commission     = 15% of originalPrice
 *   hotelEarnings  = 85% of originalPrice
 *   platformRevenue = commission - discountAmount  (can be negative = admin loss)
 */

const COMMISSION_RATE = 15;

const calcCommission = ({ originalPrice, discountAmount = 0, finalPaidAmount, refundType = 'none' }) => {

  if (refundType === 'full') {
    return { commissionAmount: 0, hotelEarnings: 0, platformRevenue: 0 };
  }

  if (refundType === 'partial') {
    const partnerBase      = originalPrice / 2;
    const commissionAmount = Math.round(partnerBase * COMMISSION_RATE / 100);
    const hotelEarnings    = Math.round(partnerBase - commissionAmount); // 85% of half original
    const platformRevenue  = commissionAmount - discountAmount;          // admin bears full discount cost
    return { commissionAmount, hotelEarnings, platformRevenue };
  }

  // No refund
  const commissionAmount = Math.round(originalPrice * COMMISSION_RATE / 100);
  const hotelEarnings    = Math.round(originalPrice * (100 - COMMISSION_RATE) / 100); // 85% of original
  const platformRevenue  = commissionAmount - discountAmount; // admin bears full discount cost
  return { commissionAmount, hotelEarnings, platformRevenue };
};

module.exports = { calcCommission, COMMISSION_RATE };
