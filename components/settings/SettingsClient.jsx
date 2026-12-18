'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, LogOut, Monitor, Moon, Save, ShieldCheck, Sun, Trash2, UserX } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { SUPPORTED_LANGUAGES } from '@/config/limits';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function SettingsClient({ initialProfile, usage }) {
  const router = useRouter();
  const { signOut, setProfile } = useAuth();
  const { theme, setTheme } = useTheme();

  const [fullName, setFullName] = useState(initialProfile?.full_name || '');
  const [preferredLanguage, setPreferredLanguage] = useState(initialProfile?.preferred_language || 'English');
  const [defaultDuration, setDefaultDuration] = useState(initialProfile?.default_session_duration || 15);
  const [transcriptConsent, setTranscriptConsent] = useState(Boolean(initialProfile?.transcript_consent));

  const [saving, setSaving] = useState(false);
  const [clearHistoryOpen, setClearHistoryOpen] = useState(false);
  const [clearingHistory, setClearingHistory] = useState(false);
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const initials = (fullName || 'U')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'U';

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName.trim(),
          preferred_language: preferredLanguage,
          default_session_duration: Number(defaultDuration),
          theme,
          transcript_consent: transcriptConsent,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to save settings.');
      setProfile(data.profile);
      toast.success('Preferences saved');
      router.refresh();
    } catch (err) {
      toast.error(err?.message || 'Unable to save preferences.');
    } finally {
      setSaving(false);
    }
  };

  const handleThemeSelect = async (nextTheme) => {
    setTheme(nextTheme);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme: nextTheme }),
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
      }
    } catch {
      // Local persistence already updated
    }
  };

  const handleClearHistory = async () => {
    setClearingHistory(true);
    try {
      const res = await fetch('/api/history', { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to clear history.');
      toast.success('All conversation history permanently deleted');
      setClearHistoryOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(err?.message || 'Unable to delete history.');
    } finally {
      setClearingHistory(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    try {
      const res = await fetch('/api/account', { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to delete account.');
      toast.success(data.message || 'Account deleted');
      setDeleteAccountOpen(false);
      router.push('/');
      router.refresh();
    } catch (err) {
      toast.error(err?.message || 'Unable to delete account.');
      setDeletingAccount(false);
    }
  };

  const sessionsPct = usage ? Math.round((usage.sessionsToday / Math.max(1, usage.dailyMaxSessions)) * 100) : 0;
  const minutesPct = usage ? Math.round((usage.minutesToday / Math.max(1, usage.dailyMaxMinutes)) * 100) : 0;

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-14">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-500">
            Account &amp; Controls
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Settings</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Manage your profile, voice session defaults, appearance, privacy consent, and data controls.
          </p>
        </div>

        <Button type="button" variant="outline" onClick={signOut} className="w-fit rounded-xl">
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>

      {/* Profile + Learning Defaults */}
      <form onSubmit={handleSavePreferences}>
        <Card className="glass-panel">
          <CardHeader>
            <CardTitle>Profile &amp; Learning Preferences</CardTitle>
            <CardDescription>Customize how MentorAI addresses you and defaults new tutors.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar
                src={initialProfile?.avatar_url}
                alt={fullName}
                fallback={initials}
                className="h-14 w-14 text-base"
              />
              <div className="min-w-0">
                <p className="truncate font-semibold">{fullName || 'Learner'}</p>
                <p className="truncate text-xs text-[var(--text-muted)]">{initialProfile?.email}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="settings-name">Display Name</Label>
                <Input
                  id="settings-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Preferred Teaching Language</Label>
                <Select value={preferredLanguage} onValueChange={setPreferredLanguage}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="settings-duration">Default Session Duration (5–30 minutes)</Label>
                <Input
                  id="settings-duration"
                  type="number"
                  min={5}
                  max={30}
                  value={defaultDuration}
                  onChange={(e) => setDefaultDuration(Math.min(30, Math.max(5, Number(e.target.value) || 5)))}
                />
              </div>
            </div>

            {/* Theme Selection */}
            <div className="space-y-2">
              <Label>Theme Appearance</Label>
              <div className="grid max-w-md grid-cols-3 gap-2 sm:gap-2.5">
                {[
                  { id: 'dark', label: 'Dark', icon: Moon },
                  { id: 'light', label: 'Light', icon: Sun },
                  { id: 'system', label: 'System', icon: Monitor },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleThemeSelect(opt.id)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-medium transition cursor-pointer sm:gap-2 sm:text-sm ${
                        active
                          ? 'border-teal-500 bg-teal-500/15 text-teal-600 dark:text-teal-300'
                          : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Transcript Privacy Consent */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/45 p-4 space-y-3">
              <div className="flex items-start justify-between gap-3 sm:items-center sm:gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-teal-500" />
                    <Label htmlFor="consent-switch" className="text-sm font-semibold">
                      Save Conversation Transcripts
                    </Label>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    When enabled, spoken and typed conversation turns are saved as private text inside your Supabase account so you can review and search past sessions. Raw voice audio is never saved by default.{' '}
                    <Link href="/privacy" className="text-teal-600 hover:underline dark:text-teal-400">
                      Privacy policy
                    </Link>
                  </p>
                </div>
                <Switch
                  id="consent-switch"
                  checked={transcriptConsent}
                  onCheckedChange={setTranscriptConsent}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Settings
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      {/* Daily Usage Quotas */}
      {usage ? (
        <Card className="glass-panel">
          <CardHeader>
            <CardTitle className="text-base">Daily Voice Usage Allowance</CardTitle>
            <CardDescription>Server-enforced fair usage limits reset daily at 00:00 UTC.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Sessions Started Today</span>
                <span className="font-medium">{usage.sessionsToday} / {usage.dailyMaxSessions}</span>
              </div>
              <Progress value={sessionsPct} />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Voice Minutes Today</span>
                <span className="font-medium">{usage.minutesToday}m / {usage.dailyMaxMinutes}m</span>
              </div>
              <Progress value={minutesPct} />
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Danger Zone */}
      <Card className="border-red-500/25 bg-red-500/[0.03]">
        <CardHeader>
          <CardTitle className="text-base text-red-500 dark:text-red-400">Data &amp; Account Deletion</CardTitle>
          <CardDescription>
            Irreversible actions permanently remove your stored records from our database.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button type="button" variant="outline" onClick={() => setClearHistoryOpen(true)} className="h-auto min-h-10 w-full whitespace-normal border-red-500/30 py-2.5 text-center text-red-500 hover:bg-red-500/10 sm:w-auto sm:whitespace-nowrap">
            <Trash2 className="h-4 w-4 shrink-0" />
            Delete All Conversation History
          </Button>
          <Button type="button" variant="destructive" onClick={() => setDeleteAccountOpen(true)} className="h-auto min-h-10 w-full whitespace-normal py-2.5 text-center sm:w-auto sm:whitespace-nowrap">
            <UserX className="h-4 w-4" />
            Delete Account Permanently
          </Button>
        </CardContent>
      </Card>

      <Dialog open={clearHistoryOpen} onOpenChange={setClearHistoryOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete all conversation history?</DialogTitle>
            <DialogDescription>
              This permanently removes all past learning sessions and transcripts. Your saved AI tutors will stay intact.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setClearHistoryOpen(false)} disabled={clearingHistory}>Cancel</Button>
            <Button variant="destructive" onClick={handleClearHistory} disabled={clearingHistory}>
              {clearingHistory ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Yes, Delete All History
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteAccountOpen} onOpenChange={setDeleteAccountOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Permanently delete your account?</DialogTitle>
            <DialogDescription>
              This wipes your profile, all saved AI tutors, all learning sessions, and all transcripts permanently. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteAccountOpen(false)} disabled={deletingAccount}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteAccount} disabled={deletingAccount}>
              {deletingAccount ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Delete My Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}