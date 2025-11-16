import jwt, { TokenExpiredError, JsonWebTokenError } from "jsonwebtoken";
import { AuthPayload } from "../types/auth-payload";

const JWT_SECRET = process.env.JWT_SECRET_KEY;

if (!JWT_SECRET) {
  console.error("❌ Missing JWT_SECRET_KEY in environment variables");
  process.exit(1);
}

// ----------------------------
// 🔥 SIGN TOKEN
// ----------------------------
export const signToken = (user: AuthPayload): string => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      username: user.username, // ✔ thêm để không cần query DB vô lý
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: "72h" }
  );
};

// ----------------------------
// 🔥 VERIFY TOKEN
// ----------------------------
export const verifyToken = (
  token: string
): AuthPayload | "expired" | "invalid" => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthPayload;
    return decoded;
  } catch (error) {
    if (error instanceof TokenExpiredError) return "expired";
    if (error instanceof JsonWebTokenError) return "invalid";
    return "invalid";
  }
};
