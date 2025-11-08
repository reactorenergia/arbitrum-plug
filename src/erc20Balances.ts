import 'dotenv/config';
import { ethers } from 'ethers';

type Address = `0x${string}`;

const ERC20_ABI = [
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function balanceOf(address) view returns (uint256)',
];

const TOKENS: { label: string; address: Address }[] = [
  { label: 'USDC', address: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831' },
  { label: 'USDT', address: '0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9' },
  { label: 'WETH', address: '0x82af49447d8a07e3bd95bd0d56f35241523fbab1' },
  { label: 'ARB',  address: '0x912ce59144191c1204e64559fe8253a0e49e6548' },
  { label: 'DAI',  address: '0xda10009cbd5d07dd0cecc66161fc93d7c9000da1' },
];

async function main() {
  const from = (process.env.FROM_ADDRESS || '').trim() as Address;
  if (!from) {
    console.error('Falta FROM_ADDRESS en .env');
    process.exit(1);
  }

  const provider = new ethers.JsonRpcProvider('https://arb1.arbitrum.io/rpc');
  console.log(`Leyendo balances ERC-20 en Arbitrum para: ${from}\n`);

  const rows = await Promise.all(
    TOKENS.map(async (t) => {
      const erc20 = new ethers.Contract(t.address, ERC20_ABI, provider);
      const [symbol, decimals, balance] = await Promise.all([
        erc20.symbol() as Promise<string>,
        erc20.decimals() as Promise<number>,
        erc20.balanceOf(from) as Promise<bigint>,
      ]);
      const formatted = ethers.formatUnits(balance, decimals);
      return { ...t, symbol, decimals, balance, formatted };
    })
  );

  rows
    .sort((a, b) => (b.balance > a.balance ? 1 : b.balance < a.balance ? -1 : 0))
    .forEach((r) => {
      console.log(
        `${r.label.padEnd(5)} | ${r.symbol.padEnd(6)} | ${r.formatted.padStart(20)} | ${r.address}`
      );
    });

  console.log('\nTip: edita TOKENS para tus contratos favoritos.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
