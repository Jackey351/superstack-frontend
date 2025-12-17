import {
  Address,
  createPublicClient,
  encodeAbiParameters,
  http,
  maxUint256,
  PublicClient,
} from 'viem';
import { ChainType } from '../store';
import { getEvmChain, getEvmChainId, getEvmUsdcContractAddress } from './utils';
import USDCAbi from '../USDCAbi.json';
import { buildPermitSignMessage } from './buildPermitSignMessage';
import { useActiveWallet } from 'superstack-wallet-sdk';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { useWalletClient } from 'wagmi';

export const usePermitEvmUsdc = () => {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const evmAddress = wallet?.ethereumAddress;
  // const { writeContractAsync } = useWriteContract();
  const { data: walletClient } = useWalletClient();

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
    console.log({ evmAddress, walletClient });
    if (!evmAddress || !walletClient) {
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
      return;
    }
    const contract = getEvmUsdcContractAddress(selectedChain) as `0x${string}`;
    const chainId = getEvmChainId(selectedChain);
    const value = maxUint256;
    const deadline = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30;
    const {
      message,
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
    console.log({ domain, types, value: values, hash });
    // const signatureResult = '';
    // const signatureResult = await wallet?.signMessage({
    //   rawMessage: message,
    //   network: Network.Ethereum,
    //   address: owner,
    // });
    // Decode signature
    // const signatureBytes = bs58.decode(signatureResult);
    // const signatureHex = bytesToHex(signatureBytes);

    // const recovered = ethers.verifyTypedData(
    //   domain,
    //   types,
    //   values,
    //   signatureHex,
    // );
    // const sig = await wallet.viemSignerAdapter().signTypedData({
    //   domain,
    //   types,
    //   primaryType: 'Permit',
    //   message,
    // });

    // const signature = await signMessageV2({
    //   user_id: wallet.id ?? '',
    //   address:
    //     evmAddress && evmAddress.startsWith('0x')
    //       ? evmAddress.toLowerCase()
    //       : (evmAddress ?? ''),
    //   network: Network.Ethereum,
    //   tx: {
    //     EthereumEip712: {
    //       domain,
    //       types,
    //       primaryType: 'Permit',
    //       message,
    //     },
    //   },
    // });
    console.log(walletClient, walletClient?.signTypedData);
    const signature = await walletClient.signTypedData({
      domain,
      types,
      primaryType: 'Permit',
      message,
    });
    console.log('signature: ', signature);

    // console.log('recovered: ', recovered, hash);

    // const recId = signatureBytes[64] & 0xff;
    // const signature = {
    //   r: `0x${Buffer.from(signatureBytes.slice(0, 32)).toString('hex')}`,
    //   s: `0x${Buffer.from(signatureBytes.slice(32, 64)).toString('hex')}`,
    //   v: BigInt(recId + 27),
    // };

    const sig = signature.startsWith('0x') ? signature.slice(2) : signature;

    // hex → bytes
    const signatureBytes = Buffer.from(sig, 'hex');

    const signatureObj = {
      r: '0x' + signatureBytes.slice(0, 32).toString('hex'),
      s: '0x' + signatureBytes.slice(32, 64).toString('hex'),
      v: BigInt(signatureBytes[64] + 27),
    };

    const permitEnvelope = encodeAbiParameters(
      [
        // { type: 'address', name: 'owner' },
        // { type: 'address', name: 'spender' },
        // { type: 'uint256', name: 'value' },
        { type: 'uint256', name: 'deadline' },
        { type: 'uint8', name: 'v' },
        { type: 'bytes32', name: 'r' },
        { type: 'bytes32', name: 's' },
      ],
      [
        // owner as Address,
        // spender as Address,
        // value,
        BigInt(deadline),
        Number(signatureObj.v),
        signatureObj.r as Address,
        signatureObj.s as Address,
      ],
    );
    // const signatureBytes = bs58.decode(signature!);

    // const recId = signatureBytes[64];
    // const signatureObj = {
    //   r: `0x${Buffer.from(signatureBytes.slice(0, 32)).toString('hex')}`,
    //   s: `0x${Buffer.from(signatureBytes.slice(32, 64)).toString('hex')}`,
    //   // v: BigInt(recId + 27 + params.domain.chainId * 2),
    //   v: BigInt(recId + 27),
    // };
    // const evmClient = createWalletClient({
    //   account: wallet.viemSignerAdapter(),
    //   transport: http(),
    //   chain: getEvmChain(selectedChain),
    // });
    return permitEnvelope;
    // try {
    //   // const txHash = await writeContractAsync({
    //   //   address: contract,
    //   //   abi: USDCAbi,
    //   //   functionName: 'permit',
    //   //   args: [
    //   //     owner,
    //   //     spender,
    //   //     value,
    //   //     deadline,
    //   //     signatureObj.v,
    //   //     signatureObj.r,
    //   //     signatureObj.s,
    //   //   ],
    //   // });
    //   // console.log(22111);
    //   // const receipt = await publicClient.waitForTransactionReceipt({
    //   //   hash: txHash,
    //   // });
    //   // console.log('txHash: ', txHash);
    //   // console.log('receipt: ', receipt);
    // } catch (error) {
    //   console.error(error);
    //   if (error instanceof Error && error.message.includes('insufficient')) {
    //     toast.error(t('insufficient_gas'));
    //   }
    //   return;
    // }
  };

  return {
    hasUsedPermit,
    permitEvmUsdc,
  };
};
