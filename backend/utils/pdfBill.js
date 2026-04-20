const PDFDocument = require('pdfkit');

const generateBookingBillPDF = async (booking, hotel, user, room, payment = null) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 30 });
      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      const primary = '#1E3A8A';
      const dark = '#111827';
      const gray = '#6B7280';
      const border = '#E5E7EB';
      const green = '#059669';
      const amber = '#D97706';

      const fmtMoney = (amt) => 'Rs. ' + new Intl.NumberFormat('en-IN').format(amt);
      const cap = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';

      // HEADER
      doc.rect(0, 0, 595, 60).fill(primary);
      doc.fillColor('#FFF').fontSize(20).font('Helvetica-Bold').text('HotelHub - Hotel Booking', 0, 18, { align: 'center' });
      doc.fontSize(10).text('Your Comfort Our Priority', 0, 40, { align: 'center' });

      // Invoice Number
      doc.fillColor(dark).fontSize(9).text(`Invoice: INV-HH-${booking._id.toString().slice(-8).toUpperCase()}`, 30, 75);
      doc.text(`Date: ${new Date(booking.createdAt).toLocaleDateString('en-IN')}`, 400, 75);

      // GUEST INFO
      doc.rect(30, 95, 250, 80).fill('#F9FAFB').stroke(border);
      doc.fillColor(primary).fontSize(10).font('Helvetica-Bold').text('GUEST', 40, 105);
      doc.fillColor(dark).fontSize(9).font('Helvetica');
      doc.text(booking.guestDetails?.name || user.name || 'Guest', 40, 120);
      doc.fillColor(gray).fontSize(8);
      doc.text(booking.guestDetails?.email || user.email || '', 40, 135);
      doc.text(booking.guestDetails?.phone || user.phone || '', 40, 148);

      // HOTEL INFO  
      doc.rect(295, 95, 270, 80).fill('#F9FAFB').stroke(border);
      doc.fillColor(primary).fontSize(10).font('Helvetica-Bold').text('HOTEL', 305, 105);
      doc.fillColor(dark).fontSize(9).font('Helvetica');
      doc.text(hotel.name || 'Hotel', 305, 120);
      doc.fillColor(gray).fontSize(8);
      doc.text(hotel.address || '', 305, 133);
      doc.text(`${hotel.city || ''} - ${hotel.pincode || ''}, ${hotel.state || ''}`, 305, 146);
      doc.text(`Ph: ${hotel.phone || 'N/A'} | GSTIN: ${hotel.gstin || 'N/A'}`, 305, 159);

      let y = 190;

      // BOOKING DETAILS
      doc.fillColor(dark).fontSize(10).font('Helvetica-Bold').text('BOOKING DETAILS', 30, y);
      doc.strokeColor(primary).lineWidth(1).moveTo(30, y + 12).lineTo(565, y + 12).stroke();
      y += 20;

      // 4 boxes
      const bw = 125, bh = 45;
      doc.rect(30, y, bw, bh).fill('#EFF6FF').stroke(border);
      doc.fillColor(primary).fontSize(7).text('CHECK-IN', 35, y + 5);
      doc.fillColor(dark).fontSize(10).text(new Date(booking.checkIn).toLocaleDateString('en-IN'), 35, y + 18);

      doc.rect(165, y, bw, bh).fill('#EFF6FF').stroke(border);
      doc.fillColor(primary).fontSize(7).text('CHECK-OUT', 170, y + 5);
      doc.fillColor(dark).fontSize(10).text(new Date(booking.checkOut).toLocaleDateString('en-IN'), 170, y + 18);

      const nights = Math.ceil((new Date(booking.checkOut) - new Date(booking.checkIn)) / (1000 * 60 * 60 * 24));
      doc.rect(300, y, bw, bh).fill('#EFF6FF').stroke(border);
      doc.fillColor(primary).fontSize(7).text('NIGHTS', 305, y + 5);
      doc.fillColor(dark).fontSize(12).font('Helvetica-Bold').text(`${nights}`, 305, y + 18);

      doc.rect(435, y, bw, bh).fill('#EFF6FF').stroke(border);
      doc.fillColor(primary).fontSize(7).text('ROOMS', 440, y + 5);
      doc.fillColor(dark).fontSize(12).font('Helvetica-Bold').text(`${booking.numberOfRooms || 1}`, 440, y + 18);
      doc.fontSize(7).text(room?.roomType ? cap(room.roomType) : 'Standard', 440, y + 32);

      y += 60;

      // GUESTS INFO
      doc.rect(30, y, 265, 45).fill('#FEF9E7').stroke(border);
      doc.fillColor(primary).fontSize(9).font('Helvetica-Bold').text('GUESTS', 35, y + 5);
      doc.fillColor(dark).fontSize(11).font('Helvetica-Bold').text(`${booking.numberOfGuests || 1}`, 35, y + 18);
      doc.fillColor(gray).fontSize(8).font('Helvetica').text('Number of Guests', 35, y + 32);

      // ROOM TYPE INFO
      doc.rect(300, y, 265, 45).fill('#F0FDF4').stroke(border);
      doc.fillColor(primary).fontSize(9).font('Helvetica-Bold').text('ROOM DETAILS', 305, y + 5);
      doc.fillColor(dark).fontSize(9).font('Helvetica').text(room?.roomType ? cap(room.roomType) : 'Standard', 305, y + 18);
      doc.fillColor(gray).fontSize(8).text(`Price: ${fmtMoney(room?.price || 0)} / night`, 305, y + 32);

      y += 60;

      // PAYMENT TABLE
      doc.fillColor(dark).fontSize(10).font('Helvetica-Bold').text('PAYMENT BREAKUP', 30, y);
      doc.strokeColor(primary).lineWidth(1).moveTo(30, y + 12).lineTo(565, y + 12).stroke();
      y += 20;

      // Table header
      doc.rect(30, y, 535, 18).fill('#F3F4F6').stroke(border);
      doc.fillColor(dark).fontSize(8).font('Helvetica-Bold').text('Description', 35, y + 5);
      doc.text('Amount', 450, y + 5, { align: 'right' });
      y += 18;

      // Room charges
      const orig = booking.originalPrice || 0;
      const disc = booking.discountApplied || 0;
      const total = booking.totalPrice || 0;

      doc.fillColor(dark).fontSize(8).text(`Room Charges (${nights} nights x ${booking.numberOfRooms || 1} room)`, 35, y + 3);
      doc.text(fmtMoney(orig), 450, y + 3, { align: 'right' });
      y += 15;

      if (disc > 0) {
        doc.fillColor(green).text(`Discount - ${booking.couponCode || ''}`, 35, y + 3);
        doc.text(`-${fmtMoney(disc)}`, 450, y + 3, { align: 'right' });
        y += 15;
      }

      doc.strokeColor(border).moveTo(35, y).lineTo(565, y).stroke();
      y += 8;

      doc.fillColor(dark).fontSize(9).font('Helvetica-Bold').text('Total Paid', 35, y + 3);
      doc.fillColor(primary).fontSize(11).text(fmtMoney(total), 450, y + 1, { align: 'right' });

      y += 30;

      // PAYMENT INFO
      doc.rect(30, y, 535, 45).fill('#F9FAFB').stroke(border);
      doc.fillColor(primary).fontSize(10).font('Helvetica-Bold').text('PAYMENT INFO', 40, y + 5);
      
      const pm = payment?.method || (booking.razorpayPaymentId ? 'card' : 'unknown');
      const pmName = pm === 'card' ? 'Card' : pm === 'upi' ? 'UPI' : pm === 'netbanking' ? 'Net Banking' : pm === 'wallet' ? 'Wallet' : 'Pending';
      const status = booking.paymentStatus || (payment?.status === 'paid' ? 'paid' : 'pending');
      
      doc.font('Helvetica').fontSize(8).fillColor(dark);
      doc.text(`Method: ${pmName}`, 40, y + 22);
      doc.text(`Status: ${status.toUpperCase()}`, 200, y + 22);
      doc.fillColor(gray).text(`Transaction: ${payment?.paymentId || booking.razorpayPaymentId || 'N/A'}`, 40, y + 34);

      y += 60;

      // TERMS
      doc.fillColor(dark).fontSize(9).font('Helvetica-Bold').text('Terms & Conditions', 30, y);
      doc.strokeColor(border).lineWidth(0.5).moveTo(30, y + 10).lineTo(565, y + 10).stroke();
      y += 15;
      doc.fillColor(gray).fontSize(7).font('Helvetica');
      doc.text('1. This is a computer-generated invoice. No signature required.', 30, y);
      doc.text('2. Please carry valid ID proof at check-in.', 30, y + 10);
      doc.text('3. Cancellation as per hotel policy.', 30, y + 20);

      // FOOTER
      y += 45;
      doc.strokeColor(primary).lineWidth(1).moveTo(30, y).lineTo(565, y).stroke();
      y += 8;
      doc.fillColor(primary).fontSize(10).font('Helvetica-Bold').text('Thank You for Booking With Us!', { align: 'center' });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generateBookingBillPDF };
