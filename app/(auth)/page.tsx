'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  MapPin,
  Phone,
  Shield,
  Navigation,
  Users,
  FileWarning,
  Zap,
  Route,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ThemeToggle } from '@/components/theme-toggle';

const features = [
  {
    icon: <MapPin className="w-6 h-6" />,
    title: 'Smart Safe Routes',
    description:
      'ML-powered navigation compares existing Google Maps routes to find the safest and shortest path — saving you time while keeping you protected.',
    color: 'text-blue-500',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
  },
  {
    icon: <AlertCircle className="w-6 h-6" />,
    title: 'Emergency SOS',
    description:
      'Press the SOS button or click the volume button 3 times — your location is instantly shared with trusted contacts and police is called automatically.',
    color: 'text-red-500',
    bg: 'bg-red-50 dark:bg-red-950/40',
  },
  {
    icon: <Phone className="w-6 h-6" />,
    title: 'Trusted Contacts',
    description:
      'Add family & friends as trusted contacts. When you tap SOS, they receive your live location immediately.',
    color: 'text-green-500',
    bg: 'bg-green-50 dark:bg-green-950/40',
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: 'Danger Path Alerts',
    description:
      'Community-reported danger zones are overlaid on your map. Easily add a path where you felt unsafe so others can avoid it.',
    color: 'text-orange-500',
    bg: 'bg-orange-50 dark:bg-orange-950/40',
  },
  {
    icon: <FileWarning className="w-6 h-6" />,
    title: 'Report Affected Area',
    description:
      'Report misactivity in your area. Our dashboard shows all reported zones with options to view the safest alternative paths nearby.',
    color: 'text-purple-500',
    bg: 'bg-purple-50 dark:bg-purple-950/40',
  },
  {
    icon: <Navigation className="w-6 h-6" />,
    title: 'Maps Built-in',
    description:
      'Fully integrated mapping with real-time location tracking, nearest police station finder, and nearest hospital finder — all in one tap.',
    color: 'text-teal-500',
    bg: 'bg-teal-50 dark:bg-teal-950/40',
  },
];

export default function SplashPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Navbar matching the screenshot style */}
      <nav className="w-full flex items-center justify-between px-6 py-4 border-b border-border/10">
        <div className="flex items-center gap-2">
          <div className="bg-accent rounded-lg p-1.5">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">SafeRoute</span>
        </div>

        {/* Center Links (Desktop) */}
        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-muted-foreground">
          <a href="#features" className="hover:text-foreground transition-colors">Features</a>
          <a href="#about" className="hover:text-foreground transition-colors">About</a>
          <Link href="/emergency-login" className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-red-500/50 text-red-500 hover:bg-red-500/10 transition-colors">
            <AlertCircle className="w-4 h-4" />
            Emergency SOS
          </Link>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-secondary/50 rounded-full px-1 py-1">
            <ThemeToggle />
          </div>
          <Link href="/login">
            <Button variant="outline" className="rounded-full px-6 font-semibold hidden sm:inline-flex border-border/50">
              Login
            </Button>
          </Link>
          <Link href="/signup">
            <Button className="rounded-full px-6 font-semibold bg-accent hover:bg-accent/90 text-white">
              Sign Up
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section exactly matching screenshot style */}
      <main className="flex-1 flex flex-col items-center pt-24 px-4 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-sm font-medium text-accent mb-8">
          <Shield className="w-4 h-4" />
          Advanced Women Safety Navigation
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 max-w-4xl leading-[1.1]">
          Stay Safe, <br />
          <span className="text-accent">Go Anywhere</span>
        </h1>

        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed">
          Real-time safe route navigation and emergency response — designed for women and public safety in the physical world.
        </p>

        <Link href="/login">
          <Button size="lg" className="rounded-full px-8 py-7 text-lg font-bold bg-accent hover:bg-accent/90 text-white transition-transform hover:scale-105 active:scale-95">
            Start Navigating Now
          </Button>
        </Link>
      </main>

      {/* Features & About sections below the fold */}
      <section id="features" className="w-full max-w-5xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold mb-4">Powerful Safety Features</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">Everything you need to navigate your city with confidence and security.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div key={i} className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
              <div className={`inline-flex p-3 rounded-xl mb-4 ${f.bg}`}>
                <span className={f.color}>{f.icon}</span>
              </div>
              <h3 className="font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="about" className="w-full max-w-4xl mx-auto px-6 py-16 mb-24 border-t border-border/10">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">How It Works</h2>
          <p className="text-muted-foreground">SafeRoute combines intelligent navigation, community reporting, and instant emergency response.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {[
            { step: '01', title: 'Smart Routing', text: 'Enter your destination. SafeRoute calculates the safest path using ML, avoiding known danger zones.' },
            { step: '02', title: 'Real-time Alerts', text: 'Community danger zones are overlaid on your map in real-time as you navigate.' },
            { step: '03', title: 'Instant SOS', text: 'In an emergency, press SOS to instantly notify trusted contacts and local authorities.' },
            { step: '04', title: 'Community Safety', text: 'Report unsafe areas to protect others and keep the community safety map updated.' },
          ].map(({ step, title, text }) => (
            <div key={step} className="flex gap-4 p-6 rounded-2xl bg-secondary/30 border border-border/50">
              <span className="flex-shrink-0 w-10 h-10 rounded-full bg-accent/10 text-accent font-bold flex items-center justify-center text-lg">
                {step}
              </span>
              <div>
                <h4 className="font-bold text-foreground mb-1">{title}</h4>
                <p className="text-muted-foreground text-sm leading-relaxed">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
