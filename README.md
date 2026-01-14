# CipherChat - Secure End-to-End Encrypted Messaging System

A secure messaging application with end-to-end encryption for text and file sharing. Built as a semester project for Information Security course (BSSE 7th Semester).

## Project Overview

CipherChat is a real-time messaging platform where all communication is encrypted on the client side before transmission. The server never has access to plaintext messages or private keys. The system implements hybrid cryptography combining asymmetric encryption (ECC) with symmetric encryption (AES-GCM).

### Key Security Features

- End-to-end encryption using AES-256-GCM
- Elliptic Curve Diffie-Hellman (ECDH) key exchange with P-256 curve
- ECDSA digital signatures for authentication and MITM prevention
- Private keys stored locally in IndexedDB (never sent to server)
- Replay attack protection using timestamps, nonces, and sequence numbers
- Secure password storage with bcrypt hashing
- Comprehensive security event logging

## Technology Stack

### Frontend
- React.js
- Web Crypto API (SubtleCrypto) for all cryptographic operations
- IndexedDB for secure private key storage
- Socket.io-client for real-time communication
- Tailwind CSS for styling

### Backend
- Node.js with Express
- MongoDB for metadata and encrypted message storage
- Socket.io for real-time message relay
- bcrypt for password hashing

## Project Structure

```
chat-e2ee/
├── client/                 # React frontend
│   ├── src/
│   │   ├── App.jsx        # Main application component
│   │   └── utils/
│   │       ├── crypto.js  # Cryptographic functions
│   │       └── db.js      # IndexedDB operations
│   └── package.json
├── server/                 # Express backend
│   ├── app.js             # Server entry point
│   ├── controllers/
│   │   └── auth.js        # Authentication logic
│   ├── models/
│   │   ├── User.js        # User schema
│   │   ├── Message.js     # Encrypted message schema
│   │   └── SecurityLog.js # Security audit log schema
│   ├── utils/
│   │   └── logger.js      # Security event logging
│   └── package.json
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone the Repository

```bash
git clone https://github.com/Gul-Sher-Khan/chat-e2ee.git
cd chat-e2ee
```

### 2. Setup Server

```bash
cd server
npm install
```

Create a `.env` file in the server directory:

```
MONGODB_URI=mongodb://localhost:27017/chat-e2ee
PORT=5000
```

For MongoDB Atlas, use your connection string:

```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/chat-e2ee?retryWrites=true&w=majority
PORT=5000
```

### 3. Setup Client

```bash
cd ../client
npm install
```

### 4. Run the Application

Start the server (from server directory):

```bash
npm run dev
```

Start the client (from client directory):

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## How It Works

### User Registration
1. User enters username and password
2. Client generates ECDSA key pair (P-256 curve)
3. Private key is stored in browser IndexedDB
4. Public key and hashed password are sent to server
5. Server stores username, hashed password, and public key

### Key Exchange Protocol
1. Alice clicks on Bob to start a chat
2. Alice generates ephemeral ECDH key pair
3. Alice signs her ephemeral public key with her identity key
4. Alice sends signed ephemeral key to Bob via server
5. Bob verifies Alice's signature using her public key
6. Bob generates his own ephemeral ECDH key pair
7. Bob derives shared secret using ECDH
8. Bob sends his ephemeral public key to Alice
9. Alice derives the same shared secret
10. Both parties now have identical AES-256 session keys

### Message Encryption
1. Sender creates message payload with content, timestamp, nonce, and sequence number
2. Payload is encrypted using AES-256-GCM with random 12-byte IV
3. Ciphertext and IV are sent to server
4. Server stores encrypted data without access to plaintext
5. Receiver decrypts using shared session key
6. Receiver validates timestamp and sequence number for replay protection

### File Sharing
1. File is read as base64 data URL on client
2. File metadata (name, type) is bundled with data
3. Entire payload is encrypted with AES-256-GCM
4. Encrypted file is transmitted and stored
5. Receiver decrypts and can download the file

## Security Measures

### Replay Attack Protection
- Each message includes a timestamp (60-second validity window)
- Random nonce included in every message
- Sequence numbers track message order
- Messages with invalid timestamps or sequence numbers are rejected

### MITM Attack Prevention
- Handshake offers are signed with sender's identity key
- Receiver verifies signature before accepting connection
- Invalid signatures trigger security alerts and are logged

### Logging and Auditing
The system logs the following security events:
- Authentication attempts (success/failure)
- Registration attempts
- Key exchange initiation and completion
- Replay attack detections
- Invalid signature detections
- Decryption failures
- Session start/end events

Logs can be accessed via the `/api/logs` endpoint.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | User login |
| GET | /user/:username/key | Get user's public key |
| GET | /api/logs | Get security logs |

## Socket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| join | Client to Server | User joins with username |
| user_list | Server to Client | List of online users |
| signal | Bidirectional | Handshake offer/answer |
| private_message | Bidirectional | Encrypted message |
| security_event | Client to Server | Log security events |

## Database Schemas

### User
- username (String, unique)
- password (String, bcrypt hashed)
- publicKey (String, JSON Web Key format)

### Message
- sender (String)
- receiver (String)
- ciphertext (String, base64)
- iv (String, base64)
- timestamp (Date)

### SecurityLog
- timestamp (Date)
- eventType (String)
- username (String)
- targetUser (String)
- ipAddress (String)
- details (String)
- severity (INFO/WARNING/CRITICAL)

## Testing the Application

1. Open the application in two different browser windows
2. Register two different users (e.g., "alice" and "bob")
3. Login with both users in separate windows
4. Click on the other user's name to initiate a secure chat
5. Accept the handshake request in the other window
6. Send encrypted messages back and forth
7. Try sending a file (images work best for demo)

## Cryptographic Specifications

| Component | Algorithm | Parameters |
|-----------|-----------|------------|
| Identity Keys | ECDSA | P-256 curve, SHA-256 |
| Key Exchange | ECDH | P-256 curve |
| Message Encryption | AES-GCM | 256-bit key, 96-bit IV |
| Password Hashing | bcrypt | 8 rounds |

## Limitations

- File size limited to 2MB (no chunking implemented)
- No message persistence after session ends
- Single device per user (private key tied to browser)
- No group chat support
- No offline message delivery

## Team Members

- Gul Sher Khan   i222637
- Ahsan Faraz     i228791
- Dawood Hussain  i222410

## License

This project is developed for educational purposes as part of the Information Security course.
# Encrypto
