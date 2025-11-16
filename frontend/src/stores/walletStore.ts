import { create } from "zustand";
import { ethers } from "ethers";

interface WalletState {
  address: string | null;
  provider: ethers.providers.Web3Provider | null;
  signer: ethers.Signer | null;
  isUnlocked: boolean;
  isConnecting: boolean;
  error: string | null;

  connectWallet: () => Promise<void>;
  clearWallet: () => void;
  resetError: () => void;
  initAutoDetect: () => void;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  address: null,
  provider: null,
  signer: null,
  isUnlocked: false,
  isConnecting: false,
  error: null,

  //----------------------------------------------------------------------
  // 🔥 1. Hàm kết nối khi user BẤM vào nút (popup MetaMask ở đây)
  //----------------------------------------------------------------------
  connectWallet: async () => {
    if (!(window as any).ethereum) {
      set({ error: "Vui lòng cài MetaMask!" });
      return;
    }

    const { isConnecting } = get();
    if (isConnecting) return;

    set({ isConnecting: true, error: null });

    try {
      const provider = new ethers.providers.Web3Provider(
        (window as any).ethereum,
        "any"
      );

      // 🔥 DÒNG QUAN TRỌNG: GỌI POPUP METAMASK
      const accounts = await provider.send("eth_requestAccounts", []);

      if (!accounts || accounts.length === 0) {
        set({
          isConnecting: false,
          error: "Không lấy được tài khoản từ MetaMask.",
        });
        return;
      }

      const signer = provider.getSigner();
      const address = accounts[0];

      const message = `Xác nhận đăng nhập vào ứng dụng
Địa chỉ: ${address}
Thời gian: ${new Date().toLocaleString()}`;

      await signer.signMessage(message);

      set({
        address,
        provider,
        signer,
        isUnlocked: true,
        isConnecting: false,
        error: null,
      });

      console.log("Wallet connected:", address);
    } catch (error: any) {
      console.error("connectWallet error:", error);
      set({ isConnecting: false });

      if (error.code === 4001) {
        set({ error: "Bạn đã từ chối yêu cầu MetaMask." });
      } else {
        set({ error: "Lỗi không xác định khi kết nối MetaMask." });
      }
    }
  },

  //----------------------------------------------------------------------
  // 🔥 2. Auto detect khi user reload page (đã từng connect trước đó)
  //----------------------------------------------------------------------
  initAutoDetect: () => {
    if (!(window as any).ethereum) return;

    const provider = new ethers.providers.Web3Provider(
      (window as any).ethereum,
      "any"
    );

    provider.listAccounts().then((accounts) => {
      if (accounts.length > 0) {
        const signer = provider.getSigner();
        const address = accounts[0];

        set({
          address,
          provider,
          signer,
          isUnlocked: true,
        });

        console.log("Auto-connected:", address);
      }
    });
  },

  clearWallet: () =>
    set({
      address: null,
      provider: null,
      signer: null,
      isUnlocked: false,
      isConnecting: false,
      error: null,
    }),

  resetError: () => set({ error: null }),
}));
