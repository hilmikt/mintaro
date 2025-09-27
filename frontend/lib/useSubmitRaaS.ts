import { toUtf8Bytes } from "ethers";
import { useWriteContract, useChainId } from "wagmi";

const CALIBRATION_CHAIN_ID = 314159;
const DEAL_STATUS_ABI = [
  "function submitRaaS(bytes _cid, uint256 _replication_target, uint256 _repair_threshold, uint256 _renew_threshold) public returns (uint256)"
];
const DEAL_STATUS_ADDR = "0x4015c3E5453d38Df71539C0F7440603C69784d7a";

export function useSubmitRaaS() {
  const { writeContractAsync } = useWriteContract();
  const chainId = useChainId();

  async function submit(cid: string) {
    if (chainId !== CALIBRATION_CHAIN_ID) {
      throw new Error("Switch wallet to Filecoin Calibration");
    }
    const bytes = toUtf8Bytes(cid);
    return writeContractAsync({
      address: DEAL_STATUS_ADDR as `0x${string}`,
      abi: DEAL_STATUS_ABI,
      functionName: "submitRaaS",
      args: [bytes, 2, 4, 40], // sample params
    });
  }

  return { submit };
}
