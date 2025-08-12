
import firebaseManager from './firebase';
import type { Firestore, Query, QuerySnapshot, WriteBatch, DocumentData } from 'firebase-admin/firestore';

export interface BaseDocument {
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface QueryOptions {
  limit?: number;
  offset?: number;
  orderBy?: {
    field: string;
    direction: 'asc' | 'desc';
  };
  where?: Array<{
    field: string;
    operator: '==' | '!=' | '<' | '<=' | '>' | '>=' | 'array-contains' | 'array-contains-any' | 'in' | 'not-in';
    value: any;
  }>;
}

export class FirestoreCollectionManager<T extends BaseDocument> {
  private db: Firestore | null;
  private collectionName: string;

  constructor(collectionName: string) {
    this.db = firebaseManager.getDB();
    this.collectionName = collectionName;
  }

  private isAvailable(): boolean {
    return this.db !== null && firebaseManager.isReady();
  }

  private getCollection() {
    if (!this.isAvailable()) {
      throw new Error(`Firestore not available for collection: ${this.collectionName}`);
    }
    return this.db!.collection(this.collectionName);
  }

  private addTimestamps(data: any): any {
    const now = new Date();
    return {
      ...data,
      createdAt: data.createdAt || now,
      updatedAt: now,
    };
  }

  // Create a single document
  async create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T> {
    const collection = this.getCollection();
    const ref = collection.doc();
    const docData = this.addTimestamps(data);
    
    const doc = Object.assign({}, docData, { id: ref.id }) as T;
    await ref.set(doc);
    
    console.log(`✅ Created document in ${this.collectionName} with ID: ${ref.id}`);
    return doc;
  }

  // Create multiple documents in a batch
  async createBatch(dataArray: Array<Omit<T, 'id' | 'createdAt' | 'updatedAt'>>): Promise<T[]> {
    if (!this.isAvailable()) {
      throw new Error(`Firestore not available for collection: ${this.collectionName}`);
    }

    const batch = this.db!.batch();
    const results: T[] = [];

    for (const data of dataArray) {
      const ref = this.db!.collection(this.collectionName).doc();
      const docData = this.addTimestamps(data);
      const doc = Object.assign({}, docData, { id: ref.id }) as T;
      
      batch.set(ref, doc);
      results.push(doc);
    }

    await batch.commit();
    console.log(`✅ Created ${results.length} documents in ${this.collectionName}`);
    return results;
  }

  // Get document by ID
  async getById(id: string): Promise<T | null> {
    try {
      const collection = this.getCollection();
      const docSnap = await collection.doc(id).get();
      
      if (!docSnap.exists) {
        console.log(`⚠️ Document not found in ${this.collectionName} with ID: ${id}`);
        return null;
      }
      
      return Object.assign({}, docSnap.data(), { id: docSnap.id }) as T;
    } catch (error: any) {
      console.error(`❌ Error getting document from ${this.collectionName}:`, error.message);
      throw new Error(`Failed to get document: ${error.message}`);
    }
  }

  // Get multiple documents by IDs
  async getByIds(ids: string[]): Promise<T[]> {
    if (!this.isAvailable()) {
      throw new Error(`Firestore not available for collection: ${this.collectionName}`);
    }

    try {
      const collection = this.getCollection();
      const promises = ids.map(id => collection.doc(id).get());
      const snapshots = await Promise.all(promises);
      
      return snapshots
        .filter(snap => snap.exists)
        .map(snap => Object.assign({}, snap.data(), { id: snap.id }) as T);
    } catch (error: any) {
      console.error(`❌ Error getting documents from ${this.collectionName}:`, error.message);
      throw new Error(`Failed to get documents: ${error.message}`);
    }
  }

  // Get all documents with optional query options
  async getAll(options?: QueryOptions): Promise<T[]> {
    try {
      const collection = this.getCollection();
      let query: Query = collection;

      // Apply where conditions
      if (options?.where) {
        for (const condition of options.where) {
          query = query.where(condition.field, condition.operator, condition.value);
        }
      }

      // Apply ordering
      if (options?.orderBy) {
        query = query.orderBy(options.orderBy.field, options.orderBy.direction);
      }

      // Apply limit
      if (options?.limit) {
        query = query.limit(options.limit);
      }

      // Apply offset (using startAfter for pagination)
      if (options?.offset && options.offset > 0) {
        // Note: Firestore doesn't support offset directly, you'd need to implement pagination differently
        console.warn('⚠️ Offset is not directly supported in Firestore. Consider using cursor-based pagination.');
      }

      const snap = await query.get();
      const documents = snap.docs.map(doc => Object.assign({}, doc.data(), { id: doc.id }) as T);
      
      console.log(`✅ Retrieved ${documents.length} documents from ${this.collectionName}`);
      return documents;
    } catch (error: any) {
      console.error(`❌ Error getting documents from ${this.collectionName}:`, error.message);
      throw new Error(`Failed to get documents: ${error.message}`);
    }
  }

