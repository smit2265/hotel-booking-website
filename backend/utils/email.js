// Send hotel registration confirmation email to owner
const sendHotelRegistrationEmail = async (owner, hotelName) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: getAdminEmail(),
      to: owner.email,
      subject: `Hotel Registration Received - "${hotelName}"`,
      html: `
        <div style="font-family:Arial,sans-serif;padding:20px;max-width:600px;margin:0 auto">
          <div style="background:linear-gradient(135deg,#4F46E5,#7C3AED);color:white;padding:28px;text-align:center;border-radius:12px 12px 0 0">
            <h2 style="margin:0;font-size:26px">🏨 Hotel Registration Submitted</h2>
            <p style="margin:10px 0 0;opacity:0.9">Thank you for submitting your hotel</p>
          </div>
          <div style="background:#F9FAFB;padding:24px;border:1px solid #E5E7EB;border-radius:0 0 12px 12px">
            <p style="color:#374151;font-size:16px">Dear <strong>${owner.name}</strong>,</p>
            <p style="color:#374151;line-height:1.6">We have received your registration for <strong>"${hotelName}"</strong>. Our team will review your submission and notify you once your hotel is approved or if we need more information.</p>
            <div style="background:white;padding:20px;border-radius:10px;margin:20px 0;border-left:5px solid #4F46E5;box-shadow:0 2px 8px rgba(0,0,0,0.06)"><h3 style="margin-top:0;color:#4F46E5">What Happens Next?</h3><ul style="color:#374151;line-height:2;padding-left:20px"><li>Our admin team will review your hotel details</li><li>You will receive an email when your hotel is approved or rejected</li><li>You can check your hotel status in your dashboard</li></ul></div>
            <div style="background:#ECFDF5;padding:16px;border-radius:8px;margin:16px 0;text-align:center"><p style="margin:0;color:#065F46;font-size:15px">Thank you for partnering with <strong>HotelHub</strong>!</p></div>
            <p style="color:#6B7280;font-size:12px;margin-top:20px;border-top:1px solid #E5E7EB;padding-top:15px;text-align:center">© ${new Date().getFullYear()} HotelHub. All rights reserved.</p>
          </div>
        </div>`
    });
    return true;
  } catch (error) {
    console.error('Hotel registration email error:', error.message);
    return false;
  }
};

// Send hotel rejection email to owner
const sendHotelRejectionEmail = async (owner, hotelName, reason) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: getAdminEmail(),
      to: owner.email,
      subject: `Hotel Registration Rejected - "${hotelName}"`,
      html: `
        <div style="font-family:Arial,sans-serif;padding:20px;max-width:600px;margin:0 auto">
          <div style="background:#EF4444;color:white;padding:28px;text-align:center;border-radius:12px 12px 0 0">
            <h2 style="margin:0;font-size:26px">Hotel Registration Rejected</h2>
            <p style="margin:10px 0 0;opacity:0.9">Your hotel could not be approved</p>
          </div>
          <div style="background:#F9FAFB;padding:24px;border:1px solid #E5E7EB;border-radius:0 0 12px 12px">
            <p style="color:#374151;font-size:16px">Dear <strong>${owner.name}</strong>,</p>
            <p style="color:#374151;line-height:1.6">We regret to inform you that your hotel <strong>"${hotelName}"</strong> was not approved.</p>
            ${reason ? `<div style='background:#FEF2F2;padding:14px;border-radius:8px;margin:16px 0;border-left:4px solid #DC2626'><p style='margin:0;color:#991B1B'><strong>Reason:</strong> ${reason}</p></div>` : ''}
            <p style="color:#374151">If you have questions or wish to appeal, please contact our support team.</p>
            <div style="background:#F3F4F6;padding:15px;border-radius:8px;margin-top:20px;text-align:center"><p style="margin:0;color:#6B7280;font-size:13px">Thank you for your interest in HotelHub.</p></div>
            <p style="color:#6B7280;font-size:12px;margin-top:20px;border-top:1px solid #E5E7EB;padding-top:15px;text-align:center">© ${new Date().getFullYear()} HotelHub. All rights reserved.</p>
          </div>
        </div>`
    });
    return true;
  } catch (error) {
    console.error('Hotel rejection email error:', error.message);
    return false;
  }
};
const nodemailer = require('nodemailer');
const { generateBookingBillPDF } = require('./pdfBill');

