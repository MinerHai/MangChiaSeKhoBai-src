import type { Request, Response, NextFunction } from "express";

const projectId = "miner-project-430213"; // Thay bằng project ID của bạn
const apiKey = process.env.RECAPTCHA_API_KEY!;
const siteKey = process.env.RECAPTCHA_SITE_KEY!;

interface RecaptchaAssessmentResponse {
  tokenProperties?: {
    valid: boolean;
    invalidReason?: string;
    hostname?: string;
    action?: string;
  };
  riskAnalysis?: {
    score: number;
    reasons: string[];
  };
}

export const verifyRecaptcha = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.body.recaptchaToken;
    console.log("🔍 Recaptcha token client gửi lên:", req.body.recaptchaToken);

    if (!token) {
      return res.status(400).json({ message: "Missing CAPTCHA token" });
    }

    const url = `https://recaptchaenterprise.googleapis.com/v1/projects/${projectId}/assessments?key=${apiKey}`;

    const payload = {
      event: {
        token,
        siteKey,
        expectedAction: req.path.includes("login") ? "LOGIN" : "REGISTER",
      },
    };

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    console.log("👉 URL verify:", url);
    console.log("👉 Payload gửi Google:", payload);

    const data = (await response.json()) as RecaptchaAssessmentResponse;

    // Kiểm tra token hợp lệ
    if (!data.tokenProperties?.valid) {
      return res.status(400).json({
        message: "Invalid CAPTCHA token",
        reason: data.tokenProperties?.invalidReason,
      });
    }

    // Kiểm tra điểm
    const score = data.riskAnalysis?.score ?? 0;
    if (score < 0.3) {
      return res.status(400).json({
        message: "Suspicious activity detected (CAPTCHA score too low)",
        score,
      });
    }

    next();
  } catch (error) {
    console.error("reCAPTCHA verification error:", error);
    return res
      .status(500)
      .json({ message: "CAPTCHA verification error", error });
  }
};
