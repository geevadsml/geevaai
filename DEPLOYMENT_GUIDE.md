# 🚀 GeevaAI Deployment Guide

This guide will help you deploy your GeevaAI application to production.

## 📋 Prerequisites

1. **Git Installation**
   - Download from: https://git-scm.com/download/win
   - Or use: `winget install --id Git.Git -e --source winget`

2. **Node.js** (v18 or higher)
   - Download from: https://nodejs.org/

3. **GitHub Account** (for code hosting)
   - Create at: https://github.com

## 🔧 Step 1: Git Setup

### Option A: Use the Setup Script
```powershell
# Run the deployment setup script
.\deploy-setup.ps1
```

### Option B: Manual Setup
```bash
# Initialize Git repository
git init

# Configure Git (replace with your details)
git config user.name "Your Name"
git config user.email "your.email@example.com"

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: GeevaAI with Firebase setup"
```

## 📦 Step 2: Create Remote Repository

### GitHub Repository Setup
1. Go to https://github.com
2. Click "New repository"
3. Name it: `geevaai`
4. Make it **Public** (for free hosting)
5. Don't initialize with README (we already have one)
6. Click "Create repository"

### Connect Local to Remote
```bash
# Add remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/geevaai.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## 🌐 Step 3: Choose Deployment Platform

### Option A: Vercel (Recommended for Next.js)

#### Setup Vercel
1. Go to https://vercel.com
2. Sign up with GitHub
3. Click "New Project"
4. Import your `geevaai` repository
5. Configure settings:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./` (root)
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
   - **Install Command**: `npm install`

#### Environment Variables
Add these in Vercel dashboard:
```
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY=your_firebase_private_key
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
```

#### Deploy
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Option B: Firebase Hosting

#### Setup Firebase
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase (if not already done)
firebase init hosting

# Deploy
firebase deploy
```

### Option C: Railway

#### Setup Railway
1. Go to https://railway.app
2. Sign up with GitHub
3. Click "New Project"
4. Select "Deploy from GitHub repo"
5. Choose your `geevaai` repository
6. Configure environment variables
7. Deploy

### Option D: Render

#### Setup Render
1. Go to https://render.com
2. Sign up with GitHub
3. Click "New Web Service"
4. Connect your `geevaai` repository
5. Configure:
   - **Name**: geevaai
   - **Environment**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
6. Add environment variables
7. Deploy

## 🔐 Step 4: Environment Variables

Create a `.env` file in your project root:

```env
# Firebase Configuration
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY=your_firebase_private_key
FIREBASE_CLIENT_EMAIL=your_firebase_client_email

# Server Configuration
PORT=3000
NODE_ENV=production

# AI Service Configuration
HF_TOKEN=your_huggingface_token_here
AI_SERVICE_URL=https://api-inference.huggingface.co/v1
AI_MODEL=openai/gpt-oss-20b

# Session Configuration
SESSION_SECRET=your_session_secret_here

# CORS Configuration
CORS_ORIGIN=https://your-domain.vercel.app
```

## 🚀 Step 5: Automated Deployment Script

Create a deployment script:

```bash
#!/bin/bash
# deploy.sh

echo "🚀 Starting GeevaAI Deployment..."

# Check if Git is clean
if [ -n "$(git status --porcelain)" ]; then
    echo "❌ Git working directory is not clean. Please commit changes first."
    exit 1
fi

# Pull latest changes
echo "📥 Pulling latest changes..."
git pull origin main

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build the project
echo "🔨 Building project..."
npm run build

# Run tests
echo "🧪 Running tests..."
npm run test:firebase

# Push to GitHub
echo "📤 Pushing to GitHub..."
git push origin main

echo "✅ Deployment completed!"
echo "🌐 Your app should be live at: https://your-domain.vercel.app"
```

## 🔄 Step 6: Continuous Deployment

### GitHub Actions (Optional)
Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm run test:firebase
    
    - name: Build
      run: npm run build
    
    - name: Deploy to Vercel
      uses: amondnet/vercel-action@v25
      with:
        vercel-token: ${{ secrets.VERCEL_TOKEN }}
        vercel-org-id: ${{ secrets.ORG_ID }}
        vercel-project-id: ${{ secrets.PROJECT_ID }}
        vercel-args: '--prod'
```

## 🧪 Step 7: Testing Deployment

### Test Your Deployment
1. **Frontend**: Visit your deployed URL
2. **Backend**: Test API endpoints
3. **Firebase**: Verify Firestore connection
4. **Authentication**: Test login/signup

### Health Check Endpoints
```bash
# Test server health
curl https://your-domain.vercel.app/api/health

# Test Firebase connection
curl https://your-domain.vercel.app/api/firebase/health
```

## 🔧 Troubleshooting

### Common Issues

#### 1. Build Failures
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

#### 2. Environment Variables
- Ensure all required env vars are set in deployment platform
- Check for typos in variable names
- Verify Firebase credentials are correct

#### 3. Firebase Connection
```bash
# Test Firebase locally
npm run test:firebase
```

#### 4. CORS Issues
- Update CORS_ORIGIN in environment variables
- Ensure frontend and backend URLs match

## 📊 Monitoring

### Add Monitoring (Optional)
```bash
# Install monitoring tools
npm install @sentry/nextjs

# Configure Sentry for error tracking
```

## 🔒 Security Checklist

- [ ] Environment variables are set
- [ ] Firebase security rules are configured
- [ ] CORS is properly configured
- [ ] HTTPS is enabled
- [ ] API keys are secured
- [ ] Rate limiting is implemented

## 📈 Performance Optimization

### Production Optimizations
1. **Image Optimization**: Use Next.js Image component
2. **Code Splitting**: Implement dynamic imports
3. **Caching**: Configure CDN caching
4. **Database**: Optimize Firestore queries

## 🎉 Success!

Your GeevaAI application is now deployed and live! 

### Next Steps:
1. Set up custom domain (optional)
2. Configure monitoring and analytics
3. Set up backup strategies
4. Plan for scaling

### Useful Commands:
```bash
# Check deployment status
vercel ls

# View logs
vercel logs

# Rollback deployment
vercel rollback

# Update environment variables
vercel env add
```

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section
2. Review deployment platform logs
3. Test locally with `npm run dev`
4. Check Firebase console for errors

---

**Happy Deploying! 🚀**
