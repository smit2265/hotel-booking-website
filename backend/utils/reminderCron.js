const cron = require('node-cron');
const Booking = require('../models/Booking');
const { sendCheckInReminder } = require('../utils/email');

// Runs every hour — checks for bookings with check-in in 23-25 hours from now
// This ensures the reminder fires within ~1 hour of the 24-hour mark regardless of check-in time
const startReminderCron = () => {
  cron.schedule('0 * * * *', async () => {
    try {
      const now = new Date();
      // Window: 23h from now → 25h from now (catches any check-in time within the 24h mark)
      const windowStart = new Date(now.getTime() + 23 * 60 * 60 * 1000);
      const windowEnd   = new Date(now.getTime() + 25 * 60 * 60 * 1000);

      const bookings = await Booking.find({
        checkIn: { $gte: windowStart, $lte: windowEnd },
        bookingStatus: 'confirmed',
        reminderSentAt: null,
      })
        .populate('userId', 'name email phone')
        .populate('hotelId', 'name email location city')
        .populate('roomId', 'roomType');

      if (bookings.length > 0) {
        console.log(`[Reminder Cron] Found ${bookings.length} booking(s) with check-in in ~24h`);
      }

      for (const booking of bookings) {
        if (!booking.userId || !booking.hotelId) continue;
        const sent = await sendCheckInReminder(booking, booking.hotelId, booking.userId, booking.roomId);
        if (sent) {
          await Booking.findByIdAndUpdate(booking._id, { reminderSentAt: new Date() });
        }
      }
    } catch (err) {
      console.error('[Reminder Cron] Error:', err.message);
    }
  }, { timezone: 'Asia/Kolkata' });

  console.log('[Reminder Cron] Scheduled — runs every hour, sends reminder 24h before check-in');
};

module.exports = startReminderCron;
