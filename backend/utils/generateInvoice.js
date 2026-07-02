const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Generates a PDF invoice for a given order + payment, saves it to
// /uploads/invoices, and returns the relative file path.
const generateInvoice = async (order, payment) => {
  const dir = path.join(__dirname, '..', 'uploads', 'invoices');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const fileName = `invoice-${order._id}.pdf`;
  const filePath = path.join(dir, fileName);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    doc.fontSize(20).text('Logistics Delivery Invoice', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Invoice Date: ${new Date().toLocaleDateString()}`);
    doc.text(`Order ID: ${order._id}`);
    doc.text(`Payment Status: ${payment.paymentStatus}`);
    doc.moveDown();

    doc.fontSize(12).text('Pickup:', { underline: true });
    doc.fontSize(10).text(order.pickup.address);
    doc.moveDown(0.5);

    doc.fontSize(12).text('Drop:', { underline: true });
    doc.fontSize(10).text(order.drop.address);
    doc.moveDown();

    doc.fontSize(12).text('Package Details:', { underline: true });
    doc.fontSize(10).text(`Type: ${order.packageType}`);
    doc.text(`Weight: ${order.weightKg} kg`);
    doc.text(`Distance: ${order.distanceKm} km`);
    doc.moveDown();

    doc.fontSize(14).text(`Total Amount: ₹${payment.amount}`, { align: 'right' });

    doc.end();

    stream.on('finish', () => resolve(`/uploads/invoices/${fileName}`));
    stream.on('error', reject);
  });
};

module.exports = generateInvoice;
