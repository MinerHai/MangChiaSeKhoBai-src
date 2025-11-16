import { useRef, useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";

export const useRecaptcha = () => {
  const recaptchaRef = useRef<ReCAPTCHA | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string>("");

  const onCaptchaChange = (token: string | null) => {
    setCaptchaToken(token || "");
  };

  const resetCaptcha = () => {
    setCaptchaToken("");
    recaptchaRef.current?.reset();
  };

  return { recaptchaRef, captchaToken, onCaptchaChange, resetCaptcha };
};
