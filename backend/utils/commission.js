/**
 * PAYMENT DISTRIBUTION — Single source of truth
 *
 * NO REFUND:
 *   Without discount:
 *     partner     = 85% of originalPrice
 *     commission  = 15% of originalPrice
 *     platformRev = commission  (pure profit)
 *
 *   With discount:
 *     partner     = 85% of originalPrice  (partner never penalised for coupon)
 *     commission  = 15% of originalPrice
 *     platformRev = commission - discount  (admin bears discount cost, can be negative)
 *
 * 50% REFUND:
 *   Without discount:
 *     user refund = 50% of originalPrice
 *     partner     = 85% of (50% of originalPrice)
 *     commission  = 15% of (50% of originalPrice)
 *     platformRev = commission
 *
 *   With discount:
 *     user refund = 50% of finalPaidAmount
 *     partner     = 85% of (50% of originalPrice)
 *     commission  = 15% of (50% of originalPrice)
 *     platformRev = commission - discount  (admin bears discount cost, can be negative)
 *
 * FULL REFUND:
 *   Without discount: user gets 100% of originalPrice back
 *   With discount:    user gets finalPaidAmount back
 *   partner=0, commission=0, platformRev=0
 */

const COMMISSION_RATE = 15;

const calcCommission = ({ originalPrice, discountAmount = 0, finalPaidAmount, refundType = 'none' }) => {

  if (refundType === 'full') {
    return { commissionAmount: 0, hotelEarnings: 0, platformRevenue: 0 };
  }

  if (refundType === 'partial') {
    const base            = originalPrice / 2;                               // 50% of original
    const commissionAmount = Math.round(base * COMMISSION_RATE / 100);      // 15% of that
    const hotelEarnings   = base - commissionAmount;                        // 85% of that
    const platformRevenue = commissionAmount - discountAmount;              // admin bears discount
    return { commissionAmount, hotelEarnings, platformRevenue };
  }

  // No refund
  const commissionAmount = Math.round(originalPrice * COMMISSION_RATE / 100); // 15% of original
  const hotelEarnings    = originalPrice - commissionAmount;                  // 85% of original
  const platformRevenue  = commissionAmount - discountAmount;                 // admin bears discount
  return { commissionAmount, hotelEarnings, platformRevenue };
};

module.exports = { calcCommission, COMMISSION_RATE };
