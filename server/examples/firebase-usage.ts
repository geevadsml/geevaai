import firebaseManager from '../firebase';
import { FirestoreCollectionManager, User, ChatMessage, userCollection, chatMessageCollection, BaseDocument } from '../firestore-storage';

// Example: Basic Firebase connection test
export async function testFirebaseConnection() {
  console.log('🔍 Testing Firebase connection...');
  
  try {
    const isHealthy = await firebaseManager.healthCheck();
    if (isHealthy) {
      console.log('✅ Firebase connection is healthy!');
      return true;
    } else {
      console.log('❌ Firebase connection failed!');
      return false;
    }
  } catch (error) {
    console.error('❌ Firebase connection test error:', error);
    return false;
  }
}

// Example: User management operations
export async function userManagementExamples() {
  console.log('\n👥 User Management Examples:');
  
  try {
    // Create a new user
    const newUser: Omit<User, 'id' | 'createdAt' | 'updatedAt'> = {
      email: 'john.doe@example.com',
      name: 'John Doe',
      role: 'user',
      isActive: true
    };
    
    const createdUser = await userCollection.create(newUser);
    console.log('✅ Created user:', createdUser);
    
    // Get user by ID
    const retrievedUser = await userCollection.getById(createdUser.id!);
    console.log('✅ Retrieved user:', retrievedUser);
    
    // Update user
    await userCollection.update(createdUser.id!, { name: 'John Smith' });
    console.log('✅ Updated user name');
    
    // Get all users
    const allUsers = await userCollection.getAll();
    console.log(`✅ Retrieved ${allUsers.length} users`);
    
    // Get users with query options
    const activeUsers = await userCollection.getAll({
      where: [{ field: 'isActive', operator: '==', value: true }],
      orderBy: { field: 'createdAt', direction: 'desc' },
      limit: 10
    });
    console.log(`✅ Retrieved ${activeUsers.length} active users`);
    
    // Count users
    const userCount = await userCollection.count();
    console.log(`✅ Total users: ${userCount}`);
    
    // Delete user
    await userCollection.delete(createdUser.id!);
    console.log('✅ Deleted user');
    
  } catch (error) {
    console.error('❌ User management error:', error);
  }
}

// Example: Chat message operations
export async function chatMessageExamples() {
  console.log('\n💬 Chat Message Examples:');
  
  try {
    // Create multiple chat messages
    const messages: Array<Omit<ChatMessage, 'id' | 'createdAt' | 'updatedAt'>> = [
      {
        userId: 'user123',
        content: 'Hello, how are you?',
        type: 'user',
        conversationId: 'conv1'
      },
      {
        userId: 'assistant',
        content: 'I\'m doing well, thank you! How can I help you today?',
        type: 'assistant',
        conversationId: 'conv1'
      },
      {
        userId: 'user123',
        content: 'Can you help me with a coding problem?',
        type: 'user',
        conversationId: 'conv1'
      }
    ];
    
    const createdMessages = await chatMessageCollection.createBatch(messages);
    console.log(`✅ Created ${createdMessages.length} messages`);
    
    // Get messages for a specific conversation
    const conversationMessages = await chatMessageCollection.getAll({
      where: [{ field: 'conversationId', operator: '==', value: 'conv1' }],
      orderBy: { field: 'createdAt', direction: 'asc' }
    });
    console.log(`✅ Retrieved ${conversationMessages.length} messages for conversation`);
    
    // Get messages by multiple IDs
    const messageIds = createdMessages.map(msg => msg.id!);
    const retrievedMessages = await chatMessageCollection.getByIds(messageIds);
    console.log(`✅ Retrieved ${retrievedMessages.length} messages by IDs`);
    
    // Update multiple messages
    const updates = createdMessages.map(msg => ({
      id: msg.id!,
      data: { content: `${msg.content} (updated)` }
    }));
    await chatMessageCollection.updateBatch(updates);
    console.log('✅ Updated multiple messages');
    
    // Delete all messages
    await chatMessageCollection.deleteBatch(messageIds);
    console.log('✅ Deleted all messages');
    
  } catch (error) {
    console.error('❌ Chat message error:', error);
  }
}

// Example: Custom collection manager
export async function customCollectionExample() {
  console.log('\n🔧 Custom Collection Example:');
  
  // Define a custom interface
  interface Product extends BaseDocument {
    name: string;
    price: number;
    category: string;
    inStock: boolean;
  }
  
  // Create a custom collection manager
  const productCollection = new FirestoreCollectionManager<Product>('products');
  
  try {
    // Create a product
    const product = await productCollection.create({
      name: 'Laptop',
      price: 999.99,
      category: 'Electronics',
      inStock: true
    });
    console.log('✅ Created product:', product);
    
    // Check if product exists
    const exists = await productCollection.exists(product.id!);
    console.log(`✅ Product exists: ${exists}`);
    
    // Health check
    const isHealthy = await productCollection.healthCheck();
    console.log(`✅ Collection health: ${isHealthy}`);
    
    // Clean up
    await productCollection.delete(product.id!);
    console.log('✅ Deleted product');
    
  } catch (error) {
    console.error('❌ Custom collection error:', error);
  }
}

// Example: Error handling and edge cases
export async function errorHandlingExamples() {
  console.log('\n⚠️ Error Handling Examples:');
  
  try {
    // Try to get non-existent document
    const nonExistentUser = await userCollection.getById('non-existent-id');
    console.log('✅ Non-existent user result:', nonExistentUser); // Should be null
    
    // Try to update non-existent document
    try {
      await userCollection.update('non-existent-id', { name: 'Test' });
    } catch (error: any) {
      console.log('✅ Expected error for updating non-existent document:', error.message);
    }
    
    // Try to delete non-existent document
    try {
      await userCollection.delete('non-existent-id');
    } catch (error: any) {
      console.log('✅ Expected error for deleting non-existent document:', error.message);
    }
    
  } catch (error) {
    console.error('❌ Error handling test failed:', error);
  }
}

// Main function to run all examples
export async function runAllExamples() {
  console.log('🚀 Starting Firebase and Firestore Examples\n');
  
  // Test connection first
  const isConnected = await testFirebaseConnection();
  if (!isConnected) {
    console.log('❌ Cannot proceed without Firebase connection');
    return;
  }
  
  // Run examples
  await userManagementExamples();
  await chatMessageExamples();
  await customCollectionExample();
  await errorHandlingExamples();
  
  console.log('\n✅ All examples completed!');
}
