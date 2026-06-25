import bcrypt from 'bcryptjs';

export const hash = async (plainPassword: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainPassword, salt);
};

export const compare = async (
  plainPassword: string,
  encryptedPassword: string
): Promise<boolean> => {
  return bcrypt.compare(plainPassword, encryptedPassword);
};
