import PDFDocument from 'pdfkit';
import { generateQRImage } from './qrService';
import { uploadToS3 } from './storageService';
import { prisma } from '../../prisma/client';
export const generateBadge = async (appointmentId: number): Promise<string> => {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: {
      visitor: true,
      host: { include: { user: true, department: true } }
    }
  });
  if (!appointment) throw new Error('Appointment not found');
  const doc = new PDFDocument({ size: [400, 600] });
  const buffers: Buffer[] = [];
  doc.on('data', buffers.push.bind(buffers));
  doc.on('end', () => {});
  doc.rect(0, 0, 400, 600).fill('#f0f4f8');
  doc.fontSize(16).text('ENTERPRISE VMS', 20, 20, { align: 'center' });
  if (appointment.visitor.photo_url) {
    try {
      doc.image(appointment.visitor.photo_url, 150, 80, { width: 100 });
    } catch {}
  }
  doc.fontSize(18).text(`${appointment.visitor.first_name} ${appointment.visitor.last_name}`, 20, 210);
  doc.fontSize(12).text(`Company: ${appointment.visitor.company || 'N/A'}`, 20, 240);
  doc.text(`Host: ${appointment.host.user.full_name}`, 20, 260);
  doc.text(`Department: ${appointment.host.department.name}`, 20, 280);
  doc.text(`Date: ${appointment.visit_date.toDateString()}`, 20, 300);
  doc.text(`Time: ${appointment.visit_time || 'N/A'}`, 20, 320);
  const qrImage = await generateQRImage(appointment.qr_code || '');
  doc.image(qrImage, 270, 400, { width: 100 });
  doc.fontSize(10).text('CONFIDENTIAL - VISITOR BADGE', 20, 570);
  doc.end();
  const pdfBuffer = Buffer.concat(buffers);
  const url = await uploadToS3(pdfBuffer, `badges/${appointmentId}.pdf`, 'application/pdf');
  await prisma.appointment.update({
    where: { id: appointmentId },
    data: { badge_url: url }
  });
  return url;
};
