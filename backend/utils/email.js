const nodemailer = require('nodemailer');

// Create transporter - using Gmail SMTP
const createTransporter = () => {
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER || 'rudrachothani9@gmail.com',
      pass: process.env.EMAIL_PASS || 'dswgcvnegkzbnmnm'
    },
    tls: {
      rejectUnauthorized: false
    }
  });
};

// Get admin email
const getAdminEmail = () => {
  return process.env.ADMIN_EMAIL || 'rudrachothani9@gmail.com';
};

// Send booking confirmation email to hotel and user
const sendBookingConfirmation = async (booking, hotel, user, room) => {
  try {
    const transporter = createTransporter();
    const adminEmail = getAdminEmail();

    // Email to Hotel Owner (Partner)
    const hotelMailOptions = {
      from: adminEmail,
      to: hotel.email,
      subject: `New Booking - ${hotel.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
          <div style="background: #4F46E5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0;">New Booking Received! 🎉</h2>
          </div>
          <div style="background: #F9FAFB; padding: 20px; border: 1px solid #E5E7EB;">
            <p>You have a new booking at <strong>${hotel.name}</strong>.</p>
            
            <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4F46E5;">
              <h3 style="margin-top: 0; color: #4F46E5;">Booking Details:</h3>
              <p><strong>Guest Name:</strong> ${booking.guestDetails?.name || user.name}</p>
              <p><strong>Email:</strong> ${booking.guestDetails?.email || user.email}</p>
              <p><strong>Phone:</strong> ${booking.guestDetails?.phone || user.phone || 'N/A'}</p>
              <p><strong>Room Type:</strong> ${room?.roomType || 'Standard'}</p>
              <p><strong>Check-in:</strong> ${new Date(booking.checkIn).toLocaleDateString()}</p>
              <p><strong>Check-out:</strong> ${new Date(booking.checkOut).toLocaleDateString()}</p>
              <p><strong>Number of Rooms:</strong> ${booking.numberOfRooms}</p>

              <p><strong>Total Price:</strong> ₹${booking.totalPrice?.toLocaleString('en-IN') || '0'}</p>
            </div>
            
            <p>Log in to your partner dashboard to manage this booking.</p>
            <p style="color: #6B7280; font-size: 12px; margin-top: 20px;">This is an automated notification from Hotel Booking System.</p>
          </div>
        </div>
      `
    };

    // Email to User/Guest
    const userMailOptions = {
      from: adminEmail,
      to: booking.guestDetails?.email || user.email,
      subject: `Booking Confirmed - ${hotel.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
          <div style="background: #4F46E5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0;">Booking Confirmed! 🎉</h2>
          </div>
          <div style="background: #F9FAFB; padding: 20px; border: 1px solid #E5E7EB;">
            <p>Thank you for your booking at <strong>${hotel.name}</strong>.</p>
            
            <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4F46E5;">
              <h3 style="margin-top: 0; color: #4F46E5;">Booking Details:</h3>
              <p><strong>Hotel:</strong> ${hotel.name}</p>
              <p><strong>Location:</strong> ${hotel.location}</p>
              <p><strong>Room Type:</strong> ${room?.roomType || 'Standard'}</p>
              <p><strong>Check-in:</strong> ${new Date(booking.checkIn).toLocaleDateString()}</p>
              <p><strong>Check-out:</strong> ${new Date(booking.checkOut).toLocaleDateString()}</p>
              <p><strong>Number of Rooms:</strong> ${booking.numberOfRooms}</p>

              <p><strong>Total Price:</strong> ₹${booking.totalPrice?.toLocaleString('en-IN') || '0'}</p>
            </div>
            
            <p>Please present this email confirmation at check-in.</p>
            <p>We look forward to hosting you!</p>
            <p style="color: #6B7280; font-size: 12px; margin-top: 20px;">This is an automated notification from Hotel Booking System.</p>
          </div>
        </div>
      `
    };

    // Send both emails
    await transporter.sendMail(hotelMailOptions);
    await transporter.sendMail(userMailOptions);
    
    console.log('Booking confirmation emails sent to partner, user, and admin');
    return true;
  } catch (error) {
    console.error('Error sending email:', error.message);
    // Don't throw error - booking should still succeed even if email fails
    return false;
  }
};

// Send booking cancellation email
const sendCancellationEmail = async (booking, hotel, user, room) => {
  try {
    const transporter = createTransporter();
    const adminEmail = getAdminEmail();

    const mailOptions = {
      from: adminEmail,
      to: [hotel.email, user.email],
      subject: `Booking Cancelled - ${hotel.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
          <div style="background: #DC2626; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0;">Booking Cancelled ❌</h2>
          </div>
          <div style="background: #F9FAFB; padding: 20px; border: 1px solid #E5E7EB;">
            <p>The following booking at <strong>${hotel.name}</strong> has been cancelled.</p>
            
            <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #DC2626;">
              <h3 style="margin-top: 0; color: #DC2626;">Booking Details:</h3>
              <p><strong>Guest:</strong> ${booking.guestDetails?.name || user.name}</p>
              <p><strong>Email:</strong> ${booking.guestDetails?.email || user.email}</p>
              <p><strong>Room Type:</strong> ${room?.roomType || 'Standard'}</p>
              <p><strong>Check-in:</strong> ${new Date(booking.checkIn).toLocaleDateString()}</p>
              <p><strong>Check-out:</strong> ${new Date(booking.checkOut).toLocaleDateString()}</p>
              <p><strong>Total Price:</strong> ₹${booking.totalPrice?.toLocaleString('en-IN') || '0'}</p>
            </div>
            
            <p>If you did not request this cancellation, please contact us immediately.</p>
            <p style="color: #6B7280; font-size: 12px; margin-top: 20px;">This is an automated notification from Hotel Booking System.</p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Cancellation emails sent to partner, user, and admin');
    return true;
  } catch (error) {
    console.error('Error sending cancellation email:', error.message);
    return false;
  }
};

module.exports = {
  sendBookingConfirmation,
  sendCancellationEmail
};