// Create transporter - using Gmail SMTP
const createTransporter = () => {
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    },
    tls: {
      rejectUnauthorized: false
    }
  });
};

const getAdminEmail = () => {
  return process.env.ADMIN_EMAIL;
};

// Send booking confirmation email to hotel and user with PDF bill attachment
const sendBookingConfirmation = async (booking, hotel, user, room) => {
  try {
    const transporter = createTransporter();
    const adminEmail = getAdminEmail();

    // Generate PDF bill
    let pdfBuffer = null;
    try {
      pdfBuffer = await generateBookingBillPDF(booking, hotel, user, room);
    } catch (pdfError) {
      console.error('Error generating PDF bill:', pdfError.message);
      // Continue without PDF if generation fails
    }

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
              <p><strong>Number of Guests:</strong> ${booking.numberOfGuests || 1}</p>

              <p><strong>Total Price:</strong> ₹${booking.totalPrice?.toLocaleString('en-IN') || '0'}</p>
            </div>
            
            <p>Log in to your partner dashboard to manage this booking.</p>
            <p style="color: #6B7280; font-size: 12px; margin-top: 20px;">This is an automated notification from Hotel Booking System.</p>
          </div>
        </div>
      `
    };

    // Email to User/Guest with PDF attachment
    const userMailOptions = {
      from: adminEmail,
      to: booking.guestDetails?.email || user.email,
      subject: `Booking Confirmed - ${hotel.name} - Invoice Attached`,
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
              <p><strong>Number of Guests:</strong> ${booking.numberOfGuests || 1}</p>

              <p><strong>Total Price:</strong> ₹${booking.totalPrice?.toLocaleString('en-IN') || '0'}</p>
            </div>
            
            <div style="background: #ECFDF5; padding: 12px; border-radius: 8px; margin: 16px 0; border-left: 4px solid #10B981;">
              <p style="margin: 0; color: #065F46; font-size: 13px;"><strong>📎 Invoice Attached:</strong> Your booking invoice has been attached as a PDF file. Please save it for your records.</p>
            </div>
            
            <p>Please present this email confirmation at check-in along with a valid ID.</p>
            <p>We look forward to hosting you!</p>
            <p style="color: #6B7280; font-size: 12px; margin-top: 20px;">This is an automated notification from Hotel Booking System.</p>
          </div>
        </div>
      `,
      attachments: pdfBuffer ? [
        {
          filename: `Hotel_Booking_Invoice_${booking._id.toString().slice(-8).toUpperCase()}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf'
        }
      ] : []
    };

    // Send both emails
    await transporter.sendMail(hotelMailOptions);
    await transporter.sendMail(userMailOptions);
    
    console.log('Booking confirmation emails sent to partner, user, and admin');
    console.log(pdfBuffer ? 'PDF bill attached successfully' : 'PDF bill not attached');
    return true;
  } catch (error) {
    console.error('Error sending email:', error.message);
    // Don't throw error - booking should still succeed even if email fails
    return false;
  }
};

// Send booking cancellation email
const sendCancellationEmail = async (booking, hotel, user, room, reason, cancelledBy) => {
  try {
    const transporter = createTransporter();
    const adminEmail = getAdminEmail();
    const cancellerLabel = cancelledBy === 'admin' ? 'Admin' : cancelledBy === 'partner' ? 'Hotel Management' : 'Guest';
    const reasonBlock = reason
      ? `<div style="background:#FEF2F2;padding:14px;border-radius:8px;margin:16px 0;border-left:4px solid #DC2626">
           <p style="margin:0;color:#991B1B"><strong>Cancellation Reason:</strong> ${reason}</p>
         </div>`
      : '';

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
            <p>The following booking at <strong>${hotel.name}</strong> has been cancelled by <strong>${cancellerLabel}</strong>.</p>
            ${reasonBlock}
            <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #DC2626;">
              <h3 style="margin-top: 0; color: #DC2626;">Booking Details:</h3>
              <p><strong>Guest:</strong> ${booking.guestDetails?.name || user.name}</p>
              <p><strong>Email:</strong> ${booking.guestDetails?.email || user.email}</p>
              <p><strong>Room Type:</strong> ${room?.roomType || 'Standard'}</p>
              <p><strong>Check-in:</strong> ${new Date(booking.checkIn).toLocaleDateString()}</p>
              <p><strong>Check-out:</strong> ${new Date(booking.checkOut).toLocaleDateString()}</p>
              <p><strong>Total Price:</strong> ₹${booking.totalPrice?.toLocaleString('en-IN') || '0'}</p>
            </div>
            <p>If you have any questions, please contact us immediately.</p>
            <p style="color: #6B7280; font-size: 12px; margin-top: 20px;">This is an automated notification from HotelHub.</p>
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

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const sendPayoutNotification = async (partner, amount, month, year) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: getAdminEmail(),
      to: partner.email,
      subject: `Payout Processed - ₹${amount.toLocaleString('en-IN')} for ${MONTH_NAMES[month-1]} ${year}`,
      html: `
        <div style="font-family:Arial,sans-serif;padding:20px;max-width:600px;margin:0 auto">
          <div style="background:#4F46E5;color:white;padding:20px;text-align:center;border-radius:8px 8px 0 0">
            <h2 style="margin:0">Payout Processed 💰</h2>
          </div>
          <div style="background:#F9FAFB;padding:20px;border:1px solid #E5E7EB">
            <p>Hi <strong>${partner.name}</strong>,</p>
            <p>Your monthly payout for <strong>${MONTH_NAMES[month-1]} ${year}</strong> has been processed.</p>
            <div style="background:white;padding:15px;border-radius:8px;margin:20px 0;border-left:4px solid #10B981">
              <p style="font-size:24px;font-weight:bold;color:#10B981;margin:0">₹${amount.toLocaleString('en-IN')}</p>
              <p style="color:#6B7280;margin:4px 0 0">Transferred to your registered bank account</p>
            </div>
            <p>Log in to your partner dashboard to view the payout details.</p>
            <p style="color:#6B7280;font-size:12px;margin-top:20px">This is an automated notification from StayEase.</p>
          </div>
        </div>`
    });
    return true;
  } catch (error) {
    console.error('Payout email error:', error.message);
    return false;
  }
};

// Send contact form acknowledgment email to sender
const sendContactFormAcknowledgment = async (senderName, senderEmail, subject, message) => {
  try {
    const transporter = createTransporter();
    const adminEmail = getAdminEmail();

    const mailOptions = {
      from: adminEmail,
      to: senderEmail,
      subject: 'Thank you for contacting HotelHub! 🎉',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #1d4ed8, #2563eb); color: white; padding: 25px; text-align: center; border-radius: 12px 12px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">Thank You for Contacting Us! 🌟</h1>
            <p style="margin: 10px 0 0; opacity: 0.9; font-size: 16px;">We appreciate you reaching out</p>
          </div>
          
          <div style="background: #F9FAFB; padding: 25px; border: 1px solid #E5E7EB; border-radius: 0 0 12px 12px;">
            <p style="font-size: 16px; color: #374151;">Dear <strong>${senderName}</strong>,</p>
            
            <p style="color: #374151; line-height: 1.6;">Thank you for contacting <strong>HotelHub</strong>. We have received your message and truly appreciate you taking the time to reach out to us.</p>
            
            <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0; border-left: 5px solid #d4a843; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
              <h3 style="margin-top: 0; color: #2563eb; font-size: 18px;">Your Message Details:</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #6B7280; font-weight: 600;">Subject:</td>
                  <td style="padding: 8px 0; color: #1F2937;">${subject}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6B7280; font-weight: 600;">Message:</td>
                  <td style="padding: 8px 0; color: #1F2937; font-style: italic;">"${message}"</td>
                </tr>
              </table>
            </div>
            
            <div style="background: linear-gradient(135deg, #fef3c7, #fde68a); padding: 20px; border-radius: 10px; margin: 20px 0; text-align: center;">
              <h3 style="margin-top: 0; color: #1d4ed8; font-size: 18px;">🏆 Why Choose HotelHub?</h3>
              <ul style="text-align: left; color: #1e3a8a; line-height: 1.8; list-style: none; padding: 0;">
                <li style="margin-bottom: 10px;">✅ <strong>Luxury Properties:</strong> Handpicked premium hotels across India</li>
                <li style="margin-bottom: 10px;">✅ <strong>Best Price Guarantee:</strong> Competitive pricing on all bookings</li>
                <li style="margin-bottom: 10px;">✅ <strong>24/7 Customer Support:</strong> Always here to assist you</li>
                <li style="margin-bottom: 10px;">✅ <strong>Secure Payments:</strong> Safe and encrypted transactions</li>
                <li>✅ <strong>Exclusive Deals:</strong> Amazing offers and discounts</li>
              </ul>
            </div>
            
            <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0; border: 2px dashed #d4a843;">
              <p style="margin: 0 0 15px; color: #374151; font-weight: 600;">What happens next?</p>
              <ol style="color: #6B7280; line-height: 2; padding-left: 20px;">
                <li>Our team will review your message within <strong>24 hours</strong></li>
                <li>You'll receive a personalized response at this email address</li>
                <li>We'll address all your queries and provide assistance</li>
              </ol>
            </div>
            
            <p style="color: #374151; line-height: 1.6;">In the meantime, feel free to explore our <a href="/hotels" style="color: #2563eb; text-decoration: none; font-weight: 600;">amazing hotel collection</a> or check out our <a href="/deals" style="color: #2563eb; text-decoration: none; font-weight: 600;">exclusive deals</a>.</p>
            
            <div style="text-align: center; margin: 25px 0;">
              <p style="color: #6B7280; font-size: 14px; margin-bottom: 10px;">Need immediate assistance?</p>
              <p style="color: #1F2937; font-weight: 600;">📧 ${adminEmail} | 📞 +91 98765 43210</p>
            </div>
            
            <div style="background: #F3F4F6; padding: 15px; border-radius: 8px; margin-top: 20px; text-align: center;">
              <p style="margin: 0; color: #6B7280; font-size: 13px;">
                Thank you for choosing <strong>HotelHub</strong> - Your trusted partner for hotel bookings across India.
              </p>
            </div>
            
            <p style="color: #9CA3AF; font-size: 12px; margin-top: 20px; text-align: center; border-top: 1px solid #E5E7EB; padding-top: 15px;">
              This is an automated acknowledgment from HotelHub.<br>
              © ${new Date().getFullYear()} HotelHub. All rights reserved.
            </p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Contact form acknowledgment email sent to ${senderEmail}`);
    return true;
  } catch (error) {
    console.error('Error sending contact form acknowledgment:', error.message);
    return false;
  }
};

// Send check-in reminder email to user and partner
const sendCheckInReminder = async (booking, hotel, user, room) => {
  try {
    const transporter = createTransporter();
    const adminEmail = getAdminEmail();
    const checkInDate = new Date(booking.checkIn).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const nights = Math.ceil((new Date(booking.checkOut) - new Date(booking.checkIn)) / (1000 * 60 * 60 * 24));

    const detailsBlock = `
      <div style="background:white;padding:16px;border-radius:10px;margin:20px 0;border-left:4px solid #f59e0b">
        <p style="margin:0 0 8px"><strong>Hotel:</strong> ${hotel.name}</p>
        <p style="margin:0 0 8px"><strong>Location:</strong> ${hotel.location || hotel.city || ''}</p>
        <p style="margin:0 0 8px"><strong>Room:</strong> ${room?.roomType || 'Standard'}</p>
        <p style="margin:0 0 8px"><strong>Check-in:</strong> ${checkInDate}</p>
        <p style="margin:0 0 8px"><strong>Check-out:</strong> ${new Date(booking.checkOut).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        <p style="margin:0 0 8px"><strong>Duration:</strong> ${nights} night${nights > 1 ? 's' : ''}</p>
        <p style="margin:0"><strong>Total Paid:</strong> ₹${booking.totalPrice?.toLocaleString('en-IN')}</p>
      </div>`;

    // Email to guest/user
    await transporter.sendMail({
      from: adminEmail,
      to: booking.guestDetails?.email || user.email,
      subject: `⏰ Check-in Tomorrow — ${hotel.name}`,
      html: `
        <div style="font-family:Arial,sans-serif;padding:20px;max-width:600px;margin:0 auto">
          <div style="background:linear-gradient(135deg,#d97706,#f59e0b);color:white;padding:24px;text-align:center;border-radius:12px 12px 0 0">
            <h2 style="margin:0;font-size:24px">Your Check-in is Tomorrow! 🏨</h2>
            <p style="margin:8px 0 0;opacity:0.9">Get ready for your stay</p>
          </div>
          <div style="background:#FFFBEB;padding:24px;border:1px solid #FDE68A;border-radius:0 0 12px 12px">
            <p style="color:#374151">Hi <strong>${booking.guestDetails?.name || user.name}</strong>,</p>
            <p style="color:#374151">This is a friendly reminder that your check-in at <strong>${hotel.name}</strong> is <strong>tomorrow</strong>.</p>
            ${detailsBlock}
            <div style="background:#FEF3C7;padding:14px;border-radius:8px;margin:16px 0">
              <p style="margin:0;color:#92400E;font-size:13px">📋 <strong>What to bring:</strong> A valid government-issued photo ID and this booking confirmation email.</p>
            </div>
            <p style="color:#6B7280;font-size:12px;margin-top:20px">This is an automated reminder from HotelHub. © ${new Date().getFullYear()} HotelHub.</p>
          </div>
        </div>`
    });

    // Email to partner/hotel owner
    await transporter.sendMail({
      from: adminEmail,
      to: hotel.email,
      subject: `⏰ Guest Check-in Tomorrow — ${booking.guestDetails?.name || user.name}`,
      html: `
        <div style="font-family:Arial,sans-serif;padding:20px;max-width:600px;margin:0 auto">
          <div style="background:linear-gradient(135deg,#d97706,#f59e0b);color:white;padding:24px;text-align:center;border-radius:12px 12px 0 0">
            <h2 style="margin:0;font-size:24px">Guest Arriving Tomorrow 🛎️</h2>
            <p style="margin:8px 0 0;opacity:0.9">Prepare for your incoming guest</p>
          </div>
          <div style="background:#FFFBEB;padding:24px;border:1px solid #FDE68A;border-radius:0 0 12px 12px">
            <p style="color:#374151">A guest is checking in at <strong>${hotel.name}</strong> tomorrow.</p>
            <div style="background:white;padding:16px;border-radius:10px;margin:20px 0;border-left:4px solid #f59e0b">
              <p style="margin:0 0 8px"><strong>Guest:</strong> ${booking.guestDetails?.name || user.name}</p>
              <p style="margin:0 0 8px"><strong>Email:</strong> ${booking.guestDetails?.email || user.email}</p>
              <p style="margin:0 0 8px"><strong>Phone:</strong> ${booking.guestDetails?.phone || user.phone || 'N/A'}</p>
              <p style="margin:0 0 8px"><strong>Room:</strong> ${room?.roomType || 'Standard'} × ${booking.numberOfRooms}</p>
              <p style="margin:0 0 8px"><strong>Check-in:</strong> ${checkInDate}</p>
              <p style="margin:0"><strong>Nights:</strong> ${nights}</p>
            </div>
            <p style="color:#6B7280;font-size:12px;margin-top:20px">This is an automated reminder from HotelHub. © ${new Date().getFullYear()} HotelHub.</p>
          </div>
        </div>`
    });

    console.log(`Check-in reminder sent for booking ${booking._id}`);
    return true;
  } catch (error) {
    console.error('Check-in reminder email error:', error.message);
    return false;
  }
};

const sendPasswordResetOTP = async (email, name, otp) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: getAdminEmail(),
      to: email,
      subject: 'HotelHub — Password Reset OTP',
      html: `
        <div style="font-family:Arial,sans-serif;padding:20px;max-width:600px;margin:0 auto">
          <div style="background:linear-gradient(135deg,#2563eb,#1d4ed8);color:white;padding:24px;text-align:center;border-radius:12px 12px 0 0">
            <h2 style="margin:0">Password Reset Request 🔐</h2>
          </div>
          <div style="background:#F9FAFB;padding:24px;border:1px solid #E5E7EB;border-radius:0 0 12px 12px">
            <p style="color:#374151">Hi <strong>${name}</strong>,</p>
            <p style="color:#374151">Use the OTP below to reset your HotelHub password. It expires in <strong>10 minutes</strong>.</p>
            <div style="text-align:center;margin:30px 0">
              <div style="display:inline-block;background:#eff6ff;border:2px dashed #2563eb;border-radius:12px;padding:20px 40px">
                <p style="margin:0;font-size:36px;font-weight:900;letter-spacing:10px;color:#1d4ed8">${otp}</p>
              </div>
            </div>
            <p style="color:#6B7280;font-size:13px">If you did not request this, please ignore this email. Your password will not change.</p>
            <p style="color:#9CA3AF;font-size:12px;margin-top:20px;border-top:1px solid #E5E7EB;padding-top:15px">© ${new Date().getFullYear()} HotelHub. All rights reserved.</p>
          </div>
        </div>`
    });
    return true;
  } catch (error) {
    console.error('OTP email error:', error.message);
    return false;
  }
};


