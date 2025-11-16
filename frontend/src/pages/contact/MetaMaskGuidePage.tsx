import { CopyIcon, ExternalLinkIcon } from "@chakra-ui/icons";
import {
  Box,
  Button,
  Container,
  Divider,
  Heading,
  HStack,
  IconButton,
  Link,
  Text,
  useClipboard,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import { useEffect } from "react";

export default function MetaMaskGuidePage() {
  const bg = useColorModeValue("gray.50", "gray.800");
  const cardBg = useColorModeValue("white", "gray.700");
  const textColor = useColorModeValue("gray.700", "gray.200");
  const { hasCopied, onCopy } = useClipboard(
    "https://faucet.volta.energyweb.org/"
  );

  // 🦊 Thêm mạng Volta vào MetaMask
  const addVoltaNetwork = async () => {
    try {
      const { ethereum } = window as any;
      if (!ethereum) {
        alert("⚠️ Vui lòng cài đặt MetaMask trước!");
        return;
      }

      // Trước tiên thử switch network nếu đã tồn tại
      try {
        await ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: "0x12047" }], // 73799
        });
        alert("✅ Đã chuyển sang mạng Volta thành công!");
        return;
      } catch (switchError: any) {
        // Nếu chưa có mạng → thêm mới
        if (switchError.code === 4902) {
          await ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: "0x12047",
                chainName: "Volta Testnet",
                nativeCurrency: {
                  name: "Volta Token",
                  symbol: "VOLTA",
                  decimals: 18,
                },
                rpcUrls: ["https://volta-rpc.energyweb.org/"],
                blockExplorerUrls: ["https://volta-explorer.energyweb.org/"],
              },
            ],
          });
          alert("✅ Mạng Volta đã được thêm vào MetaMask!");
          return;
        } else {
          console.error("Switch error:", switchError);
          alert(
            "❌ Không thể chuyển sang mạng Volta. Kiểm tra MetaMask của bạn."
          );
        }
      }
    } catch (err: any) {
      console.error("Add Volta error:", err);
      alert("❌ Không thể thêm mạng Volta. Kiểm tra MetaMask của bạn.");
    }
  };

  // 🦊 Kiểm tra có sẵn MetaMask
  useEffect(() => {
    const { ethereum } = window as any;
    if (!ethereum) {
      console.log("⚠️ MetaMask chưa được cài đặt");
    }
  }, []);

  return (
    <Box py={16} bg={bg} minH="100vh">
      <Container maxW="5xl">
        <VStack spacing={8} align="stretch">
          <Heading size="xl" textAlign="center" color={textColor}>
            🦊 Hướng dẫn cài đặt ví MetaMask & Thêm mạng Volta
          </Heading>

          {/* 1️⃣ Cài đặt MetaMask */}
          <Box bg={cardBg} p={6} rounded="xl" shadow="md">
            <Heading size="md" mb={3} color={textColor}>
              1️⃣ Cài đặt ví MetaMask
            </Heading>
            <Text color={textColor} mb={3}>
              MetaMask là ví điện tử giúp bạn kết nối với các ứng dụng
              blockchain như nền tảng chia sẻ kho bãi của chúng tôi.
            </Text>
            <Text color={textColor}>
              👉 Truy cập vào trang chính thức của MetaMask:
            </Text>
            <HStack mt={3}>
              <Button
                as={Link}
                href="https://metamask.io/download/"
                isExternal
                colorScheme="orange"
                rightIcon={<ExternalLinkIcon />}
              >
                Cài đặt MetaMask
              </Button>
            </HStack>
          </Box>

          <Divider />

          {/* 2️⃣ Thêm mạng Volta */}
          <Box bg={cardBg} p={6} rounded="xl" shadow="md">
            <Heading size="md" mb={3} color={textColor}>
              2️⃣ Thêm mạng Volta Testnet vào MetaMask
            </Heading>
            <Text color={textColor} mb={3}>
              Volta là mạng thử nghiệm của Energy Web, dùng để test hợp đồng
              thông minh mà không tốn phí thật.
            </Text>

            <Text mb={2} color="gray.400">
              Thông tin mạng Volta:
            </Text>
            <VStack
              align="start"
              fontSize="sm"
              spacing={1}
              fontFamily="monospace"
              bg={useColorModeValue("gray.100", "gray.600")}
              p={3}
              rounded="md"
            >
              <Text>Network Name: Volta Testnet</Text>
              <Text>RPC URL: https://volta-rpc.energyweb.org/</Text>
              <Text>Chain ID: 73799</Text>
              <Text>Symbol: VOLTA</Text>
              <Text>Explorer: https://volta-explorer.energyweb.org/</Text>
            </VStack>

            <Button
              mt={4}
              colorScheme="teal"
              onClick={addVoltaNetwork}
              leftIcon={<ExternalLinkIcon />}
            >
              Thêm mạng Volta tự động
            </Button>
          </Box>

          <Divider />

          {/* 3️⃣ Nhận token VOLTA */}
          <Box bg={cardBg} p={6} rounded="xl" shadow="md">
            <Heading size="md" mb={3} color={textColor}>
              3️⃣ Nhận token thử nghiệm (VOLTA)
            </Heading>
            <Text color={textColor} mb={3}>
              Bạn cần một ít token VOLTA để test giao dịch thuê kho. Có thể nhận
              miễn phí từ faucet chính thức:
            </Text>

            <HStack>
              <Button
                as={Link}
                href="https://voltafaucet.energyweb.org/"
                isExternal
                colorScheme="blue"
                rightIcon={<ExternalLinkIcon />}
              >
                Mở Faucet Volta
              </Button>
              <IconButton
                aria-label="Copy faucet link"
                icon={<CopyIcon />}
                onClick={onCopy}
              />
              <Text fontSize="sm" color={hasCopied ? "green.400" : "gray.500"}>
                {hasCopied ? "Đã sao chép!" : "Sao chép link faucet"}
              </Text>
            </HStack>

            <Text mt={4} color={textColor}>
              👉 Khi trang faucet mở ra, dán địa chỉ ví MetaMask của bạn và nhấn
              “Claim”.
            </Text>
          </Box>

          <Divider />

          {/* 4️⃣ Kết nối ví */}
          <Box bg={cardBg} p={6} rounded="xl" shadow="md">
            <Heading size="md" mb={3} color={textColor}>
              4️⃣ Kết nối ví MetaMask với nền tảng của chúng tôi
            </Heading>
            <Text color={textColor}>
              Sau khi đã thêm mạng Volta và có token VOLTA, hãy quay lại trang
              chính của nền tảng và nhấn nút <b>“Kết nối ví”</b> để bắt đầu.
            </Text>
          </Box>
        </VStack>
      </Container>
    </Box>
  );
}
