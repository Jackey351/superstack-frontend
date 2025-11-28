import { gcm } from '@noble/ciphers/aes';

const uint8ArrayToString = (uint8Array: Uint8Array): string => {
  const decoder = new TextDecoder();
  return decoder.decode(uint8Array);
};

const hexToUint8Array = (hexString: string): Uint8Array => {
  if (hexString.length % 2 !== 0) {
    throw new Error('Invalid hex string');
  }

  const arrayLength = hexString.length / 2;
  const uint8Array = new Uint8Array(arrayLength);

  for (let i = 0; i < arrayLength; i++) {
    uint8Array[i] = parseInt(hexString.substr(i * 2, 2), 16);
  }

  return uint8Array;
};

export const aesDecrypt = (str: string, keyHex: string): string => {
  const ciphertext = hexToUint8Array(str);
  const nonce = ciphertext.slice(0, 12);
  const rest = ciphertext.slice(12);
  const key = hexToUint8Array(keyHex);
  const aes = gcm(key, nonce);
  return uint8ArrayToString(aes.decrypt(rest));
};
