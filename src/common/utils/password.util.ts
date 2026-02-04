import * as bcrypt from 'bcrypt';

export const hashPassword = async (password: string) => {
  const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS ?? 10);
  return bcrypt.hash(password, SALT_ROUNDS);
};

export const comparePassword = async (
  password: string,
  hashed: string,
) => {
  return bcrypt.compare(password, hashed);
};
