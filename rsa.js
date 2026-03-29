let rsaKeyPair = null;
let rsaSignKeyPair = null;

// ===== Key Generation =====
async function generateRSAKeys() {
    const status = document.getElementById('key-status');
    status.textContent = '🔄 Generating keys... Please wait.';
    status.style.color = '#f59e0b';
    
    try {
        // Generate RSA Key Pair for Encryption
        rsaKeyPair = await window.crypto.subtle.generateKey(
            { 
                name: 'RSA-OAEP', 
                modulusLength: 2048, 
                publicExponent: new Uint8Array([1, 0, 1]), 
                hash: 'SHA-256' 
            },
            true, 
            ['encrypt', 'decrypt']
        );

        // Generate RSA Key Pair for Signing
        rsaSignKeyPair = await window.crypto.subtle.generateKey(
            { 
                name: 'RSA-PSS', 
                modulusLength: 2048, 
                publicExponent: new Uint8Array([1, 0, 1]), 
                hash: 'SHA-256' 
            },
            true, 
            ['sign', 'verify']
        );

        // Export Keys
        const pubKeyBuffer = await window.crypto.subtle.exportKey('spki', rsaKeyPair.publicKey);
        const privKeyBuffer = await window.crypto.subtle.exportKey('pkcs8', rsaKeyPair.privateKey);
        const signPubKeyBuffer = await window.crypto.subtle.exportKey('spki', rsaSignKeyPair.publicKey);
        const signPrivKeyBuffer = await window.crypto.subtle.exportKey('pkcs8', rsaSignKeyPair.privateKey);

        // Convert to Base64
        const pubKeyBase64 = arrayBufferToBase64(pubKeyBuffer);
        const privKeyBase64 = arrayBufferToBase64(privKeyBuffer);
        const signPubBase64 = arrayBufferToBase64(signPubKeyBuffer);
        const signPrivBase64 = arrayBufferToBase64(signPrivKeyBuffer);

        // Display Keys
        document.getElementById('rsa-pub').value = pubKeyBase64;
        document.getElementById('rsa-priv').value = privKeyBase64;
        
        // Auto-fill convenience fields
        document.getElementById('enc-recv-priv').value = privKeyBase64;
        document.getElementById('sign-send-priv').value = signPrivBase64;
        document.getElementById('sign-recv-pub').value = signPubBase64;
        
        status.textContent = '✅ Keys generated successfully!';
        status.style.color = '#10b981';
        
    } catch (e) {
        console.error('Key Generation Error:', e);
        status.textContent = '❌ Error: ' + e.message;
        status.style.color = '#ef4444';
        alert('Key generation failed. Please try again.');
    }
}

function clearRSAKeys() {
    rsaKeyPair = null;
    rsaSignKeyPair = null;
    document.getElementById('rsa-pub').value = '';
    document.getElementById('rsa-priv').value = '';
    document.getElementById('enc-recv-priv').value = '';
    document.getElementById('sign-send-priv').value = '';
    document.getElementById('sign-recv-pub').value = '';
    document.getElementById('key-status').textContent = '';
    alert('Keys cleared! Generate new keys to continue.');
}

// ===== Encryption/Decryption =====
async function rsaEncrypt() {
    const pubKeyBase64 = document.getElementById('enc-send-pub').value.trim() || document.getElementById('rsa-pub').value.trim();
    const msg = document.getElementById('enc-send-msg').value.trim();
    
    if (!pubKeyBase64 || !msg) {
        alert('Please fill in both Public Key and Message fields');
        return;
    }

    try {
        const pubKeyBuffer = base64ToArrayBuffer(pubKeyBase64);
        const pubKey = await window.crypto.subtle.importKey(
            'spki', pubKeyBuffer,
            { name: 'RSA-OAEP', hash: 'SHA-256' },
            true, ['encrypt']
        );

        const encrypted = await window.crypto.subtle.encrypt(
            { name: 'RSA-OAEP' }, pubKey,
            new TextEncoder().encode(msg)
        );

        document.getElementById('enc-send-out').value = arrayBufferToBase64(encrypted);
        alert('✅ Message encrypted successfully!');
        
    } catch (e) {
        console.error('Encryption Error:', e);
        alert('❌ Encryption failed: ' + e.message);
    }
}

