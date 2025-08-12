# 🚀 GeevaAI Deployment Guide

## 🔥 Firebase Setup (Already Configured!)

Your Firebase credentials are already configured in the code:
- **Project ID**: `geevaai`
- **Service Account**: `firebase-adminsdk-fbsvc@geevaai.iam.gserviceaccount.com`
- **Private Key**: Already embedded in the code

### Firestore Database Setup
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your **geevaai** project
3. Go to "Firestore Database" → "Create database"
4. Choose **"Start in production mode"**
5. Select a location (choose closest to your users)

### Security Rules (Important!)
In Firestore → Rules, update to:
\`\`\`javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /chats/{chatId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
    }
    
    match /messages/{messageId} {
      allow read, write: if request.auth != null;
    }
    
    // Allow health checks
    match /health/{document} {
      allow read, write: if true;
    }
  }
}
\`\`\`

## ⚡ Vercel Deployment

### 1. Push to GitHub
\`\`\`bash
git add .
git commit -m "GeevaAI ready for production with GPT-OSS-20B"
git push origin main
\`\`\`

### 2. Deploy to Vercel
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"New Project"**
3. Import your GitHub repository
4. Configure:
   - **Framework Preset**: Other
   - **Build Command**: `npm run vercel-build`
   - **Output Directory**: `dist/public`
   - **Install Command**: `npm install`

### 3. Environment Variables
Add these in Vercel Dashboard → Settings → Environment Variables:

\`\`\`bash
# Firebase (Your actual credentials)
FIREBASE_PROJECT_ID=geevaai
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQCpHGaacoXl98Uz
aUxBl4crFQIBLotWRzWUg7p/A7Ywu+emJuJNB1ZV4JghezPyIxaNTSUbWaiRSkpT
FLGG26kKkiq0snr2xgYnygGhjEVkldkEsfFmWeHsgBvZW8FFqu3QlW4pKph2FB/R
/I/3bUZbjDvzBM8xfcfe6mnM4ayxJP9WHP6W8L+nEH9l8tBYKUICxZg2IT+1Fqti
y2t0+Q25E2jeFEDgZeAzn4vqzuzJK2+exfFtnLYFPvhktp0fVAubtDOTzINu86/G
lz0j8OMplND2o8+a05L0rL85Jwx8dd8tdy/H8fAz/cPtbSEtKg9UwkhigyHYGHql
t50gRO77AgMBAAECggEAEndv+tibp4edaKZMdfMqhvlVzTQ8cfD3uF6EHH+Www6Z
1qpzVs8AzgLnCezuuLe9LDPq4+gwAKGYqSbe1eeht25LrIy64byxCmJEOFRddYTp
fFpEDpWtForMv7kFy2pFatwOef9VQ7uh1+fY/r9XigKvvzNcvr5J950obX+NQJCo
gnSGoYevhlUJ6e794BcfWPBf5zO2f0+C6sAFI64aA3wGtvm/CSSF9ZCIhNWENkO5
uU//ULqWeJi1V+S+T7eAUBYbsAnBNldIOjSGUrB+x/rQDW2jARjZezMIH3emWqqr
5P4Vw65VOh9Ux65yo0TZhP++l3BCByTKfcot68nphQKBgQDnA0Kf5nH/fThGt0y2
yTxkqq8FbV+dJMGQewANLJkU7AN8hKXqP8DNnAa7T17ItlLc+03v6tcenI3+zrQ3
/vJEn6mjo9Z03J3HwyNkYwF3eV/3U9vqqiJGv7cNYpjxxMU+faTX+juuHRL7lk36
UAGXD3KSAbPNVqMmsiUr/UzpJwKBgQC7ZxSjjEPVLb3QKItQTc2RDw1nUaHvJm4Z
8rmTahTBR8HzpY31zC1FBu/BRBCA8dlOeWlIAjrTcfMjBhjH4CkdJ8Zjt+QgWMLh
3HhjgRtwUlaU6Owdk4fMu5YDBZ7w+oKx1V1g2CLK74fJt5JlkFtTqfIPFdsQfUeN
oWFoyPkoDQKBgCfDvucpUrwowNQjXzgjgZrOapwjjI7PMeZ91a9u2tboHV2Es86T
tMtvrRT2/5jLEY5qT6sZoHfreOHAkPMGlotLdHbvj83D4ADvzRrNlAYNxYAcVkGZ
kZbeD1NlgnAzb8Rm+kYXE8jPxmG6KKgKt4taJF2Pn3ScEi9qAM4GpwOHAoGAGWgX
NzkL9TnXUwI8KO3zYagtxAUgNCD8qk3q9N5b4/xLgjG+tkUxGfufw47rwd+H+4ig
Sl/rA8GeGfB4qZhtWoOK9Pf4WJ5QBXjzZWIaizbOgC+32yamMY54/v3jF36O+3cW
ystipCqnOSTHFzfj+cq/g2YOJgUmD0CCyUb96H0CgYEA5dB6NQWvu1MGP4ytd0uq
OYiSpjWKquzPOnxPBLgGfA/ZD/IGWGC/5aKz6ao6vUpDw7PNDHf4mEoNCKV70nLW
xqHw5kZTI9ajZ8DkeC2x2ThV3pqJjq27VNvROVuiSnlbnZgBtgTDqbj3KfoZa2QY
GcjAWFrh806NMb1psqguk3k=
-----END PRIVATE KEY-----"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-fbsvc@geevaai.iam.gserviceaccount.com

# AI Configuration (Updated to GPT-OSS-20B)
HF_TOKEN=your_huggingface_token_here
AI_SERVICE_URL=https://api-inference.huggingface.co/v1
AI_MODEL=openai/gpt-oss-20b

# App Configuration
NODE_ENV=production
SESSION_SECRET=subhashini
\`\`\`

### 4. Domain Setup
1. In Vercel Dashboard → Settings → Domains
2. Add `geevavai.com`
3. Add `www.geevavai.com` (optional)
4. Update your DNS records as shown by Vercel

## 🌐 DNS Configuration

Add these records in your domain registrar (GoDaddy, Namecheap, etc.):

\`\`\`
Type: A
Name: @
Value: 76.76.19.61

Type: CNAME
Name: www
Value: cname.vercel-dns.com
\`\`\`

## 🤖 GPT-OSS-20B Model Benefits

The **openai/gpt-oss-20b** model provides:

✅ **20 billion parameters** - More sophisticated responses  
✅ **Better context understanding** - Handles complex conversations  
✅ **Improved reasoning** - Better problem-solving capabilities  
✅ **More natural language** - Human-like conversation flow  
✅ **OpenAI-compatible API** - Seamless integration  

### Expected Performance:
- **First request**: 30-60 seconds (model warm-up)
- **Subsequent requests**: 2-5 seconds
- **Quality**: Significantly better than smaller models
- **Context length**: Up to 4096 tokens

## 🧪 Testing Your Deployment

### 1. Functionality Checklist
- [ ] Landing page loads at `https://geevavai.com`
- [ ] User registration works
- [ ] User login works
- [ ] Chat interface loads
- [ ] AI responses work (GPT-OSS-20B may be slow on first request)
- [ ] Conversation history persists
- [ ] Mobile responsive design works

