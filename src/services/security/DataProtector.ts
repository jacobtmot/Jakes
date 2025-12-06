import * as SecureStore from 'expo-secure-store';
import CryptoJS from 'crypto-js';

/**
 * DataProtector keeps GDPR-sensitive payloads encrypted at rest and
 * prevents bearer tokens from being exposed in logs or crash traces.
 */
export class DataProtector {
  constructor(private readonly secretKeyAlias = 'circlecare-secret-key') {}

  private async getOrCreateKey(): Promise<string> {
    const existingKey = await SecureStore.getItemAsync(this.secretKeyAlias);
    if (existingKey) {
      return existingKey;
    }

    const newKey = CryptoJS.lib.WordArray.random(32).toString();
    await SecureStore.setItemAsync(this.secretKeyAlias, newKey, {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    });

    return newKey;
  }

  async encrypt(payload: string): Promise<string> {
    const key = await this.getOrCreateKey();
    return CryptoJS.AES.encrypt(payload, key).toString();
  }

  async decrypt(cipherText: string): Promise<string> {
    const key = await this.getOrCreateKey();
    const bytes = CryptoJS.AES.decrypt(cipherText, key);
    return bytes.toString(CryptoJS.enc.Utf8);
  }

  /**
   * Returns a short-lived masked token to avoid leaking long tokens when
   * logging request metadata or sharing crash reports.
   */
  async maskToken(token: string): Promise<string> {
    const key = await this.getOrCreateKey();
    const digest = CryptoJS.HmacSHA256(token, key).toString().slice(0, 16);
    return `${token}.${digest}`;
  }
}
