import speakeasy from 'speakeasy';
export const generateTOTP = () => {
  return speakeasy.totp({
    secret: speakeasy.generateSecret({ length: 20 }).base32,
    encoding: 'base32'
  });
};
export const verifyTOTP = (secret: string, token: string) => {
  return speakeasy.totp.verify({
    secret,
    encoding: 'base32',
    token,
    window: 1
  });
};
export const generateNumericOTP = (length: number = 6): string => {
  return Math.floor(100000 + Math.random() * 900000).toString().slice(0, length);
};
const otpStore = new Map<string, { otp: string; expires: number }>();
export const storeOTP = (key: string, otp: string, ttlSeconds: number = 300) => {
  otpStore.set(key, { otp, expires: Date.now() + ttlSeconds * 1000 });
};
export const verifyStoredOTP = (key: string, otp: string): boolean => {
  const record = otpStore.get(key);
  if (!record) return false;
  if (Date.now() > record.expires) {
    otpStore.delete(key);
    return false;
  }
  const valid = record.otp === otp;
  if (valid) otpStore.delete(key);
  return valid;
};
