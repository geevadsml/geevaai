# Firebase and Firestore Setup Guide

This guide explains how to set up and use Firebase and Firestore in the GeevaAI project.

## 📋 Table of Contents

1. [Overview](#overview)
2. [Configuration](#configuration)
3. [Firebase Connection](#firebase-connection)
4. [Firestore Storage](#firestore-storage)
5. [Usage Examples](#usage-examples)
6. [Testing](#testing)
7. [Troubleshooting](#troubleshooting)

## 🔍 Overview

The Firebase setup consists of two main components:

- **Firebase Connection** (`firebase.ts`): Manages the Firebase Admin SDK initialization and connection
- **Firestore Storage** (`firestore-storage.ts`): Provides a generic CRUD interface for Firestore collections

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the `server` directory with the following variables:

```env
# Firebase Configuration
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY=your_firebase_private_key
FIREBASE_CLIENT_EMAIL=your_firebase_client_email

# Other configuration...
PORT=5000
NODE_ENV=development
```

### Firebase Service Account

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to Project Settings > Service Accounts
4. Click "Generate new private key"
5. Download the JSON file
6. Extract the values and add them to your `.env` file

## 🔥 Firebase Connection

The `firebase.ts` file provides a singleton Firebase manager with the following features:

### Features

- ✅ Automatic initialization with environment variables
- ✅ Fallback to hardcoded config for development
- ✅ Health check functionality
- ✅ Error handling and logging
- ✅ Auth and Firestore access

### Usage

```typescript
import firebaseManager from './firebase';

// Check if Firebase is ready
if (firebaseManager.isReady()) {
  console.log('Firebase is ready!');
}

// Get Firestore instance
const db = firebaseManager.getDB();

// Get Auth instance
const auth = firebaseManager.getAuth();

// Health check
const isHealthy = await firebaseManager.healthCheck();
```

## 📚 Firestore Storage

The `firestore-storage.ts` file provides a generic collection manager with full CRUD operations.

### Features

- ✅ Generic CRUD operations
- ✅ Batch operations
- ✅ Query support with filters, ordering, and limits
- ✅ Automatic timestamps
- ✅ Type safety with TypeScript
- ✅ Error handling and logging
- ✅ Health checks

### Basic Usage

```typescript
import { FirestoreCollectionManager } from './firestore-storage';

// Define your document interface
interface User {
  id?: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

// Create a collection manager
const userCollection = new FirestoreCollectionManager<User>('users');

// Create a user
const newUser = await userCollection.create({
  email: 'john@example.com',
  name: 'John Doe',
  role: 'user',
  isActive: true
});

// Get user by ID
const user = await userCollection.getById(newUser.id!);

// Update user
await userCollection.update(newUser.id!, { name: 'John Smith' });

// Delete user
await userCollection.delete(newUser.id!);
```

### Advanced Usage

#### Query Options

```typescript
// Get active users, ordered by creation date, limited to 10
const activeUsers = await userCollection.getAll({
  where: [{ field: 'isActive', operator: '==', value: true }],
  orderBy: { field: 'createdAt', direction: 'desc' },
  limit: 10
});
```

#### Batch Operations

```typescript
// Create multiple users
const users = await userCollection.createBatch([
  { email: 'user1@example.com', name: 'User 1', role: 'user', isActive: true },
  { email: 'user2@example.com', name: 'User 2', role: 'user', isActive: true }
]);

// Update multiple users
await userCollection.updateBatch([
  { id: 'user1', data: { name: 'Updated User 1' } },
  { id: 'user2', data: { name: 'Updated User 2' } }
]);

// Delete multiple users
await userCollection.deleteBatch(['user1', 'user2']);
```

#### Get Multiple Documents

```typescript
// Get multiple documents by IDs
const users = await userCollection.getByIds(['user1', 'user2', 'user3']);
```

#### Count Documents

```typescript
// Count all users
const totalUsers = await userCollection.count();

// Count active users
const activeUserCount = await userCollection.count({
  where: [{ field: 'isActive', operator: '==', value: true }]
});
```

## 📝 Usage Examples

### Pre-built Collections

The setup includes pre-built collection managers for common entities:

```typescript
import { userCollection, chatMessageCollection } from './firestore-storage';

// User operations
const user = await userCollection.create({
  email: 'test@example.com',
  name: 'Test User',
  role: 'user',
  isActive: true
});

// Chat message operations
const message = await chatMessageCollection.create({
  userId: 'user123',
  content: 'Hello, world!',
  type: 'user',
  conversationId: 'conv1'
});
```

### Custom Collections

Create your own collection managers:

```typescript
interface Product {
  id?: string;
  name: string;
  price: number;
  category: string;
  inStock: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const productCollection = new FirestoreCollectionManager<Product>('products');

const product = await productCollection.create({
  name: 'Laptop',
  price: 999.99,
  category: 'Electronics',
  inStock: true
});
```

## 🧪 Testing

Run the test suite to verify your Firebase setup:

```bash
# Navigate to server directory
cd server

# Run the test script
npx tsx test-firebase.ts
```

The test script will:
1. Test Firebase connection
2. Demonstrate user management operations
3. Show chat message operations
4. Test custom collections
5. Verify error handling

## 🔧 Troubleshooting

### Common Issues

#### 1. Firebase Connection Failed

**Error**: `Firebase initialization failed`

**Solution**:
- Check your environment variables
- Verify your service account credentials
- Ensure your Firebase project exists

#### 2. Permission Denied

**Error**: `Permission denied on collection`

**Solution**:
- Check Firestore security rules
- Verify your service account has the necessary permissions
- Ensure the collection exists

#### 3. TypeScript Errors

**Error**: Type conflicts with generic types

**Solution**:
- Ensure your interfaces extend `BaseDocument`
- Use proper type annotations
- Check import statements

### Debug Mode

Enable debug logging by setting the environment variable:

```env
DEBUG=true
```

### Health Checks

Use the built-in health checks to verify connectivity:

```typescript
// Check Firebase connection
const firebaseHealthy = await firebaseManager.healthCheck();

// Check collection health
const collectionHealthy = await userCollection.healthCheck();
```

## 📚 API Reference

### FirebaseManager

| Method | Description |
|--------|-------------|
| `isReady()` | Check if Firebase is initialized |
| `getDB()` | Get Firestore instance |
| `getAuth()` | Get Auth instance |
| `healthCheck()` | Test Firebase connection |
| `cleanup()` | Clean up test documents |

### FirestoreCollectionManager

| Method | Description |
|--------|-------------|
| `create(data)` | Create a single document |
| `createBatch(dataArray)` | Create multiple documents |
| `getById(id)` | Get document by ID |
| `getByIds(ids)` | Get multiple documents by IDs |
| `getAll(options?)` | Get all documents with optional query |
| `update(id, data)` | Update a document |
| `updateBatch(updates)` | Update multiple documents |
| `delete(id)` | Delete a document |
| `deleteBatch(ids)` | Delete multiple documents |
| `exists(id)` | Check if document exists |
| `count(options?)` | Count documents |
| `healthCheck()` | Test collection connectivity |

### QueryOptions

| Property | Type | Description |
|----------|------|-------------|
| `limit` | `number` | Limit number of results |
| `offset` | `number` | Offset for pagination (not fully supported) |
| `orderBy` | `object` | Order results by field and direction |
| `where` | `array` | Filter conditions |

## 🚀 Next Steps

1. Set up your environment variables
2. Run the test script to verify setup
3. Create your own collection managers
4. Implement your application logic
5. Set up Firestore security rules

For more information, see the example files in the `examples/` directory.
