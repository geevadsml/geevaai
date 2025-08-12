import { runAllExamples } from './examples/firebase-usage';

async function main() {
  try {
    console.log('🧪 Testing Firebase and Firestore Setup...\n');
    await runAllExamples();
    console.log('\n🎉 All tests completed successfully!');
  } catch (error: any) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

// Run the tests
main();
