import crypto from "crypto";
import bcrypt from "bcryptjs";

export const generateAndHashApiKey = async () => {
  const rawKey = "pk_" + crypto.randomBytes(24).toString("hex");

  const salt = await bcrypt.genSalt(10);
  const hashedKey = await bcrypt.hash(rawKey, salt);

  return { rawKey, hashedKey };
};