### 2. AI Model Testing
Test these prompts to verify GPT-OSS-20B is working:

\`\`\`
1. "Hello, what model are you?"
2. "Explain quantum computing in simple terms"
3. "Write a short poem about AI"
4. "Help me debug this JavaScript code: console.log('hello world')"
\`\`\`

### 3. Firebase Console Monitoring
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your **geevaai** project
3. Monitor:
   - **Firestore**: Check if users/chats/messages are being created
   - **Usage**: Monitor read/write operations
   - **Errors**: Check for any authentication issues

### 4. Vercel Monitoring
1. Go to Vercel Dashboard → Your Project
2. Check:
   - **Functions**: Monitor serverless function performance
   - **Analytics**: Track page views and performance
   - **Logs**: Check for any runtime errors

## 🚨 Troubleshooting

### Common Issues:

1. **"GPT-OSS-20B is warming up"**
   - **Normal behavior** - First request takes 30-60 seconds
   - **Solution**: Wait and try again
   - **Tip**: Subsequent requests will be much faster

2. **"Rate limit reached"**
   - **Cause**: Too many requests to HuggingFace
   - **Solution**: Wait 1-2 minutes and try again
   - **Prevention**: Consider upgrading to HuggingFace Pro

3. **"Firebase initialization error"**
   - Check that FIREBASE_PRIVATE_KEY has proper line breaks
   - Ensure all Firebase environment variables are set
   - Verify project ID matches your Firebase project

4. **"Build failed on Vercel"**
   - Check build logs for specific errors
   - Ensure all dependencies are in package.json
   - Verify Node.js version compatibility

5. **"Domain not accessible"**
   - DNS changes take 24-48 hours to propagate globally
   - Use [DNS Checker](https://dnschecker.org/) to verify records
   - Check SSL certificate status in Vercel

### Quick Fixes:

\`\`\`bash
# Test HuggingFace API directly
curl -H "Authorization: Bearer your_huggingface_token_here" \
  -H "Content-Type: application/json" \
  -d '{"inputs": "Hello, how are you?", "parameters": {"max_length": 100}}' \
  https://api-inference.huggingface.co/models/openai/gpt-oss-20b

# Check Firebase connection
node -e "console.log(process.env.FIREBASE_PROJECT_ID)"

# Clear build cache if needed
npm run build:client
\`\`\`

## 📊 Free Tier Limits

### Vercel Free Tier:
- ✅ **100GB** bandwidth per month
- ✅ **100** serverless function invocations per day
- ✅ **Unlimited** static file hosting
- ✅ **Custom domains** included

### Firebase Free Tier:
- ✅ **1GB** storage
- ✅ **50,000** reads per day
- ✅ **20,000** writes per day
- ✅ **10GB** bandwidth per month

### HuggingFace Free Tier:
- ✅ **Rate limited** but functional
- ⚠️ **Slower responses** during peak times
- ⚠️ **Model warm-up** delays on first request
- ⚠️ **Queue delays** for popular models like GPT-OSS-20B

## 🚀 Performance Optimization

### For GPT-OSS-20B:
1. **Keep the model warm** - Send a test request every 10 minutes
2. **Optimize prompts** - Shorter prompts = faster responses
3. **Use caching** - Cache common responses
4. **Monitor usage** - Track response times and errors

### Upgrade Paths:
- **HuggingFace Pro**: $9/month for faster inference
- **Vercel Pro**: $20/month for higher limits
- **Firebase Blaze**: Pay-as-you-go for scaling

## 🎉 Success!

Your GeevaAI app is now live at **https://geevavai.com** with the powerful GPT-OSS-20B model!

### Key Features:
✅ **Advanced AI** with 20B parameters  
✅ **Firebase database** for reliable storage  
✅ **Modern UI** with minimalist design  
✅ **Mobile responsive** across all devices  
✅ **Secure authentication** and sessions  
✅ **Real-time chat** with conversation history  

### Next Steps:
1. **Test thoroughly** on different devices
2. **Monitor performance** in dashboards
3. **Gather user feedback** for improvements
4. **Scale up** when you outgrow free tiers

Happy deploying! 🚀✨