async function rsaDecrypt() {
    const privKeyBase64 = document.getElementById('enc-recv-priv').value.trim() || document.getElementById('rsa-priv').value.trim();
    const encryptedBase64 = document.getElementById('enc-recv-msg').value.trim();
    
    if (!privKeyBase64 || !encryptedBase64) {
        alert('Please fill in both Private Key and Encrypted Message fields');
        return;
    }

    try {
        const privKeyBuffer = base64ToArrayBuffer(privKeyBase64);
        const privKey = await window.crypto.subtle.importKey(
            'pkcs8', privKeyBuffer,
            { name: 'RSA-OAEP', hash: 'SHA-256' },
            true, ['decrypt']
        );

        const decrypted = await window.crypto.subtle.decrypt(
            { name: 'RSA-OAEP' }, privKey,
            base64ToArrayBuffer(encryptedBase64)
        );

        document.getElementById('enc-recv-out').value = new TextDecoder().decode(decrypted);
        alert('✅ Message decrypted successfully!');
        
    } catch (e) {
        console.error('Decryption Error:', e);
        alert('❌ Decryption failed: ' + e.message);
    }
}

// ===== Signing/Verification =====
async function rsaSign() {
    const privKeyBase64 = document.getElementById('sign-send-priv').value.trim() || document.getElementById('rsa-priv').value.trim();
    const msg = document.getElementById('sign-send-msg').value.trim();
    
    if (!privKeyBase64 || !msg) {
        alert('Please fill in both Private Key and Message fields');
        return;
    }

    try {
        const privKeyBuffer = base64ToArrayBuffer(privKeyBase64);
        const privKey = await window.crypto.subtle.importKey(
            'pkcs8', privKeyBuffer,
            { name: 'RSA-PSS', hash: 'SHA-256' },
            true, ['sign']
        );

        const signature = await window.crypto.subtle.sign(
            { name: 'RSA-PSS', saltLength: 32 },
            privKey,
            new TextEncoder().encode(msg)
        );

        document.getElementById('sign-send-out').value = arrayBufferToBase64(signature);
        alert('✅ Message signed successfully!');
        
    } catch (e) {
        console.error('Signing Error:', e);
        alert('❌ Signing failed: ' + e.message);
    }
}

async function rsaVerify() {
    const pubKeyBase64 = document.getElementById('sign-recv-pub').value.trim() || document.getElementById('rsa-pub').value.trim();
    const msg = document.getElementById('sign-recv-msg').value.trim();
    const signatureBase64 = document.getElementById('sign-recv-sig').value.trim();
    
    if (!pubKeyBase64 || !msg || !signatureBase64) {
        alert('Please fill in all three fields: Public Key, Message, and Signature');
        return;
    }

    try {
        const pubKeyBuffer = base64ToArrayBuffer(pubKeyBase64);
        const pubKey = await window.crypto.subtle.importKey(
            'spki', pubKeyBuffer,
            { name: 'RSA-PSS', hash: 'SHA-256' },
            true, ['verify']
        );

        const isValid = await window.crypto.subtle.verify(
            { name: 'RSA-PSS', saltLength: 32 },
            pubKey,
            base64ToArrayBuffer(signatureBase64),
            new TextEncoder().encode(msg)
        );

        const output = document.getElementById('sign-recv-out');
        if (isValid) {
            output.value = '✅ VERIFICATION SUCCESSFUL!\n\nThe signature is VALID. This message was signed by the holder of the corresponding private key and has NOT been tampered with.';
            output.style.backgroundColor = '#dcfce7';
            output.style.color = '#166534';
            alert('✅ Signature is VALID!');
        } else {
            output.value = '❌ VERIFICATION FAILED!\n\nThe signature is INVALID. Either the message was tampered with, the wrong public key was used, or the signature was corrupted.';
            output.style.backgroundColor = '#fee2e2';
            output.style.color = '#991b1b';
            alert('❌ Signature is INVALID!');
        }
        
    } catch (e) {
        console.error('Verification Error:', e);
        alert('❌ Verification failed: ' + e.message);
    }
}

function clearSigning() {
    document.getElementById('sign-recv-pub').value = '';
    document.getElementById('sign-recv-msg').value = '';
    document.getElementById('sign-recv-sig').value = '';
    document.getElementById('sign-recv-out').value = '';
    document.getElementById('sign-recv-out').style.backgroundColor = '';
    document.getElementById('sign-recv-out').style.color = '';
}

// ===== Helper Functions =====
function arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
}

function base64ToArrayBuffer(base64) {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
}

console.log('🔑 RSA Module Loaded');