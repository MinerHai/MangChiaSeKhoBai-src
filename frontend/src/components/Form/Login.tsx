import { useState, useRef } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "../../schemas/authSchema";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Heading,
  Input,
  Stack,
  Text,
  useColorModeValue,
  chakra,
  Link as ChakraLink,
} from "@chakra-ui/react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { login } from "../../services/authService";
import { ROUTES } from "../../router";
import { useAuth } from "../../stores/useAuthStore";
import OtpLoginModal from "../OtpLoginModal";

export default function LoginPage() {
  const [message, setMessage] = useState("");
  const [otpOpen, setOtpOpen] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");
  const navigate = useNavigate();
  const { restoreSession, setUser } = useAuth();

  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const [recaptchaToken, setRecaptchaToken] = useState("");

  const {
    register: formRegister,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    try {
      if (!recaptchaToken) {
        setMessage("❌ Vui lòng xác nhận CAPTCHA");
        return;
      }

      const res = await login(data.email, data.password, recaptchaToken);

      if (res.requireOtp) {
        setOtpEmail(data.email);
        setOtpOpen(true);
        return;
      }

      setUser(res.user);
      setMessage(res.message);
      navigate("/");
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Đăng nhập thất bại");
      recaptchaRef.current?.reset();
      setRecaptchaToken("");
    }
  };

  const handleOtpSuccess = async () => {
    await restoreSession();
    navigate("/");
  };

  const cardBg = useColorModeValue("white", "gray.700");
  const cardBorder = useColorModeValue("gray.200", "gray.600");

  return (
    <Box
      maxW="md"
      mx="auto"
      mt={20}
      p={8}
      borderWidth="1px"
      borderRadius="lg"
      bg={cardBg}
      borderColor={cardBorder}
      boxShadow="sm"
    >
      <chakra.form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={5}>
          <Heading size="lg" textAlign="center">
            Đăng nhập
          </Heading>

          {/* Email */}
          <FormControl isInvalid={!!errors.email}>
            <FormLabel htmlFor="email">Email</FormLabel>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              {...formRegister("email")}
            />
            <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
          </FormControl>

          {/* Password */}
          <FormControl isInvalid={!!errors.password}>
            <FormLabel htmlFor="password">Mật khẩu</FormLabel>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              {...formRegister("password")}
            />
            <FormErrorMessage>{errors.password?.message}</FormErrorMessage>
          </FormControl>

          {/* 🔥 reCAPTCHA */}
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey="6LfuXQ0sAAAAAMEZ3qZ8rgLw1-b1iII9boCca1K4"
            onChange={(token) => setRecaptchaToken(token || "")}
            onExpired={() => setRecaptchaToken("")}
            onErrored={() => setRecaptchaToken("")}
          />

          <Button
            type="submit"
            colorScheme="teal"
            isLoading={isSubmitting}
            isDisabled={!recaptchaToken}
          >
            Đăng nhập
          </Button>

          {message && (
            <Text textAlign="center" color="red.400">
              {message}
            </Text>
          )}

          <Text textAlign="center">
            Chưa có tài khoản?{" "}
            <ChakraLink
              as={RouterLink}
              to={ROUTES.REGISTER}
              color="teal.500"
              fontWeight="semibold"
            >
              Đăng ký
            </ChakraLink>
          </Text>
        </Stack>
      </chakra.form>

      <OtpLoginModal
        isOpen={otpOpen}
        onClose={() => setOtpOpen(false)}
        onSuccess={handleOtpSuccess}
        email={otpEmail}
      />
    </Box>
  );
}