  // Update a document
  async update(id: string, data: any): Promise<void> {
    try {
      const collection = this.getCollection();
      const updateData = this.addTimestamps(data);
      
      await collection.doc(id).update(updateData);
      console.log(`✅ Updated document in ${this.collectionName} with ID: ${id}`);
    } catch (error: any) {
      console.error(`❌ Error updating document in ${this.collectionName}:`, error.message);
      throw new Error(`Failed to update document: ${error.message}`);
    }
  }

  // Update multiple documents in a batch
  async updateBatch(updates: Array<{ id: string; data: any }>): Promise<void> {
    if (!this.isAvailable()) {
      throw new Error(`Firestore not available for collection: ${this.collectionName}`);
    }

    try {
      const batch = this.db!.batch();
      
      for (const { id, data } of updates) {
        const ref = this.db!.collection(this.collectionName).doc(id);
        const updateData = this.addTimestamps(data);
        batch.update(ref, updateData);
      }

      await batch.commit();
      console.log(`✅ Updated ${updates.length} documents in ${this.collectionName}`);
    } catch (error: any) {
      console.error(`❌ Error updating documents in ${this.collectionName}:`, error.message);
      throw new Error(`Failed to update documents: ${error.message}`);
    }
  }

  // Delete a document
  async delete(id: string): Promise<void> {
    try {
      const collection = this.getCollection();
      await collection.doc(id).delete();
      console.log(`✅ Deleted document from ${this.collectionName} with ID: ${id}`);
    } catch (error: any) {
      console.error(`❌ Error deleting document from ${this.collectionName}:`, error.message);
      throw new Error(`Failed to delete document: ${error.message}`);
    }
  }

  // Delete multiple documents in a batch
  async deleteBatch(ids: string[]): Promise<void> {
    if (!this.isAvailable()) {
      throw new Error(`Firestore not available for collection: ${this.collectionName}`);
    }

    try {
      const batch = this.db!.batch();
      
      for (const id of ids) {
        const ref = this.db!.collection(this.collectionName).doc(id);
        batch.delete(ref);
      }

      await batch.commit();
      console.log(`✅ Deleted ${ids.length} documents from ${this.collectionName}`);
    } catch (error: any) {
      console.error(`❌ Error deleting documents from ${this.collectionName}:`, error.message);
      throw new Error(`Failed to delete documents: ${error.message}`);
    }
  }

  // Check if document exists
  async exists(id: string): Promise<boolean> {
    try {
      const collection = this.getCollection();
      const docSnap = await collection.doc(id).get();
      return docSnap.exists;
    } catch (error: any) {
      console.error(`❌ Error checking document existence in ${this.collectionName}:`, error.message);
      return false;
    }
  }

  // Count documents in collection
  async count(options?: Omit<QueryOptions, 'limit' | 'offset'>): Promise<number> {
    try {
      const collection = this.getCollection();
      let query: Query = collection;

      // Apply where conditions
      if (options?.where) {
        for (const condition of options.where) {
          query = query.where(condition.field, condition.operator, condition.value);
        }
      }

      const snap = await query.get();
      return snap.size;
    } catch (error: any) {
      console.error(`❌ Error counting documents in ${this.collectionName}:`, error.message);
      throw new Error(`Failed to count documents: ${error.message}`);
    }
  }

  // Health check for the collection
  async healthCheck(): Promise<boolean> {
    try {
      const collection = this.getCollection();
      await collection.limit(1).get();
      return true;
    } catch (error: any) {
      console.error(`❌ Health check failed for ${this.collectionName}:`, error.message);
      return false;
    }
  }

  // Get collection reference for advanced queries
  getCollectionRef(): Firestore | null {
    return this.db;
  }

  // Get collection name
  getCollectionName(): string {
    return this.collectionName;
  }
}

// Example usage with a specific collection type
export interface User extends BaseDocument {
  email: string;
  name: string;
  role: 'user' | 'admin';
  isActive: boolean;
}

export interface ChatMessage extends BaseDocument {
  userId: string;
  content: string;
  type: 'user' | 'assistant';
  conversationId: string;
}

// Create specific collection managers
export const userCollection = new FirestoreCollectionManager<User>('users');
export const chatMessageCollection = new FirestoreCollectionManager<ChatMessage>('chat_messages');
