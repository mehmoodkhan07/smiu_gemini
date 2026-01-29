import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "your-fallback-secret-for-dev-only";

export const signToken = (payload: object) => {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
};

export const verifyToken = (token: string) => {
  try {
    return jwt.verify(token, SECRET);
  } catch (error) {
    return null; // Return null instead of throwing to handle errors gracefully
  }
};