# GeevaAI Quick Deployment Script
# This script will set up Git and prepare your project for deployment

param(
    [string]$GitHubUsername = "",
    [string]$DeployPlatform = "vercel"
)

Write-Host "🚀 GeevaAI Quick Deployment" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green

# Check if Git is installed
Write-Host "Checking Git installation..." -ForegroundColor Yellow
try {
    $gitVersion = git --version
    Write-Host "✅ Git is installed: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Git is not installed!" -ForegroundColor Red
    Write-Host "Please install Git from: https://git-scm.com/download/win" -ForegroundColor Yellow
    Write-Host "After installation, restart this script." -ForegroundColor Yellow
    exit 1
}

# Check if Node.js is installed
Write-Host "Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js is installed: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed!" -ForegroundColor Red
    Write-Host "Please install Node.js from: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Initialize Git repository if not already done
if (-not (Test-Path ".git")) {
    Write-Host "Initializing Git repository..." -ForegroundColor Yellow
    git init
    Write-Host "✅ Git repository initialized" -ForegroundColor Green
} else {
    Write-Host "✅ Git repository already exists" -ForegroundColor Green
}

# Create .gitignore if it doesn't exist
if (-not (Test-Path ".gitignore")) {
    Write-Host "Creating .gitignore file..." -ForegroundColor Yellow
    Copy-Item "deploy-setup.ps1" -Destination ".gitignore" -ErrorAction SilentlyContinue
    Write-Host "✅ .gitignore created" -ForegroundColor Green
}

# Configure Git user if not already configured
$userName = git config user.name
$userEmail = git config user.email

if (-not $userName -or -not $userEmail) {
    Write-Host "Configuring Git user..." -ForegroundColor Yellow
    $inputName = Read-Host "Enter your name for Git commits"
    $inputEmail = Read-Host "Enter your email for Git commits"
    
    git config user.name $inputName
    git config user.email $inputEmail
    Write-Host "✅ Git user configured" -ForegroundColor Green
}

# Add all files to Git
Write-Host "Adding files to Git..." -ForegroundColor Yellow
git add .
Write-Host "✅ Files added to Git" -ForegroundColor Green

# Check if there are changes to commit
$status = git status --porcelain
if ($status) {
    Write-Host "Committing changes..." -ForegroundColor Yellow
    git commit -m "Initial commit: GeevaAI with Firebase setup"
    Write-Host "✅ Changes committed" -ForegroundColor Green
} else {
    Write-Host "✅ No changes to commit" -ForegroundColor Green
}

# Set up remote repository
if (-not $GitHubUsername) {
    $GitHubUsername = Read-Host "Enter your GitHub username"
}

Write-Host "Setting up remote repository..." -ForegroundColor Yellow
Write-Host "Please create a new repository at: https://github.com/new" -ForegroundColor Cyan
Write-Host "Repository name: geevaai" -ForegroundColor Cyan
Write-Host "Make it Public" -ForegroundColor Cyan
Write-Host "Don't initialize with README" -ForegroundColor Cyan
Write-Host "Press Enter when you've created the repository..." -ForegroundColor Yellow
Read-Host

# Add remote origin
git remote add origin "https://github.com/$GitHubUsername/geevaai.git" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Remote repository added" -ForegroundColor Green
} else {
    Write-Host "⚠️ Remote repository might already exist" -ForegroundColor Yellow
}

# Push to GitHub
Write-Host "Pushing to GitHub..." -ForegroundColor Yellow
git branch -M main
git push -u origin main
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Code pushed to GitHub!" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to push to GitHub. Please check your repository URL." -ForegroundColor Red
    exit 1
}

# Install dependencies
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install
Write-Host "✅ Dependencies installed" -ForegroundColor Green

# Run Firebase tests
Write-Host "Testing Firebase connection..." -ForegroundColor Yellow
npm run test:firebase
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Firebase tests passed" -ForegroundColor Green
} else {
    Write-Host "⚠️ Firebase tests failed. Check your configuration." -ForegroundColor Yellow
}

# Deploy based on platform choice
switch ($DeployPlatform.ToLower()) {
    "vercel" {
        Write-Host "Setting up Vercel deployment..." -ForegroundColor Yellow
        Write-Host "Please install Vercel CLI: npm i -g vercel" -ForegroundColor Cyan
        Write-Host "Then run: vercel --prod" -ForegroundColor Cyan
    }
    "firebase" {
        Write-Host "Setting up Firebase deployment..." -ForegroundColor Yellow
        Write-Host "Please install Firebase CLI: npm i -g firebase-tools" -ForegroundColor Cyan
        Write-Host "Then run: firebase login && firebase deploy" -ForegroundColor Cyan
    }
    "railway" {
        Write-Host "Setting up Railway deployment..." -ForegroundColor Yellow
        Write-Host "Please visit: https://railway.app" -ForegroundColor Cyan
        Write-Host "Connect your GitHub repository and deploy" -ForegroundColor Cyan
    }
    "render" {
        Write-Host "Setting up Render deployment..." -ForegroundColor Yellow
        Write-Host "Please visit: https://render.com" -ForegroundColor Cyan
        Write-Host "Connect your GitHub repository and deploy" -ForegroundColor Cyan
    }
    default {
        Write-Host "Please choose a deployment platform:" -ForegroundColor Yellow
        Write-Host "1. Vercel (recommended for Next.js)" -ForegroundColor Cyan
        Write-Host "2. Firebase Hosting" -ForegroundColor Cyan
        Write-Host "3. Railway" -ForegroundColor Cyan
        Write-Host "4. Render" -ForegroundColor Cyan
    }
}

Write-Host ""
Write-Host "🎉 Setup completed!" -ForegroundColor Green
Write-Host "Your repository is available at: https://github.com/$GitHubUsername/geevaai" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Set up environment variables in your deployment platform" -ForegroundColor White
Write-Host "2. Deploy your application" -ForegroundColor White
Write-Host "3. Test your deployment" -ForegroundColor White
Write-Host ""
Write-Host "For detailed instructions, see: DEPLOYMENT_GUIDE.md" -ForegroundColor Cyan
