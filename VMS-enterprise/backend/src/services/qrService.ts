import jwt from 'jsonwebtoken';
import QRCode from 'qrcode';
export const generateQRToken = (appointmentId: number): string => {
  return jwt.sign(
    { appointmentId, type: 'VISIT' },
    process.env.QR_SECRET!,
    { expiresIn: '24h' }
  );
};
export const decodeQRToken = (token: string): { appointmentId: number } => {
  return jwt.verify(token, process.env.QR_SECRET!) as any;
};
export const generateQRImage = async (token: string): Promise<string> => {
  return await QRCode.toDataURL(token);
};
