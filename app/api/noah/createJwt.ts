import crypto from 'crypto';
import type { AxiosResponse } from 'axios';
import axios from 'axios';
import jwt from 'jsonwebtoken';

const NOAH_API_KEY = process.env.NOAH_API_KEY;
const NOAH_BASE_URL =
  process.env.NOAH_BASE_URL || 'https://api.sandbox.noah.com';
console.log({ NOAH_BASE_URL });
const client = axios.create({ baseURL: NOAH_BASE_URL });

/**
 * Deterministic JSON stringification to ensure consistent serialization
 * This is critical for JWT signature validation - the same object must always produce the same JSON string
 */
function deterministicStringify(obj: Record<string, unknown>): string {
  const replacer = (_key: unknown, value: { [x: string]: unknown }) =>
    value && typeof value === 'object' && !Array.isArray(value)
      ? Object.keys(value)
          .sort()
          .reduce<Record<string, unknown>>((sorted, k) => {
            sorted[k] = value[k];
            return sorted;
          }, {})
      : value;
  return JSON.stringify(obj, replacer);
}

/**
 * Creates a JWT token for authenticating API requests.
 *
 * @param opts - Options for JWT creation.
 * @param opts.body - A buffer made from the body of the request. Important to use the exact same body buffer in the request.
 * @param opts.method - The HTTP method of the request, e.g., GET, POST, PUT, DELETE.
 * @param opts.path - The path of the request, e.g., /api/v1/customers.
 * @param opts.privateKey - The private key used to sign the JWT, in PEM format.
 * @param opts.queryParams - The query parameters of the request.
 * @returns A signed JWT token as a string.
 */
export async function createJwt(opts: {
  body: Buffer | undefined;
  method: string;
  path: string;
  privateKey: string;
  queryParams: object | undefined;
}): Promise<string> {
  const { body, method, path, privateKey, queryParams } = opts;
  let bodyHash;

  if (body) {
    bodyHash = crypto.createHash('sha256').update(body).digest('hex');
  }

  const payload = {
    bodyHash,
    method,
    path,
    queryParams,
  };

  // ES384 is recommended but the algorithm can also be ES256
  const token = jwt.sign(payload, privateKey, {
    algorithm: 'ES384',
    audience: 'https://api.noah.com',
    // use a short expiry time, less than 15m
    expiresIn: '5m',
  });
  return token;
}

/**
 * Makes a GET request to the specified API endpoint with a signed JWT in the Api-Signature header.
 *
 * @param opts - Options for the GET request.
 * @param opts.path - The path of the request, e.g., /api/v1/customers.
 * @param opts.privateKey - The private key used to sign the JWT, in PEM format.
 * @param opts.queryParams - The query parameters of the request.
 * @returns A promise that resolves to the Axios response.
 * @throws Will throw an error if the request fails.
 */
export async function get(opts: {
  path: string;
  privateKey: string;
  queryParams?: Record<string, string | number>;
}): Promise<AxiosResponse> {
  const { path, privateKey, queryParams } = opts;

  try {
    const signature = await createJwt({
      body: undefined,
      method: 'GET',
      path,
      privateKey,
      queryParams,
    });

    const response = await client.get(path, {
      headers: { 'Api-Signature': signature, 'X-Api-Key': NOAH_API_KEY },
      params: queryParams,
    });
    return response;
  } catch (err: unknown) {
    console.error(err);
    throw err;
  }
}

/**
 * Makes a POST request to the specified API endpoint with a signed JWT in the Api-Signature header.
 *
 * CRITICAL: This function ensures that the exact same body buffer is used for both:
 * 1. JWT signature generation (via createJwt)
 * 2. The actual HTTP request
 * This guarantees that the signature matches the request body exactly.
 *
 * @param opts - Options for the POST request.
 * @param opts.data - The data to be sent in the body of the request.
 * @param opts.path - The path of the request, e.g., /api/v1/customers.
 * @param opts.privateKey - The private key used to sign the JWT, in PEM format.
 * @returns A promise that resolves to the Axios response.
 * @throws Will throw an error if the request fails.
 */
export async function post(opts: {
  data: Record<string, unknown>;
  path: string;
  privateKey: string;
}): Promise<AxiosResponse> {
  const { data, path, privateKey } = opts;

  try {
    // Use deterministic JSON stringification to ensure consistent serialization
    const body = Buffer.from(deterministicStringify(data));

    // CRITICAL: Use the exact same body buffer for both signature generation and HTTP request
    const signature = await createJwt({
      body,
      method: 'POST',
      path,
      privateKey,
      queryParams: undefined,
    });

    const response = await client.post(path, body, {
      headers: {
        'Api-Signature': signature,
        'X-Api-Key': NOAH_API_KEY,
        'Content-Type': 'application/json',
      },
    });
    return response;
  } catch (err: unknown) {
    console.error(err);
    throw err;
  }
}

/**
 * Makes a PUT request to the specified API endpoint with a signed JWT in the Api-Signature header.
 *
 * CRITICAL: This function ensures that the exact same body buffer is used for both:
 * 1. JWT signature generation (via createJwt)
 * 2. The actual HTTP request
 * This guarantees that the signature matches the request body exactly.
 *
 * @param opts - Options for the PUT request.
 * @param opts.data - The data to be sent in the body of the request.
 * @param opts.path - The path of the request, e.g., /api/v1/customers.
 * @param opts.privateKey - The private key used to sign the JWT, in PEM format.
 * @returns A promise that resolves to the Axios response.
 * @throws Will throw an error if the request fails.
 */
export async function put(opts: {
  data: Record<string, unknown>;
  path: string;
  privateKey: string;
}): Promise<AxiosResponse> {
  const { data, path, privateKey } = opts;

  try {
    // Use deterministic JSON stringification to ensure consistent serialization
    const body = Buffer.from(deterministicStringify(data));

    // CRITICAL: Use the exact same body buffer for both signature generation and HTTP request
    const signature = await createJwt({
      body,
      method: 'PUT',
      path,
      privateKey,
      queryParams: undefined,
    });

    const response = await client.put(path, body, {
      headers: {
        'Api-Signature': signature,
        'X-Api-Key': NOAH_API_KEY,
        'Content-Type': 'application/json',
      },
    });
    return response;
  } catch (err: unknown) {
    console.error(err);
    throw err;
  }
}
