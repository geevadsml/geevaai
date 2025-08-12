import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Brain, ArrowRight, Sparkles, MessageCircle, Zap, Shield } from 'lucide-react';
import Login from "./login";
import Signup from "./signup";

export default function Landing() {
  const [authMode, setAuthMode] = useState<'landing' | 'login' | 'signup'>('landing');
  const [scrollY, setScrollY] = useState(0);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (authMode === 'login') {
    return <Login onSwitchToSignup={() => setAuthMode('signup')} />;
  }

  if (authMode === 'signup') {
    return <Signup onSwitchToLogin={() => setAuthMode('login')} />;
  }

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* Fixed Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-semibold text-black">GeevaAI</span>
          </div>
          <div className="flex items-center space-x-4">
            <Button 
              onClick={() => setAuthMode('login')}
              variant="ghost"
              className="text-gray-600 hover:text-black"
            >
              Sign In
            </Button>
            <Button 
              onClick={() => setAuthMode('signup')}
              className="bg-black text-white hover:bg-gray-800 rounded-full px-6"
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center" ref={heroRef}>
        <div 
          className="absolute inset-0 bg-gradient-to-b from-gray-50 to-white"
          style={{
            transform: `translateY(${scrollY * 0.5}px)`,
          }}
        />
        
        {/* Floating Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div 
            className="absolute top-1/4 left-1/4 w-2 h-2 bg-gray-300 rounded-full opacity-60"
            style={{
              transform: `translate(${scrollY * 0.2}px, ${scrollY * 0.1}px)`,
            }}
          />
          <div 
            className="absolute top-1/3 right-1/3 w-1 h-1 bg-gray-400 rounded-full opacity-40"
            style={{
              transform: `translate(${-scrollY * 0.15}px, ${scrollY * 0.2}px)`,
            }}
          />
          <div 
            className="absolute bottom-1/3 left-1/2 w-3 h-3 bg-gray-200 rounded-full opacity-50"
            style={{
              transform: `translate(${scrollY * 0.1}px, ${-scrollY * 0.1}px)`,
            }}
          />
        </div>

        <div className="relative z-10 text-center max-w-4xl mx-auto px-6">
          <div 
            className="mb-8"
            style={{
              transform: `translateY(${scrollY * 0.1}px)`,
            }}
          >
            <div className="w-24 h-24 bg-black rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl">
              <Brain className="w-12 h-12 text-white" />
            </div>
          </div>
          
          <h1 
            className="text-6xl md:text-8xl font-light text-black mb-6 leading-tight"
            style={{
              transform: `translateY(${scrollY * 0.05}px)`,
            }}
          >
              Geeva
              <br />
              <span className="font-normal">AI ✨</span>
            </h1>
          
          <p 
            className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed"
            style={{
              transform: `translateY(${scrollY * 0.03}px)`,
            }}
          >
              🚀 Advanced AI assistant developed by Geeva. Clean, intelligent, and beautifully simple.
          </p>
          
          <div 
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            style={{
              transform: `translateY(${scrollY * 0.02}px)`,
            }}
          >
            <Button 
              size="lg"
              onClick={() => setAuthMode('signup')}
              className="bg-black text-white hover:bg-gray-800 rounded-full px-8 py-4 text-lg font-medium group"
            >
              Start Conversation
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              onClick={() => setAuthMode('login')}
              className="border-gray-300 text-gray-700 hover:bg-gray-50 rounded-full px-8 py-4 text-lg"
            >
              Sign In
            </Button>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
          <div className="w-6 h-10 border-2 border-gray-300 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-gray-400 rounded-full mt-2 animate-bounce" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-light text-black mb-6">
              Designed for
              <br />
              <span className="font-normal">Intelligence</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Every detail crafted to enhance your AI experience
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-16">
            <div className="text-center group">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-black transition-colors duration-300">
                <MessageCircle className="w-8 h-8 text-gray-600 group-hover:text-white transition-colors duration-300" />
              </div>
              <h3 className="text-2xl font-light text-black mb-4">Natural Flow</h3>
              <p className="text-gray-600 leading-relaxed">
                Conversations that feel human, responses that understand context and nuance.
              </p>
            </div>

            <div className="text-center group">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-black transition-colors duration-300">
                <Shield className="w-8 h-8 text-gray-600 group-hover:text-white transition-colors duration-300" />
              </div>
              <h3 className="text-2xl font-light text-black mb-4">Privacy First</h3>
              <p className="text-gray-600 leading-relaxed">
                Your thoughts remain yours. Complete privacy and security by design.
              </p>
            </div>

            <div className="text-center group">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-black transition-colors duration-300">
                <Zap className="w-8 h-8 text-gray-600 group-hover:text-white transition-colors duration-300" />
              </div>
              <h3 className="text-2xl font-light text-black mb-4">Instant Response</h3>
              <p className="text-gray-600 leading-relaxed">
                Lightning-fast AI powered by cutting-edge open-source models.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 bg-gray-50">
        <div className="max-w-4xl mx-auto text-center px-6">
          <div className="mb-8">
            <Sparkles className="w-12 h-12 text-gray-400 mx-auto mb-6" />
          </div>
          <h2 className="text-4xl md:text-5xl font-light text-black mb-6">
            Ready to begin?
          </h2>
          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
            Join thousands who've discovered a better way to interact with AI.
          </p>
          <Button 
            size="lg"
            onClick={() => setAuthMode('signup')}
            className="bg-black text-white hover:bg-gray-800 rounded-full px-12 py-4 text-lg font-medium group"
          >
            Get Started Free
            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-6 h-6 bg-black rounded-full flex items-center justify-center">
              <Brain className="w-3 h-3 text-white" />
            </div>
            <span className="text-lg font-semibold text-black">GeevaAI</span>
          </div>
          <p className="text-gray-500 text-sm">
            © 2025 GeevaAI. Powered by open-source intelligence.
          </p>
        </div>
      </footer>
    </div>
  );
}
