const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Warning reasons templates
const warningReasons = {
  'incorrect-information': 'Incorrect or misleading hotel information',
  'poor-service': 'Poor customer service reported by guests',
  'pricing-issues': 'Pricing discrepancies or unexpected charges',
  'no-show': 'Failure to honor confirmed bookings',
  'fake-reviews': 'Suspicious or fake reviews detected',
  'violation-of-terms': 'Violation of platform terms and conditions',
  'inappropriate-content': 'Inappropriate content in hotel listing',
  'unresponsive': 'Unresponsive to guest inquiries or complaints'
};

const sendWarningEmail = async (partnerEmail, partnerName, hotelName, reasons, deadline) => {
  const reasonsList = reasons.map(reason => warningReasons[reason] || reason).join('\n• ');

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: partnerEmail,
    subject: `⚠️ Important: Warning Notice for ${hotelName} - HotelBook Platform`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9fafb; }
          .issues { background: white; padding: 15px; border-left: 4px solid #dc2626; margin: 15px 0; }
          .deadline { background: #fef3c7; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⚠️ Warning Notice</h1>
            <p>HotelBook Platform</p>
          </div>
          <div class="content">
            <p>Dear <strong>${partnerName}</strong>,</p>
            
            <p>We are writing to inform you that we have received complaints/identified issues regarding your hotel listing: <strong>${hotelName}</strong>.</p>
            
            <div class="issues">
              <h3>Issues Identified:</h3>
              <ul>
                <li>${reasonsList}</li>
              </ul>
            </div>
            
            <div class="deadline">
              <h3>⏰ Required Action</h3>
              <p>Please resolve the above issues within <strong>${deadline}</strong> from the date of this email.</p>
            </div>
            
            <p>To resolve these issues, please:</p>
            <ol>
              <li>Log in to your Partner Dashboard</li>
              <li>Review and update your hotel information</li>
              <li>Contact our support team if you need assistance</li>
            </ol>
            
            <p><strong>Important:</strong> Failure to address these issues within the specified time may result in:</p>
            <ul>
              <li>Suspension of your hotel listing</li>
              <li>Removal from the HotelBook platform</li>
              <li>永久 removal without refund</li>
            </ul>
          </div>
          <div class="footer">
            <p>This is an automated message from HotelBook Platform.</p>
            <p>Please do not reply directly to this email. Contact support@hotelbook.com for assistance.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Error sending warning email:', error);
    return { success: false, error: error.message };
  }
};

// Warning reasons for partners
const partnerWarningReasons = {
  'incorrect-information': 'Incorrect or misleading information',
  'poor-service': 'Poor customer service',
  'pricing-issues': 'Pricing discrepancies',
  'violation-of-terms': 'Violation of platform terms',
  'unresponsive': 'Unresponsive to communications',
  'fake-reviews': 'Suspicious activity detected'
};

// Warning reasons for users
const userWarningReasons = {
  'fake-booking': 'Fake or fraudulent bookings',
  'abusive-behavior': 'Abusive behavior towards staff or guests',
  'no-show': 'Frequent no-shows',
  'damage-property': 'Property damage',
  'violation-of-terms': 'Violation of booking terms',
  'refund-abuse': 'Refund abuse'
};

const sendUserWarningEmail = async (userEmail, userName, reasons, deadline) => {
  const reasonsList = reasons.map(reason => userWarningReasons[reason] || reason).join('\n• ');

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: userEmail,
    subject: `⚠️ Important: Warning Notice - HotelBook Platform`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9fafb; }
          .issues { background: white; padding: 15px; border-left: 4px solid #dc2626; margin: 15px 0; }
          .deadline { background: #fef3c7; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⚠️ Warning Notice</h1>
            <p>HotelBook Platform</p>
          </div>
          <div class="content">
            <p>Dear <strong>${userName}</strong>,</p>
            
            <p>We are writing to inform you that we have received reports of issues regarding your account on HotelBook Platform.</p>
            
            <div class="issues">
              <h3>Issues Reported:</h3>
              <ul>
                <li>${reasonsList}</li>
              </ul>
            </div>
            
            <div class="deadline">
              <h3>⏰ Required Action</h3>
              <p>Please resolve the above issues within <strong>${deadline}</strong> from the date of this email.</p>
            </div>
            
            <p><strong>Important:</strong> Failure to address these issues may result in:</p>
            <ul>
              <li>Suspension of your account</li>
              <li>Permanent removal from the platform</li>
            </ul>
          </div>
          <div class="footer">
            <p>This is an automated message from HotelBook Platform.</p>
            <p>Please do not reply directly to this email. Contact support@hotelbook.com for assistance.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Error sending warning email:', error);
    return { success: false, error: error.message };
  }
};

const sendPartnerWarningEmail = async (partnerEmail, partnerName, reasons, deadline) => {
  const reasonsList = reasons.map(reason => partnerWarningReasons[reason] || reason).join('\n• ');

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: partnerEmail,
    subject: `⚠️ Important: Warning Notice - HotelBook Platform`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9fafb; }
          .issues { background: white; padding: 15px; border-left: 4px solid #dc2626; margin: 15px 0; }
          .deadline { background: #fef3c7; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⚠️ Warning Notice</h1>
            <p>HotelBook Platform</p>
          </div>
          <div class="content">
            <p>Dear Partner <strong>${partnerName}</strong>,</p>
            
            <p>We are writing to inform you that we have received reports of issues regarding your partner account on HotelBook Platform.</p>
            
            <div class="issues">
              <h3>Issues Reported:</h3>
              <ul>
                <li>${reasonsList}</li>
              </ul>
            </div>
            
            <div class="deadline">
              <h3>⏰ Required Action</h3>
              <p>Please resolve the above issues within <strong>${deadline}</strong> from the date of this email.</p>
            </div>
            
            <p>To resolve these issues, please:</p>
            <ol>
              <li>Log in to your Partner Dashboard</li>
              <li>Review your account settings</li>
              <li>Contact our support team if you need assistance</li>
            </ol>
            
            <p><strong>Important:</strong> Failure to address these issues may result in:</p>
            <ul>
              <li>Suspension of your account</li>
              <li>Removal from the HotelBook platform</li>
            </ul>
          </div>
          <div class="footer">
            <p>This is an automated message from HotelBook Platform.</p>
            <p>Please do not reply directly to this email. Contact support@hotelbook.com for assistance.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Error sending warning email:', error);
    return { success: false, error: error.message };
  }
};

module.exports = { sendWarningEmail, warningReasons, sendUserWarningEmail, sendPartnerWarningEmail, userWarningReasons, partnerWarningReasons };