const sendHotelApprovalEmail = async (partner, hotelName) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: getAdminEmail(),
      to: partner.email,
      subject: `🎉 Congratulations! Your Hotel "${hotelName}" is Approved`,
      html: `
        <div style="font-family:Arial,sans-serif;padding:20px;max-width:600px;margin:0 auto">
          <div style="background:linear-gradient(135deg,#059669,#10b981);color:white;padding:28px;text-align:center;border-radius:12px 12px 0 0">
            <h2 style="margin:0;font-size:26px">🎉 Hotel Approved!</h2>
            <p style="margin:10px 0 0;opacity:0.9">Your listing is now live on HotelHub</p>
          </div>
          <div style="background:#F9FAFB;padding:24px;border:1px solid #E5E7EB;border-radius:0 0 12px 12px">
            <p style="color:#374151;font-size:16px">Dear <strong>${partner.name}</strong>,</p>
            <p style="color:#374151;line-height:1.6">We are thrilled to inform you that your hotel <strong>"${hotelName}"</strong> has been reviewed and <strong style="color:#059669">approved</strong> by our admin team!</p>
            <div style="background:white;padding:20px;border-radius:10px;margin:20px 0;border-left:5px solid #10b981;box-shadow:0 2px 8px rgba(0,0,0,0.06)">
              <h3 style="margin-top:0;color:#059669">✅ What's Next?</h3>
              <ul style="color:#374151;line-height:2;padding-left:20px">
                <li>Log in to your partner dashboard</li>
                <li>Add rooms and set pricing for your hotel</li>
                <li>Your hotel is now visible to guests on HotelHub</li>
                <li>Start receiving bookings!</li>
              </ul>
            </div>
            <div style="background:#ECFDF5;padding:16px;border-radius:8px;margin:16px 0;text-align:center">
              <p style="margin:0;color:#065F46;font-size:15px">🌟 Thank you for partnering with <strong>HotelHub</strong>. We look forward to a successful journey together!</p>
            </div>
            <p style="color:#6B7280;font-size:12px;margin-top:20px;border-top:1px solid #E5E7EB;padding-top:15px;text-align:center">© ${new Date().getFullYear()} HotelHub. All rights reserved.</p>
          </div>
        </div>`
    });
    return true;
  } catch (error) {
    console.error('Hotel approval email error:', error.message);
    return false;
  }
};

