import lighthouse from "@lighthouse-web3/sdk";

const GATEWAY =
  process.env.NEXT_PUBLIC_IPFS_GATEWAY ||
  process.env.LIGHTHOUSE_GATEWAY ||
  "https://gateway.lighthouse.storage/ipfs/";

export function ipfsUrl(cid: string) {
  return `${GATEWAY}${cid}`;
}

export async function getDealStatus(cid: string) {
  const res = await lighthouse.dealStatus(cid);
  // returns { data: [...] }
  return res.data;
}
