declare module "web3.storage" {
  export class Web3Storage {
    constructor(options: { token: string });
    put(
      files: File[],
      options?: { wrapWithDirectory?: boolean; name?: string }
    ): Promise<string>;
  }

  export const File: typeof globalThis.File;
}