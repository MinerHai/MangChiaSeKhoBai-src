import { ethers } from "ethers";
import { getContract } from "../utils/etherProvider";

interface RegisterParams {
  warehouseId: number;
  pricePerDayWei: string;
  depositWei: string;
}
// create
export const registerWarehouseOnChain = async (
  provider: ethers.providers.Web3Provider,
  { warehouseId, pricePerDayWei, depositWei }: RegisterParams
) => {
  const contract = getContract(provider);
  const tx = await contract.registerWarehouse(
    warehouseId,
    ethers.BigNumber.from(pricePerDayWei || "0"),
    ethers.BigNumber.from(depositWei || "0")
  );
  const receipt = await tx.wait();
  return receipt;
};

//update

export const updateWarehouseOnChain = async (
  provider: ethers.providers.Web3Provider,
  warehouseId: string | number,
  pricePerDayWei: string,
  depositWei: string
): Promise<string> => {
  const signer = provider.getSigner();
  const userAddress = await signer.getAddress();
  const contract = getContract(provider);

  console.log("🧩 updateWarehouseOnChain params:", {
    warehouseId,
    pricePerDayWei,
    depositWei,
    userAddress,
  });

  // 🔹 Validate inputs
  const price = ethers.BigNumber.from(pricePerDayWei || "0");
  const deposit = ethers.BigNumber.from(depositWei || "0");

  try {
    // 🔍 STEP 1: đọc thông tin warehouse trên chain trước khi update
    const warehouse = await contract.getWarehouse(Number(warehouseId));
    console.log("🔍 On-chain warehouse info:");
    console.log({
      owner: warehouse[0],
      pricePerDay: warehouse[1].toString(),
      deposit: warehouse[2].toString(),
      exists: warehouse[3],
    });

    // Kiểm tra xem warehouse có tồn tại chưa
    if (!warehouse[3]) {
      console.warn("⚠️ Warehouse chưa được đăng ký on-chain.");
    }

    // Kiểm tra xem người gọi có phải là owner không
    if (warehouse[0].toLowerCase() !== userAddress.toLowerCase()) {
      console.error("🚫 Bạn KHÔNG phải owner của warehouse này!");
      throw new Error(
        `Not owner — on-chain owner = ${warehouse[0]}, current wallet = ${userAddress}`
      );
    }

    // 🔹 STEP 2: Gửi transaction updatePricing
    console.log("🚀 Sending transaction updatePricing...");
    const tx = await contract.updatePricing(
      Number(warehouseId),
      price,
      deposit,
      { gasLimit: 500000 }
    );

    console.log("⏳ Waiting for transaction confirmation...");
    const receipt = await tx.wait();

    console.log("✅ Transaction mined!");
    console.table({
      txHash: receipt.transactionHash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString(),
    });

    return receipt.transactionHash;
  } catch (err: any) {
    console.error("❌ updateWarehouseOnChain failed:", err);

    // Ghi log chi tiết để debug revert reason
    if (err.reason) console.error("Revert reason:", err.reason);
    if (err.error?.message)
      console.error("Ethers error message:", err.error.message);
    if (err.data?.message)
      console.error("Contract revert data message:", err.data.message);

    throw new Error(
      err.reason ||
        err.data?.message ||
        err.error?.message ||
        "Blockchain transaction failed when updating warehouse"
    );
  }
};

/**
 * 🔹 Gọi smart contract để thuê kho
 * (Frontend thực hiện giao dịch blockchain)
 */
export const rentWarehouseOnChain = async (
  provider: ethers.providers.Web3Provider,
  warehouseId: number,
  durationDays: number,
  pricePerDayWei: string,
  depositWei: string
): Promise<{
  txHash: string;
  blockNumber: number;
  totalPriceWei: string;
}> => {
  const contract = getContract(provider);

  const totalPriceWei = (
    BigInt(pricePerDayWei) * BigInt(durationDays)
  ).toString();

  // ✅ chỉ truyền 2 tham số như smart contract định nghĩa
  const tx = await contract.rent(warehouseId, durationDays, {
    value: ethers.BigNumber.from(totalPriceWei).add(
      ethers.BigNumber.from(depositWei)
    ),
  });

  const receipt = await tx.wait();

  return {
    txHash: receipt.transactionHash,
    blockNumber: receipt.blockNumber,
    totalPriceWei,
  };
};
export const endLeaseOnChain = async (
  provider: ethers.providers.Web3Provider,
  warehouseId: number
): Promise<string> => {
  const contract = getContract(provider);
  const tx = await contract.endLease(warehouseId);
  const receipt = await tx.wait();
  return receipt.transactionHash;
};
