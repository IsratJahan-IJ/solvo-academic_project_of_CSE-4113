const crypto = require("crypto");

/**
 * Encryption utility for securing sensitive data
 */
class Encryption {
  constructor() {
    this.algorithm = "aes-256-cbc";
    this.key = crypto.randomBytes(32);
    this.iv = crypto.randomBytes(16);
  }

  /**
   * Encrypt text
   * @param {string} text - Text to encrypt
   * @returns {string} - Encrypted text
   */
  encrypt(text) {
    let cipher = crypto.createCipheriv(
      this.algorithm,
      Buffer.from(this.key),
      this.iv
    );
    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return {
      iv: this.iv.toString("hex"),
      encryptedData: encrypted.toString("hex"),
    };
  }

  /**
   * Decrypt text
   * @param {string} text - Text to decrypt
   * @returns {string} - Decrypted text
   */
  decrypt(text) {
    let iv = Buffer.from(text.iv, "hex");
    let encryptedText = Buffer.from(text.encryptedData, "hex");
    let decipher = crypto.createDecipheriv(
      this.algorithm,
      Buffer.from(this.key),
      iv
    );
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString();
  }
}

module.exports = Encryption;
