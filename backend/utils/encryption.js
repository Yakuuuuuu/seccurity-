const crypto = require('crypto');

// Encryption configuration
const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 16; // 128 bits
const SALT_LENGTH = 64;
const TAG_LENGTH = 16;

// Get encryption key from environment or generate one
const getEncryptionKey = () => {
    if (process.env.ENCRYPTION_KEY) {
        return Buffer.from(process.env.ENCRYPTION_KEY, 'hex');
    }
    
    // Generate a key (in production, store this securely)
    const key = crypto.randomBytes(KEY_LENGTH);
    console.warn('WARNING: Using generated encryption key. Set ENCRYPTION_KEY in environment for production!');
    return key;
};

const encryptionKey = getEncryptionKey();

// Encrypt sensitive data
exports.encrypt = (text) => {
    try {
        if (!text) return null;
        
        const iv = crypto.randomBytes(IV_LENGTH);
        const cipher = crypto.createCipheriv(ALGORITHM, encryptionKey, iv);
        
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        
        const tag = cipher.getAuthTag();
        
        // Return iv:tag:encrypted
        return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted}`;
    } catch (error) {
        console.error('Encryption error:', error);
        throw new Error('Failed to encrypt data');
    }
};

// Decrypt sensitive data
exports.decrypt = (encryptedData) => {
    try {
        if (!encryptedData) return null;
        
        const parts = encryptedData.split(':');
        if (parts.length !== 3) {
            throw new Error('Invalid encrypted data format');
        }
        
        const [ivHex, tagHex, encrypted] = parts;
        const iv = Buffer.from(ivHex, 'hex');
        const tag = Buffer.from(tagHex, 'hex');
        
        const decipher = crypto.createDecipheriv(ALGORITHM, encryptionKey, iv);
        decipher.setAuthTag(tag);
        
        let decrypted = decipher.update(encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        
        return decrypted;
    } catch (error) {
        console.error('Decryption error:', error);
        throw new Error('Failed to decrypt data');
    }
};

// Hash sensitive data (one-way)
exports.hash = (data, salt = null) => {
    if (!data) return null;
    
    const hashSalt = salt || crypto.randomBytes(SALT_LENGTH).toString('hex');
    const hash = crypto
        .createHash('sha256')
        .update(data + hashSalt)
        .digest('hex');
    
    return {
        hash,
        salt: hashSalt,
    };
};

// Verify hashed data
exports.verifyHash = (data, hash, salt) => {
    if (!data || !hash || !salt) return false;
    
    const computedHash = crypto
        .createHash('sha256')
        .update(data + salt)
        .digest('hex');
    
    return computedHash === hash;
};

// Encrypt object (for storing sensitive user data)
exports.encryptObject = (obj) => {
    try {
        const stringified = JSON.stringify(obj);
        return exports.encrypt(stringified);
    } catch (error) {
        console.error('Object encryption error:', error);
        throw new Error('Failed to encrypt object');
    }
};

// Decrypt object
exports.decryptObject = (encryptedData) => {
    try {
        const decrypted = exports.decrypt(encryptedData);
        return JSON.parse(decrypted);
    } catch (error) {
        console.error('Object decryption error:', error);
        throw new Error('Failed to decrypt object');
    }
};

