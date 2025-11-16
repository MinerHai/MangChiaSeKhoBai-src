import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmail(to: string, code: string) {
  try {
    const result = await resend.emails.send({
      from: process.env.FROM_EMAIL!,
      to,
      subject: "Mã xác thực OTP",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 12px;">
          <h2 style="color: #333;">Mã OTP đăng nhập</h2>
          <p>Mã OTP của bạn là:</p>
          <h1 style="color: #007bff;">${code}</h1>
          <p style="color: #555;">OTP sẽ hết hạn trong 2 phút.</p>
        </div>
      `,
    });

    return result;
  } catch (error) {
    console.error("Send OTP error:", error);
    throw error;
  }
}