// Send notification to admin when new partner registers
const sendNewPartnerNotification = async (partner) => {
  try {
    const transporter = createTransporter();
    const adminEmail = getAdminEmail();

    const mailOptions = {
      from: adminEmail,
      to: adminEmail,
      subject: 'New Partner Registration - Approval Required',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
          <div style="background: #F59E0B; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0;">New Partner Registration</h2>
          </div>
          <div style="background: #F9FAFB; padding: 20px; border: 1px solid #E5E7EB;">
            <p>A new partner has registered and requires your approval.</p>
            <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #F59E0B;">
              <h3 style="margin-top: 0; color: #F59E0B;">Partner Details:</h3>
              <p><strong>Name:</strong> ${partner.name}</p>
              <p><strong>Email:</strong> ${partner.email}</p>
              <p><strong>Phone:</strong> ${partner.phone || 'N/A'}</p>
              <p><strong>Registered On:</strong> ${new Date().toLocaleDateString()}</p>
            </div>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/admin/partners" style="display: inline-block; background: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 15px;">Review Partner</a>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('New partner notification email error:', error.message);
    return false;
  }
};

// Send notification to partner when approved or rejected
const sendPartnerApprovalNotification = async (partner, isApproved) => {
  try {
    const transporter = createTransporter();
    const adminEmail = getAdminEmail();

    const mailOptions = {
      from: adminEmail,
      to: partner.email,
      subject: isApproved ? 'Your Partner Account Has Been Approved! 🎉' : 'Your Partner Account Has Been Rejected',
      html: isApproved ? `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
          <div style="background: #10B981; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0;">Partner Account Approved! 🎉</h2>
          </div>
          <div style="background: #F9FAFB; padding: 20px; border: 1px solid #E5E7EB;">
            <p>Great news! Your partner account has been approved by the admin.</p>
            <p>You can now:</p>
            <ul style="color: #4B5563;">
              <li>Add and manage your hotels</li>
              <li>Create room listings</li>
              <li>View bookings and earnings</li>
              <li>Receive payments to your bank account</li>
            </ul>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/partner/dashboard" style="display: inline-block; background: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 15px;">Go to Partner Dashboard</a>
          </div>
        </div>
      ` : `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
          <div style="background: #EF4444; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0;">Partner Account Rejected</h2>
          </div>
          <div style="background: #F9FAFB; padding: 20px; border: 1px solid #E5E7EB;">
            <p>Unfortunately, your partner account application has been rejected.</p>
            <p>If you believe this is an error or would like to discuss this further, please contact our support team.</p>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/contact" style="display: inline-block; background: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 15px;">Contact Support</a>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Partner approval notification email error:', error.message);
    return false;
  }
};

// Send user registration confirmation email
const sendUserRegistrationEmail = async (user) => {
  try {
    const transporter = createTransporter();
    const adminEmail = getAdminEmail();

    const mailOptions = {
      from: adminEmail,
      to: user.email,
      subject: 'Welcome to HotelHub - Registration Successful!',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #4F46E5, #7C3AED); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">Welcome to HotelHub! 🎉</h1>
          </div>
          <div style="background: #F9FAFB; padding: 30px; border: 1px solid #E5E7EB; border-top: none; border-radius: 0 0 12px 12px;">
            <p style="font-size: 16px; color: #374151; margin-bottom: 20px;">
              Hello <strong>${user.name}</strong>,
            </p>
            <p style="font-size: 14px; color: #6B7280; margin-bottom: 20px;">
              Thank you for registering with HotelHub! We're excited to have you on board.
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4F46E5;">
              <h3 style="margin-top: 0; color: #4F46E5; font-size: 16px;">Your Account Details:</h3>
              <p style="margin: 8px 0; color: #374151;"><strong>Name:</strong> ${user.name}</p>
              <p style="margin: 8px 0; color: #374151;"><strong>Email:</strong> ${user.email}</p>
              <p style="margin: 8px 0; color: #374151;"><strong>Account Type:</strong> User</p>
            </div>

            <p style="font-size: 14px; color: #6B7280; margin-bottom: 20px;">
              You can now:
            </p>
            <ul style="font-size: 14px; color: #6B7280; margin-bottom: 20px; padding-left: 20px;">
              <li>Browse and search hotels</li>
              <li>Book rooms for your trips</li>
              <li>Save your favorite hotels</li>
              <li>View and manage your bookings</li>
              <li>Leave reviews for hotels you've stayed at</li>
            </ul>

            <div style="text-align: center; margin: 30px 0;">
              <a href="http://localhost:3003/hotels" style="background: #4F46E5; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                Explore Hotels
              </a>
            </div>

            <p style="font-size: 12px; color: #9CA3AF; margin-top: 30px;">
              If you have any questions, feel free to contact our support team.
            </p>
          </div>
          <div style="background: #1F2937; color: #9CA3AF; padding: 20px; text-align: center; border-radius: 0 0 12px 12px;">
            <p style="margin: 0; font-size: 12px;">© ${new Date().getFullYear()} HotelHub. All rights reserved.</p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('User registration email sent to:', user.email);
    return true;
  } catch (error) {
    console.error('User registration email error:', error.message);
    return false;
  }
};

// Send partner registration email - telling them to wait for approval
const sendPartnerRegistrationEmail = async (user) => {
  try {
    const transporter = createTransporter();
    const adminEmail = getAdminEmail();

    const mailOptions = {
      from: adminEmail,
      to: user.email,
      subject: 'Welcome to HotelHub - Partner Registration Received!',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #4F46E5, #7C3AED); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">Welcome to HotelHub! 🏨</h1>
          </div>
          <div style="background: #F9FAFB; padding: 30px; border: 1px solid #E5E7EB; border-top: none; border-radius: 0 0 12px 12px;">
            <p style="font-size: 16px; color: #374151; margin-bottom: 20px;">
              Hello <strong>${user.name}</strong>,
            </p>
            <p style="font-size: 14px; color: #6B7280; margin-bottom: 20px;">
              Thank you for registering as a <strong>Partner</strong> with HotelHub!
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #F59E0B;">
              <h3 style="margin-top: 0; color: #F59E0B; font-size: 16px;">⏳ Awaiting Approval</h3>
              <p style="margin: 8px 0; color: #374151;">
                Your partner account is currently under review. Our team will verify your information and approve your account shortly.
              </p>
              <p style="margin: 8px 0; color: #374151;">
                You will receive an email notification once your account is approved or rejected.
              </p>
            </div>

            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #4F46E5; font-size: 16px;">Your Account Details:</h3>
              <p style="margin: 8px 0; color: #374151;"><strong>Name:</strong> ${user.name}</p>
              <p style="margin: 8px 0; color: #374151;"><strong>Email:</strong> ${user.email}</p>
              <p style="margin: 8px 0; color: #374151;"><strong>Account Type:</strong> Partner</p>
            </div>

            <p style="font-size: 12px; color: #9CA3AF; margin-top: 30px;">
              If you have any questions, feel free to contact our support team.
            </p>
          </div>
          <div style="background: #1F2937; color: #9CA3AF; padding: 20px; text-align: center; border-radius: 0 0 12px 12px;">
            <p style="margin: 0; font-size: 12px;">© ${new Date().getFullYear()} HotelHub. All rights reserved.</p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('User registration email sent to:', user.email);
    return true;
  } catch (error) {
    console.error('User registration email error:', error.message);
    return false;
  }
};

const sendPayoutRequestEmail = async (adminEmail, partner, amount, reason, requestId) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: getAdminEmail(),
      to: adminEmail,
      subject: `Payout Request from ${partner.name} — ₹${amount.toLocaleString('en-IN')}`,
      html: `
        <div style="font-family:Arial,sans-serif;padding:20px;max-width:600px;margin:0 auto">
          <div style="background:#F59E0B;color:white;padding:20px;text-align:center;border-radius:8px 8px 0 0">
            <h2 style="margin:0">New Payout Request 💸</h2>
          </div>
          <div style="background:#F9FAFB;padding:20px;border:1px solid #E5E7EB">
            <p>A partner has submitted a payout request that requires your attention.</p>
            <div style="background:white;padding:15px;border-radius:8px;margin:20px 0;border-left:4px solid #F59E0B">
              <p><strong>Partner:</strong> ${partner.name}</p>
              <p><strong>Email:</strong> ${partner.email}</p>
              <p><strong>Requested Amount:</strong> ₹${amount.toLocaleString('en-IN')}</p>
              <p><strong>Reason:</strong> ${reason}</p>
              <p><strong>Request ID:</strong> ${requestId}</p>
              <p><strong>Submitted On:</strong> ${new Date().toLocaleDateString()}</p>
            </div>
            <p>Please log in to the admin dashboard to approve or reject this request.</p>
            <p style="color:#6B7280;font-size:12px;margin-top:20px">This is an automated notification from HotelHub.</p>
          </div>
        </div>`
    });
    return true;
  } catch (error) {
    console.error('Payout request email error:', error.message);
    return false;
  }
};

module.exports = {
  sendBookingConfirmation,
  sendCancellationEmail,
  sendPayoutNotification,
  sendPayoutRequestEmail,
  sendContactFormAcknowledgment,
  sendCheckInReminder,
  sendPasswordResetOTP,
  sendHotelApprovalEmail,
  sendNewPartnerNotification,
  sendPartnerApprovalNotification,
  sendUserRegistrationEmail,
  sendPartnerRegistrationEmail,
  sendHotelRegistrationEmail,
  sendHotelRejectionEmail
};
