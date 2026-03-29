// ===== Navigation Logic =====
const navButtons = document.querySelectorAll('.nav-btn');
const sections = document.querySelectorAll('.tool-section');
const pageTitle = document.getElementById('page-title');
const pageDesc = document.getElementById('page-desc');

const toolInfo = {
    caesar: { title: "Caesar Cipher", desc: "Classic substitution cipher (Educational)." },
    aes: { title: "AES Encryption", desc: "Symmetric encryption (Industry Standard)." },
    sha: { title: "SHA-256 Hash", desc: "One-way hashing for data integrity." },
    rsa: { title: "RSA Signing", desc: "Asymmetric cryptography for digital signatures." }
};

navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all
        navButtons.forEach(b => b.classList.remove('active'));
        sections.forEach(s => s.classList.remove('active'));
        
        // Add active to clicked
        btn.classList.add('active');
        const target = btn.dataset.target;
        document.getElementById(target).classList.add('active');
        
        // Update Header
        pageTitle.textContent = toolInfo[target].title;
        pageDesc.textContent = toolInfo[target].desc;
    });
});

// ===== 1. Caesar Cipher Logic =====
function handleCaesar(action) {
    const text = document.getElementById('caesar-input').value;
    const shift = parseInt(document.getElementById('caesar-shift').value);
    let result = '';

    if (!text) return alert("Please enter text");

    for (let i = 0; i < text.length; i++) {
        let char = text[i];
        if (char.match(/[a-z]/i)) {
            const code = text.charCodeAt(i);
            // Uppercase
            if (code >= 65 && code <= 90) {
                char = String.fromCharCode(((code - 65 + (action === 'encrypt' ? shift : -shift)) % 26 + 26) % 26 + 65);
            } 
            // Lowercase
            else if (code >= 97 && code <= 122) {
                char = String.fromCharCode(((code - 97 + (action === 'encrypt' ? shift : -shift)) % 26 + 26) % 26 + 97);
            }
        }
        result += char;
    }
    document.getElementById('caesar-output').value = result;
}

// ===== 2. AES Encryption Logic (Using CryptoJS) =====
function handleAES(action) {
    const text = document.getElementById('aes-input').value;
    const key = document.getElementById('aes-key').value;
    let result = '';

    if (!text || !key) return alert("Please enter both message and password");

    try {
        if (action === 'encrypt') {
            result = CryptoJS.AES.encrypt(text, key).toString();
        } else {
            const bytes = CryptoJS.AES.decrypt(text, key);
            result = bytes.toString(CryptoJS.enc.Utf8);
            if (!result) throw new Error("Decryption failed. Wrong password?");
        }
        document.getElementById('aes-output').value = result;
    } catch (e) {
        alert(e.message);
    }
}

// ===== 3. SHA-256 Hashing Logic (Using CryptoJS) =====
function handleSHA() {
    const text = document.getElementById('sha-input').value;
    if (!text) return alert("Please enter text");
    
    const hash = CryptoJS.SHA256(text).toString(CryptoJS.enc.Hex);
    document.getElementById('sha-output').value = hash;
}

// ===== 4. RSA Signing Logic (Using Web Crypto API) =====
let cryptoKeyPair = null;

async function generateRSAKeys() {
    const status = document.getElementById('key-status');
    status.textContent = "Generating keys...";
    status.style.color = "var(--text-muted)";

    try {
        cryptoKeyPair = await window.crypto.subtle.generateKey(
            {
                name: "RSASSA-PKCS1-v1_5",
                modulusLength: 2048,
                publicExponent: new Uint8Array([1, 0, 1]),
                hash: "SHA-256",
            },
            true,
            ["sign", "verify"]
        );

        // Export keys to display them
        const exportedPriv = await window.crypto.subtle.exportKey("pkcs8", cryptoKeyPair.privateKey);
        const exportedPub = await window.crypto.subtle.exportKey("spki", cryptoKeyPair.publicKey);

        // Convert to Base64 for display
        document.getElementById('rsa-priv-key').value = arrayBufferToBase64(exportedPriv);
        document.getElementById('rsa-pub-key').value = arrayBufferToBase64(exportedPub);
        
        status.textContent = "✅ Keys Ready";
        status.style.color = "var(--success)";
    } catch (e) {
        console.error(e);
        status.textContent = "❌ Error generating keys";
        status.style.color = "var(--danger)";
    }
}

async function handleRSASign() {
    if (!cryptoKeyPair) return alert("Generate keys first!");
    const text = document.getElementById('rsa-input').value;
    if (!text) return alert("Enter message to sign");

    try {
        const enc = new TextEncoder();
        const signature = await window.crypto.subtle.sign(
            "RSASSA-PKCS1-v1_5",
            cryptoKeyPair.privateKey,
            enc.encode(text)
        );
        document.getElementById('rsa-output').value = arrayBufferToBase64(signature);
    } catch (e) {
        alert("Signing failed");
    }
}

async function handleRSAVerify() {
    if (!cryptoKeyPair) return alert("Generate keys first!");
    const text = document.getElementById('rsa-input').value;
    const signatureBase64 = document.getElementById('rsa-output').value;
    
    if (!text || !signatureBase64) return alert("Need message and signature");

    try {
        const enc = new TextEncoder();
        const signature = base64ToArrayBuffer(signatureBase64);
        
        const isValid = await window.crypto.subtle.verify(
            "RSASSA-PKCS1-v1_5",
            cryptoKeyPair.publicKey,
            signature,
            enc.encode(text)
        );

        if (isValid) {
            alert("✅ VERIFICATION SUCCESSFUL: Signature is valid!");
        } else {
            alert("❌ VERIFICATION FAILED: Signature does not match.");
        }
    } catch (e) {
        alert("Verification Error. Ensure signature hasn't been modified.");
    }
}

// Helper: Array Buffer to Base64
function arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
}

// Helper: Base64 to Array Buffer
function base64ToArrayBuffer(base64) {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
}