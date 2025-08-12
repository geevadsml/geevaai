# 🔥 Firebase Hosting Deployment Guide for GeevaAI

## 🚀 Quick Start

### 1. **Test Locally** (5 minutes)
\`\`\`bash
# Install dependencies
npm install
cd functions && npm install && cd ..

# Build the project
npm run build

# Start Firebase emulators
npm run test:local
\`\`\`

Visit: `http://localhost:5000` to test your app locally!

### 2. **Deploy to Firebase** (10 minutes)

#### Install Firebase CLI
\`\`\`bash
npm install -g firebase-tools
firebase login
\`\`\`

#### Initialize Firebase (if not done)
\`\`\`bash
firebase init

# Select:
# ✅ Hosting: Configure files for Firebase Hosting
# ✅ Functions: Configure a Cloud Functions directory
# 
# Choose existing project: geevaai
# Public directory: dist/public
# Single-page app: Yes
# Functions language: TypeScript
\`\`\`

#### Deploy
\`\`\`bash
npm run deploy
\`\`\`

Your app will be live at: `https://geevaai.web.app`

### 3. **Connect Custom Domain** (24-48 hours)

#### In Firebase Console:
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your **geevaai** project
3. Go to **Hosting** → **Add custom domain**
4. Enter: `geevaai.com`
5. Follow the verification steps

#### Update DNS Records:
Since your domain is with Hostinger, add these DNS records:

\`\`\`
Type: A
Name: @
Value: 151.101.1.195

Type: A  
Name: @
Value: 151.101.65.195

Type: CNAME
Name: www
Value: geevaai.web.app
\`\`\`

## 🔧 **Configuration Details**

### **Firebase Configuration**
- **Project ID**: `geevaai`
- **Hosting**: Static files served from `dist/public`
- **Functions**: API endpoints at `/api/*`
- **Database**: Firestore (already configured)

### **Environment Variables**
Firebase Functions automatically use your project's configuration. No additional environment variables needed!

### **API Endpoints**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login  
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `GET /api/chats` - Get user's chats
- `POST /api/chats` - Create new chat
- `GET /api/chats/:id/messages` - Get chat messages
- `POST /api/chats/:id/messages` - Send message (with AI response)
- `DELETE /api/chats/:id` - Delete chat
- `GET /api/health` - Health check

## 🤖 **AI Model: GPT-OSS-20B**

Your app uses the powerful **openai/gpt-oss-20b** model:

✅ **20 billion parameters** for intelligent responses  
✅ **HuggingFace token**: `your_huggingface_token_here`  
✅ **Smart error handling** for model warm-up  
✅ **Optimized prompts** for better conversations  

### **Performance Expectations**:
- **First request**: 30-60 seconds (model loading)
- **Subsequent requests**: 2-5 seconds
- **Quality**: High-quality, contextual responses

## 🧪 **Testing Checklist**

### **Local Testing** (`http://localhost:5000`):
- [ ] Landing page loads correctly
- [ ] User registration works
- [ ] User login works
- [ ] Chat interface loads
- [ ] Can create new chats
- [ ] AI responds to messages (may be slow first time)
- [ ] Chat history persists
- [ ] Can delete chats
- [ ] Mobile responsive design

### **Production Testing** (`https://geevaai.com`):
- [ ] Custom domain resolves correctly
- [ ] HTTPS certificate is valid
- [ ] All functionality works as in local testing
- [ ] Performance is acceptable
- [ ] No console errors

## 🔍 **Monitoring & Debugging**

### **Firebase Console Monitoring**:
1. **Hosting**: Monitor traffic and performance
2. **Functions**: Check function execution logs
3. **Firestore**: Monitor database reads/writes
4. **Authentication**: Track user registrations/logins

### **Logs & Debugging**:
\`\`\`bash
# View function logs
firebase functions:log

# View hosting logs  
firebase hosting:channel:list

# Debug locally
firebase emulators:start --inspect-functions
\`\`\`

### **Common Issues & Solutions**:

1. **"Function not found" errors**
   \`\`\`bash
   cd functions && npm run build
   firebase deploy --only functions
   \`\`\`

2. **"AI model warming up" messages**
   - **Normal behavior** - Wait 30-60 seconds
   - First request to GPT-OSS-20B takes time to load

3. **CORS errors**
   - Check that your domain is added to CORS origins
   - Verify Firebase Functions are deployed

4. **Database connection issues**
   - Check Firestore security rules
   - Verify project ID matches

## 📊 **Firebase Free Tier Limits**

### **Hosting**:
- ✅ **10GB** storage
- ✅ **360MB/day** transfer
- ✅ **Custom domain** included
- ✅ **SSL certificate** automatic

### **Functions**:
- ✅ **2M invocations/month**
- ✅ **400K GB-seconds/month**
- ✅ **200K CPU-seconds/month**

### **Firestore**:
- ✅ **1GB** storage
- ✅ **50K reads/day**
- ✅ **20K writes/day**
- ✅ **20K deletes/day**

## 🚀 **Performance Optimization**

### **For Better Performance**:
1. **Enable caching** in firebase.json
2. **Optimize images** and assets
3. **Use CDN** for static resources
4. **Monitor function cold starts**

### **Scaling Up**:
- **Firebase Blaze Plan**: Pay-as-you-go pricing
- **Function concurrency**: Handle more simultaneous users
- **Firestore scaling**: Automatic scaling included

## 🎉 **Success!**

Your GeevaAI app is now live with:

✅ **Custom domain**: `https://geevaai.com`  
✅ **Powerful AI**: GPT-OSS-20B model  
✅ **Secure hosting**: Firebase with SSL  
✅ **Scalable database**: Firestore  
✅ **Modern UI**: Responsive design  
✅ **Real-time chat**: Instant messaging  

### **Next Steps**:
1. **Monitor usage** in Firebase Console
2. **Gather user feedback** for improvements  
3. **Add analytics** for insights
4. **Scale up** when you outgrow free tier

## 🆘 **Support**

- **Firebase Support**: [Firebase Help Center](https://support.google.com/firebase)
- **HuggingFace**: [HF Community Forums](https://discuss.huggingface.co/)
- **Domain Issues**: [Hostinger Support](https://www.hostinger.com/help)

Happy deploying! 🔥✨
