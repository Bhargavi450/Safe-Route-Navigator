'use client';

import { DEFAULT_EMERGENCY_CONTACTS, callEmergency, sendSMS } from '@/utils/emergency-contacts';
import { Button } from '@/components/ui/button';
import { Phone, MessageSquare } from 'lucide-react';

export default function EmergencyPage() {
  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Emergency Contacts</h1>
          <p className="text-muted-foreground">Quick access to national emergency numbers</p>
        </div>

        {/* Emergency Numbers */}
        <div className="space-y-3 mb-8">
          {DEFAULT_EMERGENCY_CONTACTS.map((contact) => (
            <div
              key={contact.id}
              className="bg-card border border-border rounded-lg p-4 flex items-center justify-between"
            >
              <div className="flex-1">
                <h3 className="font-semibold text-foreground">{contact.name}</h3>
                <p className="text-sm text-accent font-bold">{contact.number}</p>
                <p className="text-xs text-muted-foreground mt-1">{contact.description}</p>
              </div>

              <div className="flex gap-2 ml-4">
                <Button
                  onClick={() => callEmergency(contact.number)}
                  size="sm"
                  className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
                >
                  <Phone className="w-4 h-4" />
                  Call
                </Button>
                <Button
                  onClick={() =>
                    sendSMS(
                      contact.number,
                      'I need help urgently. Please send assistance. My location: [Share via SafeRoute]'
                    )
                  }
                  size="sm"
                  variant="outline"
                  className="border-blue-700/50 text-blue-300 hover:bg-blue-600/10"
                >
                  <MessageSquare className="w-4 h-4" />
                  SMS
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Safety Tips */}
        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">When to Call</h2>
          <div className="space-y-3 text-sm text-muted-foreground">
            <div>
              <p className="font-semibold text-accent mb-1">Police (100)</p>
              <p>For crimes, harassment, assault, or any immediate threat to safety</p>
            </div>
            <div>
              <p className="font-semibold text-accent mb-1">Women Helpline (1091)</p>
              <p>24/7 support for women in distress or facing violence</p>
            </div>
            <div>
              <p className="font-semibold text-accent mb-1">Emergency Services (108)</p>
              <p>For medical emergencies, accidents, or disaster situations</p>
            </div>
          </div>
        </div>

        {/* Safety Resources */}
        <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-blue-300 mb-4">Stay Safe Online</h2>
          <ul className="text-sm text-blue-300 space-y-2">
            <li>✓ Always verify the legitimacy of calls/messages</li>
            <li>✓ Don&apos;t share personal details with strangers</li>
            <li>✓ Keep emergency contacts regularly updated</li>
            <li>✓ Test your SOS feature periodically</li>
            <li>✓ Make sure location sharing is enabled for emergencies</li>
            <li>✓ Save this app icon for quick access</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
