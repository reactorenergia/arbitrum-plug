import 'dotenv/config';
import { ethers } from 'ethers';

async function main() {
  const rpcUrl = 'https://arb1.arbitrum.io/rpc';
  const provider = new ethers.JsonRpcProvider(rpcUrl);

  const [blockNumber, fee] = await Promise.all([
    provider.getBlockNumber(),
    provider.getFeeData(),
  ]);

  console.log(`Conectado a Arbitrum One ✅`);
  console.log(`Último bloque: ${blockNumber}`);

  if (fee.gasPrice) {
    console.log(`gasPrice: ${ethers.formatUnits(fee.gasPrice, 'gwei')} gwei`);
  }
  if (fee.maxFeePerGas && fee.maxPriorityFeePerGas) {
    console.log(`maxFeePerGas:      ${ethers.formatUnits(fee.maxFeePerGas, 'gwei')} gwei`);
    console.log(`priorityFee (tip): ${ethers.formatUnits(fee.maxPriorityFeePerGas, 'gwei')} gwei`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
