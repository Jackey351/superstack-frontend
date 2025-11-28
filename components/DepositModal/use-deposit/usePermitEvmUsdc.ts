import {
  bytesToHex,
  createPublicClient,
  http,
  maxUint256,
  PublicClient,
} from 'viem';
import { ChainType } from '../store';
import { getEvmChain, getEvmChainId, getEvmUsdcContractAddress } from './utils';
import USDCAbi from '../USDCAbi.json';
import { buildPermitSignMessage } from './buildPermitSignMessage';
import { useActiveWallet } from 'superstack-wallet-sdk';
import bs58 from 'bs58';
import { ethers } from 'ethers';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

export const usePermitEvmUsdc = () => {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const evmAddress = wallet?.ethereumAddress;

  const hasUsedPermit = async (owner: string, selectedChain: ChainType) => {
    const publicClient = createPublicClient({
      chain: getEvmChain(selectedChain),
      transport: http(),
    });
    const contract = getEvmUsdcContractAddress(selectedChain) as `0x${string}`;
    const res = await publicClient.readContract({
      address: contract,
      abi: USDCAbi,
      functionName: 'nonces',
      args: [owner as `0x${string}`],
    });
    return Number(res) > 0;
  };

  const permitEvmUsdc = async (
    owner: string,
    spender: string,
    selectedChain: ChainType,
  ) => {
    if (!evmAddress) {
      return;
    }
    const publicClient = createPublicClient({
      chain: getEvmChain(selectedChain),
      transport: http(),
    });
    const balance = await publicClient.getBalance({
      address: spender as `0x${string}`,
    });
    if (Number(balance) === 0) {
      toast.error(t('insufficient_gas'));
      return false;
    }
    const contract = getEvmUsdcContractAddress(selectedChain) as `0x${string}`;
    const chainId = getEvmChainId(selectedChain);
    const value = maxUint256;
    const deadline = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30;
    const {
      // message,
      domain,
      types,
      value: values,
      hash,
    } = await buildPermitSignMessage(
      {
        owner,
        spender,
        contractAddress: contract,
        chainId,
        value,
        deadline,
      },
      publicClient as PublicClient,
    );
    const signatureResult = '';
    // const signatureResult = await wallet?.signMessage({
    //   rawMessage: message,
    //   network: Network.Ethereum,
    //   address: owner,
    // });
    // Decode signature
    const signatureBytes = bs58.decode(signatureResult);
    const signatureHex = bytesToHex(signatureBytes);

    const recovered = ethers.verifyTypedData(
      domain,
      types,
      values,
      signatureHex,
    );
    console.log('recovered: ', recovered, hash);

    const recId = signatureBytes[64] & 0xff;
    const signature = {
      r: `0x${Buffer.from(signatureBytes.slice(0, 32)).toString('hex')}`,
      s: `0x${Buffer.from(signatureBytes.slice(32, 64)).toString('hex')}`,
      v: BigInt(recId + 27),
    };
    console.log('signature: ', signature);
    // const evmClient = createWalletClient({
    //   account: wallet.viemSignerAdapter(),
    //   transport: http(),
    //   chain: getEvmChain(selectedChain),
    // });
    // try {
    //   const txHash = await evmClient.writeContract({
    //     address: contract,
    //     abi: USDCAbi,
    //     functionName: 'permit',
    //     args: [
    //       owner,
    //       spender,
    //       value,
    //       deadline,
    //       signature.v,
    //       signature.r,
    //       signature.s,
    //     ],
    //   });

    //   const receipt = await publicClient.waitForTransactionReceipt({
    //     hash: txHash,
    //   });
    //   console.log('txHash: ', txHash);
    //   console.log('receipt: ', receipt);
    return true;
    // } catch (error) {
    //   console.error(error);
    //   if (error instanceof Error && error.message.includes('insufficient')) {
    //     toast.error(t('insufficient_gas'));
    //   }
    //   return false;
    // }
  };

  return {
    hasUsedPermit,
    permitEvmUsdc,
  };
};
