'use client';

import { useState, useEffect } from 'react';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useLocation } from '@/context/LocationContext';
import { useAuth } from '@/context/AuthContext';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import {
  AlertCircle,
  Loader2,
  MapPin,
  Clock,
  ShieldAlert,
  CheckCircle2,
  Trash2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

// Get Firebase ID token for authenticated API calls
async function getFirebaseToken(): Promise<string | null> {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) return null;
    return await currentUser.getIdToken();
  } catch {
    return null;
  }
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const STORAGE_KEY = 'saferoute_my_reports';

interface StoredReport {
  id: string;
  reason: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  latitude: number;
  longitude: number;
  submittedAt: string;
  address?: string;
}

const SEVERITY_STYLES: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  low:    { label: 'Low',    bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-400', dot: 'bg-emerald-500' },
  medium: { label: 'Medium', bg: 'bg-amber-100 dark:bg-amber-900/30',     text: 'text-amber-700 dark:text-amber-400',     dot: 'bg-amber-500'   },
  high:   { label: 'High',   bg: 'bg-red-100 dark:bg-red-900/30',         text: 'text-red-700 dark:text-red-400',         dot: 'bg-red-500'     },
};

const CATEGORY_OPTIONS = [
  'Poor lighting',
  'Isolated / deserted area',
  'Harassment reported',
  'Suspicious activity',
  'Road / footpath blocked',
  'Unsafe for women at night',
  'Theft / chain snatching reported',
  'Other',
];

