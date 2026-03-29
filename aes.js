function aesEncrypt() {
    const key = document.getElementById('aes-send-key').value;
    const msg = document.getElementById('aes-send-msg').value;
    
    if(!key || !msg) {
        alert('Please fill in both password and message fields');
        return;
    }
    
    const encrypted = CryptoJS.AES.encrypt(msg, key).toString();
    document.getElementById('aes-send-out').value = encrypted;
    alert('✅ Message encrypted successfully!');
}

function aesDecrypt() {
    const key = document.getElementById('aes-recv-key').value;
    const msg = document.getElementById('aes-recv-msg').value;
    
    if(!key || !msg) {
        alert('Please fill in both password and encrypted message fields');
        return;
    }

    try {
        const bytes = CryptoJS.AES.decrypt(msg, key);
        const decrypted = bytes.toString(CryptoJS.enc.Utf8);
        
        if(!decrypted) {
            throw new Error('Wrong password');
        }
        
        document.getElementById('aes-recv-out').value = decrypted;
        alert('✅ Message decrypted successfully!');
    } catch (e) {
        alert('❌ Decryption failed. Check your password.');
    }
}

function clearAES(mode) {
    if(mode === 'send') {
        document.getElementById('aes-send-key').value = '';
        document.getElementById('aes-send-msg').value = '';
        document.getElementById('aes-send-out').value = '';
    } else {
        document.getElementById('aes-recv-key').value = '';
        document.getElementById('aes-recv-msg').value = '';
        document.getElementById('aes-recv-out').value = '';
    }
}

console.log('🔒 AES Module Loaded');