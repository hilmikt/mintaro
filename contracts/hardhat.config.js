require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const {
  PRIVATE_KEY = "",
  AMOY_RPC = "https://rpc-amoy.polygon.technology",
  CALIBRATION_RPC = "https://api.calibration.node.glif.io/rpc/v1",
  CALIBRATION_CHAIN_ID = "314159",
} = process.env;

module.exports = {
  solidity: "0.8.24",
  networks: {
    hardhat: {},
    amoy: {
      url: AMOY_RPC,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
    },
    filecoinCalibration: {
      url: CALIBRATION_RPC,
      chainId: Number(CALIBRATION_CHAIN_ID) || 314159,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
      gasPrice: 1000000000
    }
  }
};