function timeAgo(dateString: string): string {
  const diff = Date.now() - new Date(dateString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function ReportPage() {
  const { latitude, longitude } = useGeolocation();
  const { addDangerZone } = useLocation();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [myReports, setMyReports] = useState<StoredReport[]>([]);
  const [showReports, setShowReports] = useState(true);
  const [formData, setFormData] = useState({
    reason: '',
    customReason: '',
    description: '',
    severity: 'medium' as 'low' | 'medium' | 'high',
  });

  // Load from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setMyReports(JSON.parse(saved));
    } catch {}
  }, []);

  const saveReports = (reports: StoredReport[]) => {
    setMyReports(reports);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(reports)); } catch {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!latitude || !longitude) {
        toast.error('Location is required to submit a report');
        return;
      }

      const finalReason = formData.reason === 'Other' ? formData.customReason : formData.reason;

      if (!finalReason.trim()) {
        toast.error('Please select or describe the issue');
        return;
      }

      // ── 1. Save to MySQL via backend API ─────────────────────────────
      let backendId: string | null = null;
      try {
        const token = await getFirebaseToken();
        if (token) {
          const formPayload = new FormData();
          formPayload.append('latitude',    String(latitude));
          formPayload.append('longitude',   String(longitude));
          formPayload.append('description', `${finalReason}${formData.description ? ' — ' + formData.description : ''}`);
          formPayload.append('severity',    formData.severity);

          const res = await fetch(`${API_URL}/report/create`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
            body: formPayload,
          });

          if (res.ok) {
            const json = await res.json();
            backendId = String(json.report_id);
          } else {
            console.warn('[Report] Backend save failed:', res.status);
          }
        }
      } catch (apiErr) {
        // Backend unreachable — still save locally so user doesn't lose their report
        console.warn('[Report] Backend unreachable, saving locally only:', apiErr);
      }

      // ── 2. Add to Firestore (shared with ALL users in real-time) ────────────────
      await addDangerZone({
        latitude,
        longitude,
        radius:    300,
        severity:  formData.severity,
        reason:    finalReason,
        reports:   1,
      });

      // ── 3. Save to localStorage (My Reports history) ────────────────────────
      const localId = backendId ?? `local_${Date.now()}`;
      const newReport: StoredReport = {
        id:          localId,
        reason:      finalReason,
        description: formData.description,
        severity:    formData.severity,
        latitude,
        longitude,
        submittedAt: new Date().toISOString(),
      };

      const updated = [newReport, ...myReports];
      saveReports(updated);

      setFormData({ reason: '', customReason: '', description: '', severity: 'medium' });
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);

      toast.success('✅ Report submitted! Visible to all users on the map.');
    } catch (err) {
      console.error('Report submission failed:', err);
      toast.error('Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    // Remove from local state & cache immediately
    const updated = myReports.filter((r) => r.id !== id);
    saveReports(updated);

    // Try to delete from backend if it's a real backend ID (not local_xxx)
    if (!id.startsWith('local_')) {
      try {
        const token = await getFirebaseToken();
        if (token) {
          await fetch(`${API_URL}/report/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
          });
        }
      } catch {
        // silent — already removed locally
      }
    }

    toast.success('Report removed');
  };

  const selectedSeverityStyle = SEVERITY_STYLES[formData.severity];

  return (
    <div className="bg-background">
      <div className="page-container">

        {/* ── Page header ── */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="flex items-center gap-3 mb-1">
            <div className="bg-red-100 dark:bg-red-900/30 p-2 rounded-xl">
              <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">Report Unsafe Area</h1>
          </div>
          <p className="text-muted-foreground text-sm ml-12">
            Help the community by flagging areas that need attention
          </p>
        </motion.div>

        {/* ── Form Card ── */}
        <motion.div
          className="glass-card p-6 mb-6"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          {/* Location status */}
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl mb-5 text-sm font-medium ${
              latitude && longitude
                ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50'
                : 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50'
            }`}
          >
            <MapPin className="w-4 h-4 flex-shrink-0" />
            {latitude && longitude
              ? `Location captured: ${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`
              : 'Acquiring GPS location…'}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Issue category */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                What is the issue? <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORY_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setFormData({ ...formData, reason: opt })}
                    className={`text-left px-3 py-2 rounded-lg text-sm border transition-all ${
                      formData.reason === opt
                        ? 'bg-accent/10 border-accent text-accent font-semibold'
                        : 'bg-secondary/50 border-border text-muted-foreground hover:border-accent/50 hover:text-foreground'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {/* Custom input if 'Other' selected */}
              <AnimatePresence>
                {formData.reason === 'Other' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-2 overflow-hidden"
                  >
                    <input
                      type="text"
                      placeholder="Describe the issue…"
                      value={formData.customReason}
                      onChange={(e) => setFormData({ ...formData, customReason: e.target.value })}
                      className="sr-input"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                Additional details <span className="text-muted-foreground font-normal">(optional)</span>
              </label>
              <textarea
                placeholder="Provide more context about the situation…"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="sr-input resize-none"
              />
            </div>

            {/* Severity */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Severity Level</label>
              <div className="flex gap-2">
                {(['low', 'medium', 'high'] as const).map((level) => {
                  const s = SEVERITY_STYLES[level];
                  const active = formData.severity === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setFormData({ ...formData, severity: level })}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all ${
                        active
                          ? `${s.bg} ${s.text} border-current`
                          : 'bg-secondary/50 border-border text-muted-foreground hover:border-accent/30'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${active ? s.dot : 'bg-muted-foreground'}`} />
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              disabled={loading || !latitude || !longitude}
              className="w-full h-12 bg-accent hover:bg-accent/90 text-white font-semibold rounded-xl text-sm"
            >
              {submitted ? (
                <><CheckCircle2 className="w-4 h-4 mr-2" /> Submitted!</>
              ) : loading ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting…</>
              ) : (
                'Submit Report'
              )}
            </Button>
          </form>
        </motion.div>

        {/* ── My Reports ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.12 }}
        >
          <button
            onClick={() => setShowReports(!showReports)}
            className="flex items-center justify-between w-full mb-3 group"
          >
            <span className="section-header">
              My Reports ({myReports.length})
            </span>
            {showReports
              ? <ChevronUp className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              : <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
            }
          </button>

          <AnimatePresence>
            {showReports && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                {myReports.length === 0 ? (
                  <div className="glass-card p-8 text-center text-muted-foreground text-sm">
                    <AlertCircle className="w-8 h-8 mx-auto mb-3 opacity-40" />
                    No reports submitted yet. Help keep others safe!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {myReports.map((report, i) => {
                      const s = SEVERITY_STYLES[report.severity];
                      return (
                        <motion.div
                          key={report.id}
                          className="glass-card p-4 flex items-start gap-4"
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.25, delay: i * 0.05 }}
                        >
                          <div className={`mt-1 w-2.5 h-2.5 rounded-full flex-shrink-0 ${s.dot}`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold text-foreground text-sm leading-tight">{report.reason}</p>
                              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold flex-shrink-0 ${s.bg} ${s.text}`}>
                                {s.label}
                              </span>
                            </div>
                            {report.description && (
                              <p className="text-muted-foreground text-xs mt-1 line-clamp-2">{report.description}</p>
                            )}
                            <div className="flex items-center gap-3 mt-2">
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <MapPin className="w-3 h-3" />
                                {report.latitude.toFixed(4)}°, {report.longitude.toFixed(4)}°
                              </span>
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Clock className="w-3 h-3" />
                                {timeAgo(report.submittedAt)}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => handleDelete(report.id)}
                            className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── Privacy info ── */}
        <motion.div
          className="mt-6 rounded-2xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="font-semibold text-blue-700 dark:text-blue-400 text-sm mb-2">Your Privacy Matters</h3>
          <ul className="text-xs text-blue-600 dark:text-blue-400 space-y-1.5">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5" /> Your identity is never shared in community reports</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5" /> Reports are shown anonymously on the map</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5" /> All data is encrypted and stored securely</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5" /> False or abusive reports may be reviewed</li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
}
