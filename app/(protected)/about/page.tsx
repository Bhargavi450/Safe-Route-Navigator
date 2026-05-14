'use client';

import { Heart, Shield, MapPin, AlertCircle } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-block bg-accent/10 border border-accent rounded-full p-4 mb-4">
            <AlertCircle className="w-8 h-8 text-accent" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-2">About SafeRoute</h1>
          <p className="text-xl text-muted-foreground">
            Empowering women and everyone with real-time safety solutions
          </p>
        </div>

        {/* Mission */}
        <section className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-2xl font-bold text-foreground mb-3 flex items-center gap-2">
            <Heart className="w-6 h-6 text-accent" />
            Our Mission
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            SafeRoute is dedicated to creating a safer world by providing real-time navigation
            and emergency response tools. We believe everyone deserves to move freely without
            fear, and technology should empower, not restrict. Our platform combines community
            intelligence, emergency assistance, and trusted contact integration to create a
            comprehensive safety ecosystem.
          </p>
        </section>

        {/* Features */}
        <section className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
            <Shield className="w-6 h-6 text-accent" />
            Key Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-primary/10 rounded-lg">
              <h3 className="font-semibold text-foreground mb-2">Real-time Maps</h3>
              <p className="text-sm text-muted-foreground">
                Live location tracking with danger zone overlays and community reports
              </p>
            </div>
            <div className="p-4 bg-primary/10 rounded-lg">
              <h3 className="font-semibold text-foreground mb-2">One-Touch SOS</h3>
              <p className="text-sm text-muted-foreground">
                Emergency button with countdown, location sharing, and instant alerts
              </p>
            </div>
            <div className="p-4 bg-primary/10 rounded-lg">
              <h3 className="font-semibold text-foreground mb-2">Safe Routes</h3>
              <p className="text-sm text-muted-foreground">
                Toggle between shortest and safest paths based on real-time data
              </p>
            </div>
            <div className="p-4 bg-primary/10 rounded-lg">
              <h3 className="font-semibold text-foreground mb-2">Community Reports</h3>
              <p className="text-sm text-muted-foreground">
                Report unsafe areas and help protect others in your community
              </p>
            </div>
            <div className="p-4 bg-primary/10 rounded-lg">
              <h3 className="font-semibold text-foreground mb-2">Trusted Contacts</h3>
              <p className="text-sm text-muted-foreground">
                Store 5 trusted contacts for instant communication during emergencies
              </p>
            </div>
            <div className="p-4 bg-primary/10 rounded-lg">
              <h3 className="font-semibold text-foreground mb-2">Emergency Directory</h3>
              <p className="text-sm text-muted-foreground">
                Quick access to local and national emergency numbers with one-tap calling
              </p>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
            <MapPin className="w-6 h-6 text-accent" />
            How It Works
          </h2>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Create Your Account</h3>
                <p className="text-sm text-muted-foreground">
                  Sign up with your email and create a secure account
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Add Trusted Contacts</h3>
                <p className="text-sm text-muted-foreground">
                  Save up to 5 emergency contacts (family, friends, etc.)
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Enable Location</h3>
                <p className="text-sm text-muted-foreground">
                  Grant location permission for real-time route safety assessment
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center font-bold">
                4
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Navigate Safely</h3>
                <p className="text-sm text-muted-foreground">
                  Use the dashboard to view safe routes and report unsafe areas
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center font-bold">
                5
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Emergency Ready</h3>
                <p className="text-sm text-muted-foreground">
                  Press SOS button or triple-press volume button to trigger emergency mode
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Privacy & Security */}
        <section className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-2xl font-bold text-foreground mb-4">Privacy & Security</h2>
          <div className="space-y-3 text-muted-foreground text-sm">
            <p>
              ✓ <strong>End-to-End Encryption:</strong> All location data is encrypted during
              transmission
            </p>
            <p>
              ✓ <strong>No Tracking Without Consent:</strong> Location sharing is always under
              your control
            </p>
            <p>
              ✓ <strong>Anonymous Reports:</strong> Community reports don&apos;t reveal your
              identity
            </p>
            <p>
              ✓ <strong>Secure Authentication:</strong> Industry-standard security protocols
            </p>
            <p>
              ✓ <strong>Regular Audits:</strong> Security is regularly tested and updated
            </p>
          </div>
        </section>

        {/* Support */}
        <section className="bg-green-900/20 border border-green-700/50 rounded-lg p-6 text-center">
          <h2 className="text-xl font-bold text-green-300 mb-3">Need Help?</h2>
          <p className="text-green-300 mb-4">
            If you have questions, feedback, or need support, reach out to us
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <a
              href="mailto:support@safeRoute.local"
              className="px-4 py-2 bg-accent text-white rounded-lg hover:bg-danger-red-dark transition-colors"
            >
              Email Support
            </a>
            <a
              href="#"
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-navyLight transition-colors"
            >
              FAQ
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
