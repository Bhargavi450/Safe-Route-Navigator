import { useState, useEffect, useCallback } from 'react';

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
}

interface UseContactsReturn {
  contacts: Contact[];
  addContact: (contact: Omit<Contact, 'id'>) => void;
  updateContact: (id: string, contact: Omit<Contact, 'id'>) => void;
  deleteContact: (id: string) => void;
  loading: boolean;
}

const STORAGE_KEY = 'safeRoute_contacts';
const MAX_CONTACTS = 5;

export function useContacts(): UseContactsReturn {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);

  // Load contacts from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setContacts(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading contacts:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Save contacts to localStorage whenever they change
  useEffect(() => {
    if (!loading) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
      } catch (error) {
        console.error('Error saving contacts:', error);
      }
    }
  }, [contacts, loading]);

  const addContact = useCallback(
    (contact: Omit<Contact, 'id'>) => {
      if (contacts.length >= MAX_CONTACTS) {
        console.warn(`Maximum ${MAX_CONTACTS} contacts allowed`);
        return;
      }

      const newContact: Contact = {
        ...contact,
        id: Math.random().toString(36).substr(2, 9),
      };

      setContacts((prev) => [...prev, newContact]);
    },
    [contacts.length]
  );

  const updateContact = useCallback((id: string, contact: Omit<Contact, 'id'>) => {
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...contact } : c))
    );
  }, []);

  const deleteContact = useCallback((id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return {
    contacts,
    addContact,
    updateContact,
    deleteContact,
    loading,
  };
}
