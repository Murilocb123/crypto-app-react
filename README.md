# Crypto React App (AES-GCM & RSA-OAEP)

Aplicação em **React + Vite** que cifra e decifra textos usando:

- **Criptografia Simétrica**: AES-GCM-256 com PBKDF2 (150k iterações, SHA-256, salt e IV aleatórios).
- **Criptografia Assimétrica**: RSA-OAEP com SHA-256 (chaves em PEM).

> **Objetivo didático**: código simples e legível, usando a **Web Crypto API** do navegador.

---

## Como rodar

```bash
npm install
npm start
```
O Vite abrirá automaticamente em `http://localhost:5173`.

---

## Como usar
- **Cifrar (Simétrica)**: informe o texto + uma senha. A saída será um token `salt.iv.cipher` (todos base64).  
- **Decifrar (Simétrica)**: cole o token e a mesma senha.
- **Cifrar (Assimétrica – RSA)**: cole a **chave pública (PEM)** e o texto. A saída será **base64** do ciphertext.  
- **Decifrar (Assimétrica – RSA)**: cole o **cipher (base64)** e a **chave privada (PEM)**.

> **Nota**: RSA-OAEP é indicado para **mensagens curtas**. Para dados grandes, use um **esquema híbrido** (AES para dados + RSA para cifrar a chave AES).

---

## Gerar par de chaves RSA (OpenSSL)

```bash
# 1) Gerar a chave privada (PKCS#8 por padrão no OpenSSL moderno)
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out private.pem

# 2) Extrair a chave pública (SPKI)
openssl rsa -pubout -in private.pem -out public.pem
```

Cole os conteúdos de `public.pem` e `private.pem` nos campos da aplicação quando usar RSA.

---

## Estrutura
```
crypto-react-app/
├─ index.html
├─ package.json
├─ vite.config.js
├─ README.md
└─ src/
   ├─ main.jsx
   ├─ App.jsx
   ├─ crypto.js
   └─ styles.css
```

---

## Observações
- A senha **não é armazenada**. Todo o processamento é feito no navegador.  
- Para **produção**, aumente as iterações do PBKDF2 conforme sua política de segurança e capacidade do dispositivo.  
- Testado em navegadores modernos com suporte à **Web Crypto API**.
