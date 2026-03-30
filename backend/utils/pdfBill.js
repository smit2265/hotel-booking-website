const PDFDocument = require('pdfkit');

/**
 * Generate a PDF bill for a hotel booking
 * @param {Object} booking - The booking object
 * @param {Object} hotel - The hotel object
 * @param {Object} user - The user object
 * @param {Object} room - The room object
 * @returns {Promise<Buffer>} - The PDF buffer
 */
const generateBookingBillPDF = async (booking, hotel, user, room) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50,
        info: {
          Title: `Hotel Booking Invoice - ${booking._id}`,
          Author: 'HotelHub',
          Subject: 'Booking Invoice'
        }
      });

      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      // Colors
      const primaryColor = '#4F46E5';
      const darkColor = '#1F2937';
      const grayColor = '#6B7280';
      const lightGray = '#F3F4F6';
      const borderColor = '#E5E7EB';

      // Header
      doc.fillColor(primaryColor)
        .fontSize(28)
        .font('Helvetica-Bold')
        .text('HOTEL BOOKING INVOICE', { align: 'center' });

      doc.moveDown(0.5);
      doc.fillColor(grayColor)
        .fontSize(10)
        .font('Helvetica')
        .text('HotelHub - Your Trusted Hotel Booking Platform', { align: 'center' });

      doc.moveDown(1);

      // Horizontal line
      doc.strokeColor(primaryColor)
        .lineWidth(2)
        .moveTo(50, doc.y)
        .lineTo(550, doc.y)
        .stroke();

      doc.moveDown(0.8);

      // Invoice details section
      const checkInDate = new Date(booking.checkIn);
      const checkOutDate = new Date(booking.checkOut);
      const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
      const originalPrice = booking.originalPrice || (room?.price || 0) * nights * booking.numberOfRooms;
      const discountAmount = booking.discountApplied || 0;
      const pricePerNight = room?.price || (nights * booking.numberOfRooms > 0 ? (originalPrice / (nights * booking.numberOfRooms)).toFixed(2) : 0);

      // Invoice Number and Date
      doc.fillColor(darkColor)
        .fontSize(10)
        .font('Helvetica-Bold');

      const invoiceDetailsY = doc.y;
      doc.text('Invoice Number:', 50);
      doc.text('Booking Date:', 300);

      doc.font('Helvetica').fillColor(darkColor);
      doc.text(`INV-${booking._id.toString().slice(-8).toUpperCase()}`, 130, invoiceDetailsY, { continued: true });
      doc.text(new Date(booking.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), 390, invoiceDetailsY);

      doc.moveDown(1);

      // Draw sections
      const sectionWidth = 500;
      const sectionX = 50;

      // Hotel Details Section
      const hotelSectionY = doc.y;
      doc.fillColor(primaryColor)
        .fontSize(12)
        .font('Helvetica-Bold')
        .text('HOTEL DETAILS', sectionX);

      doc.strokeColor(borderColor)
        .lineWidth(1)
        .moveTo(sectionX, hotelSectionY + 18)
        .lineTo(sectionX + sectionWidth, hotelSectionY + 18)
        .stroke();

      doc.moveDown(0.3);
      doc.fillColor(darkColor)
        .fontSize(10)
        .font('Helvetica');

      const hotelY = doc.y;
      doc.text(`Hotel Name: ${hotel.name}`, sectionX);
      doc.text(`Address: ${hotel.address || ''}, ${hotel.city || ''}, ${hotel.state || ''}`, sectionX);
      doc.text(`Phone: ${hotel.phone || 'N/A'}`, sectionX);
      doc.text(`Email: ${hotel.email || 'N/A'}`, sectionX);

      doc.moveDown(1);

      // Guest Details Section
      const guestSectionY = doc.y;
      doc.fillColor(primaryColor)
        .fontSize(12)
        .font('Helvetica-Bold')
        .text('GUEST DETAILS', sectionX);

      doc.strokeColor(borderColor)
        .lineWidth(1)
        .moveTo(sectionX, guestSectionY + 18)
        .lineTo(sectionX + sectionWidth, guestSectionY + 18)
        .stroke();

      doc.moveDown(0.3);
      doc.fillColor(darkColor)
        .fontSize(10)
        .font('Helvetica');

      doc.text(`Guest Name: ${booking.guestDetails?.name || user.name}`, sectionX);
      doc.text(`Email: ${booking.guestDetails?.email || user.email}`, sectionX);
      doc.text(`Phone: ${booking.guestDetails?.phone || user.phone || 'N/A'}`, sectionX);

      doc.moveDown(1);

      // Booking Details Section
      const bookingSectionY = doc.y;
      doc.fillColor(primaryColor)
        .fontSize(12)
        .font('Helvetica-Bold')
        .text('BOOKING DETAILS', sectionX);

      doc.strokeColor(borderColor)
        .lineWidth(1)
        .moveTo(sectionX, bookingSectionY + 18)
        .lineTo(sectionX + sectionWidth, bookingSectionY + 18)
        .stroke();

      doc.moveDown(0.3);
      doc.fillColor(darkColor)
        .fontSize(10)
        .font('Helvetica');

      doc.text(`Booking ID: ${booking._id}`, sectionX);
      doc.text(`Room Type: ${room?.roomType || 'Standard'}`, sectionX);
      doc.text(`Check-in Date: ${checkInDate.toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}`, sectionX);
      doc.text(`Check-out Date: ${checkOutDate.toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}`, sectionX);
      doc.text(`Number of Nights: ${nights}`, sectionX);
      doc.text(`Number of Rooms: ${booking.numberOfRooms}`, sectionX);
      doc.text(`Number of Guests: ${booking.numberOfGuests || 1}`, sectionX);

      doc.moveDown(1);

      // Payment Details Section - Box style
      const paymentBoxY = doc.y;
      doc.fillColor(primaryColor)
        .fontSize(12)
        .font('Helvetica-Bold')
        .text('PAYMENT SUMMARY', sectionX);

      doc.strokeColor(borderColor)
        .lineWidth(1)
        .moveTo(sectionX, paymentBoxY + 18)
        .lineTo(sectionX + sectionWidth, paymentBoxY + 18)
        .stroke();

      doc.moveDown(0.5);

      // Payment breakdown
      const pricePerNightVal = parseFloat(pricePerNight).toFixed(2);
      const originalPriceVal = parseFloat(originalPrice).toFixed(2);
      const discountVal = parseFloat(discountAmount).toFixed(2);
      const totalVal = parseFloat(booking.totalPrice).toFixed(2);

      const priceLines = [
        ['Price per Night:', `Rs.${pricePerNightVal}`],
        ['Number of Rooms:', `${booking.numberOfRooms}`],
        ['Number of Nights:', `${nights}`],
        ['Subtotal (Original):', `Rs.${originalPriceVal}`]
      ];

      let lineY = doc.y;
      priceLines.forEach(([label, value]) => {
        doc.fillColor(darkColor)
          .fontSize(10)
          .font('Helvetica')
          .text(label, sectionX, lineY);
        doc.text(value, 450, lineY, { align: 'right' });
        lineY += 18;
      });

      if (booking.couponCode) {
        doc.fillColor('#059669')
          .fontSize(10)
          .font('Helvetica-Bold')
          .text(`Coupon Applied (${booking.couponCode}):`, sectionX, lineY);
        doc.fillColor('#059669')
          .text(`-Rs.${discountVal}`, 450, lineY, { align: 'right' });
        lineY += 18;
      }

      // Total line with background
      doc.moveDown(0.5);
      lineY = doc.y;

      // Draw background for total
      doc.rect(sectionX, lineY - 5, sectionWidth, 35)
        .fill(lightGray);

      doc.fillColor(darkColor)
        .fontSize(12)
        .font('Helvetica-Bold')
        .text('TOTAL AMOUNT PAID:', sectionX, lineY);
      doc.fillColor(primaryColor)
        .text(`Rs.${totalVal}`, 450, lineY, { align: 'right' });

      doc.moveDown(1.5);

      // Payment Status
      doc.fillColor(darkColor)
        .fontSize(10)
        .font('Helvetica');

      const paymentStatus = booking.paymentStatus === 'paid' ? 'PAID' : booking.paymentStatus.toUpperCase();
      const bookingStatus = booking.bookingStatus.toUpperCase();

      doc.text(`Payment Status: ${paymentStatus}`, sectionX);
      doc.text(`Booking Status: ${bookingStatus}`, sectionX);

      doc.moveDown(1.5);

      // Terms and Conditions
      const termsY = doc.y;
      doc.fillColor(darkColor)
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('Terms & Conditions:', sectionX);

      doc.strokeColor(borderColor)
        .lineWidth(1)
        .moveTo(sectionX, termsY + 15)
        .lineTo(sectionX + sectionWidth, termsY + 15)
        .stroke();

      doc.moveDown(0.3);
      doc.fillColor(grayColor)
        .fontSize(9)
        .font('Helvetica');

      const terms = [
        '1. This is a computer-generated invoice and does not require a signature.',
        '2. Please present this invoice at the time of check-in.',
        '3. For any queries, contact the hotel directly.',
        '4. Cancellation policy applies as per hotel rules.',
        '5. Check-in time is from the hotel\'s designated check-in time.',
        '6. Early check-out may result in additional charges as per hotel policy.'
      ];

      terms.forEach(term => {
        doc.text(term, sectionX);
        doc.moveDown(0.25);
      });

      doc.moveDown(1);

      // Footer
      doc.strokeColor(primaryColor)
        .lineWidth(2)
        .moveTo(50, doc.y)
        .lineTo(550, doc.y)
        .stroke();

      doc.moveDown(0.5);
      doc.fillColor(primaryColor)
        .fontSize(14)
        .font('Helvetica-Bold')
        .text('Thank you for booking with HotelHub!', { align: 'center' });

      doc.fillColor(grayColor)
        .fontSize(9)
        .font('Helvetica')
        .text('We look forward to hosting you!', { align: 'center' });

      doc.moveDown(0.5);
      doc.text('HotelHub - Your Trusted Hotel Booking Platform', { align: 'center' });
      doc.text(`${process.env.FRONTEND_URL || 'https://hotelhub.com'} | support@hotelhub.com`, { align: 'center' });

      // Finalize the PDF
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generateBookingBillPDF };
