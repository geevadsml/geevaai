
import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { getAuth, Auth } from 'firebase-admin/auth';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface FirebaseConfig {
  projectId: string;
  privateKey: string;
  clientEmail: string;
}

class FirebaseManager {
  private app: App | null = null;
  private db: Firestore | null = null;
  private auth: Auth | null = null;
  private config: FirebaseConfig;
  private isInitialized: boolean = false;

  constructor() {
    this.config = this.loadConfig();
    this.connect();
  }

  private loadConfig(): FirebaseConfig {
    // Try to load from environment variables first
    const envProjectId = process.env.FIREBASE_PROJECT_ID;
    const envPrivateKey = process.env.FIREBASE_PRIVATE_KEY;
    const envClientEmail = process.env.FIREBASE_CLIENT_EMAIL;

    if (envProjectId && envPrivateKey && envClientEmail) {
      return {
        projectId: envProjectId,
        privateKey: envPrivateKey.replace(/\\n/g, '\n'),
        clientEmail: envClientEmail,
      };
    }

    // Fallback to hardcoded config (for development)
    return {
      projectId: "geevaai",
      privateKey: "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQCpHGaacoXl98Uz\naUxBl4crFQIBLotWRzWUg7p/A7Ywu+emJuJNB1ZV4JghezPyIxaNTSUbWaiRSkpT\nFLGG26kKkiq0snr2xgYnygGhjEVkldkEsfFmWeHsgBvZW8FFqu3QlW4pKph2FB/R\n/I/3bUZbjDvzBM8xfcfe6mnM4ayxJP9WHP6W8L+nEH9l8tBYKUICxZg2IT+1Fqti\ny2t0+Q25E2jeFEDgZeAzn4vqzuzJK2+exfFtnLYFPvhktp0fVAubtDOTzINu86/G\nlz0j8OMplND2o8+a05L0rL85Jwx8dd8tdy/H8fAz/cPtbSEtKg9UwkhigyHYGHql\nt50gRO77AgMBAAECggEAEndv+tibp4edaKZMdfMqhvlVzTQ8cfD3uF6EHH+Www6Z\n1qpzVs8AzgLnCezuuLe9LDPq4+gwAKGYqSbe1eeht25LrIy64byxCmJEOFRddYTp\nfFpEDpWtForMv7kFy2pFatwOef9VQ7uh1+fY/r9XigKvvzNcvr5J950obX+NQJCo\ngnSGoYevhlUJ6e794BcfWPBf5zO2f0+C6sAFI64aA3wGtvm/CSSF9ZCIhNWENkO5\nuU//ULqWeJi1V+S+T7eAUBYbsAnBNldIOjSGUrB+x/rQDW2jARjZezMIH3emWqqr\n5P4Vw65VOh9Ux65yo0TZhP++l3BCByTKfcot68nphQKBgQDnA0Kf5nH/fThGt0y2\nyTxkqq8FbV+dJMGQewANLJkU7AN8hKXqP8DNnAa7T17ItlLc+03v6tcenI3+zrQ3\n/vJEn6mjo9Z03J3HwyNkYwF3eV/3U9vqqiJGv7cNYpjxxMU+faTX+juuHRL7lk36\nUAGXD3KSAbPNVqMmsiUr/UzpJwKBgQC7ZxSjjEPVLb3QKItQTc2RDw1nUaHvJm4Z\n8rmTahTBR8HzpY31zC1FBu/BRBCA8dlOeWlIAjrTcfMjBhjH4CkdJ8Zjt+QgWMLh\n3HhjgRtwUlaU6Owdk4fMu5YDBZ7w+oKx1V1g2CLK74fJt5JlkFtTqfIPFdsQfUeN\noWFoyPkoDQKBgCfDvucpUrwowNQjXzgjgZrOapwjjI7PMeZ91a9u2tboHV2Es86T\ntMtvrRT2/5jLEY5qT6sZoHfreOHAkPMGlotLdHbvj83D4ADvzRrNlAYNxYAcVkGZ\nkZbeD1NlgnAzb8Rm+kYXE8jPxmG6KKgKt4taJF2Pn3ScEi9qAM4GpwOHAoGAGWgX\nNzkL9TnXUwI8KO3zYagtxAUgNCD8qk3q9N5b4/xLgjG+tkUxGfufw47rwd+H+4ig\nSl/rA8GeGfB4qZhtWoOK9Pf4WJ5QBXjzZWIaizbOgC+32yamMY54/v3jF36O+3cW\nystipCqnOSTHFzfj+cq/g2YOJgUmD0CCyUb96H0CgYEA5dB6NQWvu1MGP4ytd0uq\nOYiSpjWKquzPOnxPBLgGfA/ZD/IGWGC/5aKz6ao6vUpDw7PNDHf4mEoNCKV70nLW\nxqHw5kZTI9ajZ8DkeC2x2ThV3pqJjq27VNvROVuiSnlbnZgBtgTDqbj3KfoZa2QY\nGcjAWFrh806NMb1psqguk3k=\n-----END PRIVATE KEY-----\n",
      clientEmail: "firebase-adminsdk-fbsvc@geevaai.iam.gserviceaccount.com",
    };
  }

  private connect(): void {
    try {
      if (getApps().length === 0) {
        this.app = initializeApp({
          credential: cert({
            projectId: this.config.projectId,
            privateKey: this.config.privateKey,
            clientEmail: this.config.clientEmail,
          }),
          projectId: this.config.projectId,
        });
        console.log('✅ Firebase Admin SDK initialized successfully');
      } else {
        this.app = getApps()[0];
        console.log('✅ Using existing Firebase app instance');
      }
      
      this.db = getFirestore(this.app);
      this.auth = getAuth(this.app);
      this.isInitialized = true;
      console.log('✅ Firestore and Auth initialized successfully');
    } catch (error: any) {
      console.error('❌ Firebase initialization failed:', error.message);
      this.isInitialized = false;
      throw new Error(`Firebase initialization failed: ${error.message}`);
    }
  }

  public getDB(): Firestore | null {
    if (!this.isInitialized) {
      console.warn('⚠️ Firebase not initialized');
      return null;
    }
    return this.db;
  }

  public getAuth(): Auth | null {
    if (!this.isInitialized) {
      console.warn('⚠️ Firebase not initialized');
      return null;
    }
    return this.auth;
  }

  public isReady(): boolean {
    return this.isInitialized && this.db !== null;
  }

  public async healthCheck(): Promise<boolean> {
    if (!this.isReady()) {
      console.warn('⚠️ Firebase not ready for health check');
      return false;
    }

    try {
      await this.db!.collection('health').doc('test').set({
        status: 'connected',
        timestamp: new Date(),
        service: 'GeevaAI',
        version: '1.0.0'
      });
      console.log('✅ Firebase connection test successful');
      return true;
    } catch (error: any) {
      console.error('❌ Firebase connection test failed:', error.message);
      return false;
    }
  }

  public async cleanup(): Promise<void> {
    try {
      if (this.db) {
        // Clean up health check document
        await this.db.collection('health').doc('test').delete();
        console.log('✅ Firebase cleanup completed');
      }
    } catch (error: any) {
      console.warn('⚠️ Firebase cleanup failed:', error.message);
    }
  }
}

// Create singleton instance
const firebaseManager = new FirebaseManager();

export default firebaseManager;
