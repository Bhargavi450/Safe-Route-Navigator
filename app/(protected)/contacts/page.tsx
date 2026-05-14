'use client';

import { useState } from 'react';
import { useContacts, Contact } from '@/hooks/useContacts';
import { Button } from '@/components/ui/button';
import {
  Trash2,
  Plus,
  Phone,
  MessageSquare,
  Shield,
  User,
  X,
  Pencil,
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

export default function ContactsPage() {
  const { contacts, addContact, updateContact, deleteContact, loading } = useContacts();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      toast.error('Name and phone number are required');
      return;
    }
    if (contacts.length >= 5 && !editingId) {
      toast.error('Maximum 5 emergency contacts allowed');
      return;
    }
    try {
      if (editingId) {
        updateContact(editingId, formData);
        toast.success('Contact updated');
        setEditingId(null);
      } else {
        addContact(formData);
        toast.success('Contact added');
      }
      setFormData({ name: '', phone: '', email: '' });
      setShowForm(false);
    } catch {
      toast.error('Failed to save contact');
    }
  };

  const handleEdit = (contact: Contact) => {
    setFormData({ name: contact.name, phone: contact.phone, email: contact.email });
    setEditingId(contact.id);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ name: '', phone: '', email: '' });
  };

  const handleDelete = (id: string) => {
    if (confirm('Remove this contact?')) {
      deleteContact(id);
      toast.success('Contact removed');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="page-container">

        {/* ── Header ── */}
        <motion.div
          className="mb-8 flex items-start justify-between"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="bg-accent/10 p-2 rounded-xl">
                <Shield className="w-5 h-5 text-accent" />
              </div>
              <h1 className="text-2xl font-bold text-foreground tracking-tight">Emergency Contacts</h1>
            </div>
            <p className="text-muted-foreground text-sm ml-12">
              Up to 5 trusted people who receive your SOS
            </p>
          </div>

          {contacts.length < 5 && !showForm && (
            <Button
              onClick={() => setShowForm(true)}
              size="sm"
              className="bg-accent hover:bg-accent/90 text-white rounded-xl font-semibold"
            >
              <Plus className="w-4 h-4 mr-1" /> Add
            </Button>
          )}
        </motion.div>

        {/* ── Add/Edit Form ── */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="overflow-hidden"
            >
              <div className="glass-card p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-bold text-foreground">
                    {editingId ? 'Edit Contact' : 'New Contact'}
                  </h2>
                  <button onClick={handleCancel} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      placeholder="Jane Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="sr-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Phone Number *</label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="sr-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Email</label>
                    <input
                      type="email"
                      placeholder="jane@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="sr-input"
                    />
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Button type="submit" className="flex-1 bg-accent hover:bg-accent/90 text-white rounded-xl font-semibold">
                      {editingId ? 'Update' : 'Add Contact'}
                    </Button>
                    <Button type="button" variant="outline" onClick={handleCancel} className="rounded-xl">
                      Cancel
                    </Button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Contacts list ── */}
        {contacts.length === 0 ? (
          <motion.div
            className="glass-card p-12 text-center"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="bg-secondary rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <User className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="font-semibold text-foreground mb-1">No contacts yet</p>
            <p className="text-muted-foreground text-sm mb-4">Add trusted people who can help in an emergency</p>
            <Button
              onClick={() => setShowForm(true)}
              className="bg-accent hover:bg-accent/90 text-white rounded-xl"
            >
              <Plus className="w-4 h-4 mr-2" /> Add First Contact
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {contacts.map((contact, i) => (
              <motion.div
                key={contact.id}
                className="glass-card p-4 flex items-center gap-4"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25, delay: i * 0.05 }}
              >
                {/* Avatar */}
                <div className="w-11 h-11 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-accent font-bold text-sm">
                    {contact.name.charAt(0).toUpperCase()}
                  </span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground text-sm truncate">{contact.name}</p>
                  <p className="text-muted-foreground text-xs font-mono mt-0.5">{contact.phone}</p>
                  {contact.email && (
                    <p className="text-muted-foreground text-xs truncate">{contact.email}</p>
                  )}
                </div>

                {/* Action buttons — native anchor tags for call/SMS */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <a
                    href={`tel:${contact.phone}`}
                    title="Call"
                    className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 hover:bg-emerald-200 dark:hover:bg-emerald-800/50 transition-colors no-underline"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                  <a
                    href={`sms:${contact.phone}?body=I%20need%20help%20urgently.%20Please%20check%20on%20me.`}
                    title="SMS"
                    className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-800/50 transition-colors no-underline"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => handleEdit(contact)}
                    title="Edit"
                    className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(contact.id)}
                    title="Remove"
                    className="w-9 h-9 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-500 hover:bg-red-200 dark:hover:bg-red-800/50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* ── Tips box ── */}
        <motion.div
          className="mt-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="font-semibold text-emerald-700 dark:text-emerald-400 text-sm mb-2 flex items-center gap-2">
            <Shield className="w-4 h-4" /> Emergency Contact Tips
          </h3>
          <ul className="text-xs text-emerald-700 dark:text-emerald-400 space-y-1.5">
            <li>✓ Add people you trust most — family, close friends</li>
            <li>✓ They receive your live GPS location when SOS is triggered</li>
            <li>✓ Make sure their numbers are saved with country code (+91…)</li>
            <li>✓ Keep contacts updated when numbers change</li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
}
