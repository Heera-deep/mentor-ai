'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Mic,
  Save,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  CATEGORY_GROUPS,
  LEARNING_CATEGORIES,
  getCategoryBySlug,
  getGroupBadgeClass,
  getPersonalizationFieldsForCategory,
} from '@/config/categories';
import { SKILL_LEVELS, SUPPORTED_LANGUAGES, TEACHING_STYLES } from '@/config/limits';
import { buildElevenLabsDynamicVariables } from '@/lib/elevenlabs/variables';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';

const STEPS = [
  { id: 1, title: 'Category' },
  { id: 2, title: 'Profile' },
  { id: 3, title: 'Personalize' },
  { id: 4, title: 'Schedule' },
  { id: 5, title: 'Preview' },
];

export function TutorWizard({
  initialCategorySlug = 'spoken-english',
  initialGoal = '',
  defaultLanguage = 'English',
  defaultDuration = 15,
  userName = 'Learner',
}) {
  const router = useRouter();
  const stepListRef = useRef(null);
  const initialCategory = getCategoryBySlug(initialCategorySlug);

  const [step, setStep] = useState(initialGoal ? 2 : 1);
  const [groupFilter, setGroupFilter] = useState('All');
  const [savingMode, setSavingMode] = useState(null);
  const [stepError, setStepError] = useState('');

  const [selectedSlug, setSelectedSlug] = useState(initialCategory.slug);
  const [tutorName, setTutorName] = useState(
    initialCategory.slug === 'custom-tutor' ? 'My Custom Mentor' : `${initialCategory.name} Coach`
  );
  const [skillLevel, setSkillLevel] = useState('Beginner');
  const [preferredLanguage, setPreferredLanguage] = useState(defaultLanguage || 'English');
  const [teachingStyle, setTeachingStyle] = useState(TEACHING_STYLES[0]);
  const [learningGoal, setLearningGoal] = useState(initialGoal || initialCategory.suggestedGoal || '');
  const [focusAreas, setFocusAreas] = useState(initialCategory.suggestedFocus || '');
  const [sessionDuration, setSessionDuration] = useState(defaultDuration || 15);
  const [personalizationData, setPersonalizationData] = useState({});

  const selectedCategory = useMemo(() => getCategoryBySlug(selectedSlug), [selectedSlug]);
  const dynamicFields = useMemo(
    () => getPersonalizationFieldsForCategory(selectedCategory),
    [selectedCategory]
  );

  const visibleCategories = useMemo(() => {
    if (groupFilter === 'All') return LEARNING_CATEGORIES;
    return LEARNING_CATEGORIES.filter((c) => c.group === groupFilter);
  }, [groupFilter]);

  const handleSelectCategory = (cat) => {
    setSelectedSlug(cat.slug);
    setTutorName(cat.slug === 'custom-tutor' ? 'My Custom Mentor' : `${cat.name} Coach`);
    if (!initialGoal) {
      setLearningGoal(cat.suggestedGoal || '');
    }
    setFocusAreas(cat.suggestedFocus || '');
    setPersonalizationData({});
    setStepError('');
  };

  const handleExtraField = (key, value) => {
    setPersonalizationData((prev) => ({ ...prev, [key]: value }));
  };

  const effectiveCategoryName =
    selectedCategory.slug === 'custom-tutor' && personalizationData.custom_subject
      ? personalizationData.custom_subject.trim()
      : selectedCategory.name;

  const validateCurrentStep = () => {
    setStepError('');
    if (step === 2) {
      if (tutorName.trim().length < 2) {
        setStepError('Please give your tutor a name (at least 2 characters).');
        return false;
      }
    }
    if (step === 3) {
      if (learningGoal.trim().length < 5) {
        setStepError('Please describe your learning goal (at least 5 characters).');
        return false;
      }
      for (const field of dynamicFields) {
        if (field.required && !String(personalizationData[field.key] || '').trim()) {
          setStepError(`Please complete "${field.label}" to personalize your tutor.`);
          return false;
        }
      }
    }
    return true;
  };

  const goNext = () => {
    if (!validateCurrentStep()) return;
    setStep((s) => Math.min(STEPS.length, s + 1));
  };

  const goBack = () => {
    setStepError('');
    setStep((s) => Math.max(1, s - 1));
  };

  const previewVariables = useMemo(
    () =>
      buildElevenLabsDynamicVariables({
        userName,
        tutor: {
          tutor_name: tutorName,
          category: effectiveCategoryName,
          category_group: selectedCategory.group,
          skill_level: skillLevel,
          learning_goal: learningGoal,
          preferred_language: preferredLanguage,
          teaching_style: teachingStyle,
          focus_areas: focusAreas,
          session_duration: sessionDuration,
          personalization_data: personalizationData,
        },
      }),
    [
      userName,
      tutorName,
      effectiveCategoryName,
      selectedCategory.group,
      skillLevel,
      learningGoal,
      preferredLanguage,
      teachingStyle,
      focusAreas,
      sessionDuration,
      personalizationData,
    ]
  );

  const submitTutor = async (startImmediately = false) => {
    if (!validateCurrentStep()) return;
    setSavingMode(startImmediately ? 'start' : 'save');

    try {
      const res = await fetch('/api/tutors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tutor_name: tutorName.trim(),
          category: effectiveCategoryName,
          category_group: selectedCategory.group,
          skill_level: skillLevel,
          learning_goal: learningGoal.trim(),
          preferred_language: preferredLanguage,
          teaching_style: teachingStyle,
          focus_areas: focusAreas.trim(),
          session_duration: sessionDuration,
          personalization_data: personalizationData,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to save tutor.');
      }

      toast.success(`${data.tutor.tutor_name} saved`);
      router.push(startImmediately ? `/session/${data.tutor.id}` : `/tutors/${data.tutor.id}`);
      router.refresh();
    } catch (err) {
      toast.error(err?.message || 'Unable to save tutor.');
      setSavingMode(null);
    }
  };

  useEffect(() => {
    const container = stepListRef.current;
    if (!container || container.scrollWidth <= container.clientWidth) return;
    const activeBtn = container.querySelector(`[data-step="${step}"]`);
    if (!activeBtn) return;

    const containerRect = container.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    const targetLeft =
      container.scrollLeft +
      (btnRect.left - containerRect.left) -
      container.clientWidth / 2 +
      btnRect.width / 2;

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [step]);

  const progressValue = Math.round((step / STEPS.length) * 100);

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-6 pb-14">
      {/* Header + Progress */}
      <div className="space-y-3">
        <div className="flex flex-col items-start justify-between gap-2.5 sm:flex-row sm:items-center sm:gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-500">
              Step {step} of {STEPS.length}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Personalize Your AI Tutor
            </h1>
          </div>
          <Badge variant="secondary" className="w-fit shrink-0 whitespace-nowrap">
            {selectedCategory.name}
          </Badge>
        </div>

        <Progress value={progressValue} />

        <div
          ref={stepListRef}
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:grid sm:grid-cols-5 sm:overflow-visible sm:pb-0"
        >
          {STEPS.map((s) => (
            <button
              key={s.id}
              data-step={s.id}
              type="button"
              disabled={s.id > step}
              aria-current={s.id === step ? 'step' : undefined}
              onClick={() => s.id < step && setStep(s.id)}
              className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-2.5 py-1.5 text-center text-xs font-medium transition sm:px-1 ${
                s.id === step
                  ? 'bg-teal-500/15 text-teal-600 dark:text-teal-300'
                  : s.id < step
                    ? 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer'
                    : 'text-[var(--text-muted)] cursor-default'
              }`}
            >
              {s.id}. {s.title}
            </button>
          ))}
        </div>
      </div>

      {stepError ? (
        <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500 dark:text-red-300">
          {stepError}
        </div>
      ) : null}

      <Card className="glass-panel">
        <CardContent className="p-4 sm:p-8">
          {/* STEP 1: CATEGORY */}
          {step === 1 ? (
            <div className="min-w-0 space-y-5">
              <div>
                <h2 className="text-lg font-semibold">Choose a Learning Subject</h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  The setup questions adapt automatically based on your chosen discipline.
                </p>
              </div>

              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
                {['All', ...CATEGORY_GROUPS.map((g) => g.id)].map((grp) => (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setGroupFilter(grp)}
                    className={`shrink-0 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                      groupFilter === grp
                        ? 'border-teal-500/40 bg-teal-500/15 text-teal-600 dark:text-teal-300'
                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {grp}
                  </button>
                ))}
              </div>

              <div className="grid max-h-[380px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                {visibleCategories.map((cat) => {
                  const selected = cat.slug === selectedSlug;
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => handleSelectCategory(cat)}
                      className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition cursor-pointer ${
                        selected
                          ? 'border-teal-500 bg-teal-500/10'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className={`shrink-0 whitespace-nowrap rounded-md border px-2 py-0.5 text-[10px] font-medium ${getGroupBadgeClass(cat.group)}`}>
                          {cat.group}
                        </span>
                        {selected ? <Check className="h-4 w-4 text-teal-500" /> : null}
                      </div>
                      <p className="mt-2 text-sm font-semibold">{cat.name}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">{cat.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* STEP 2: CORE TUTOR PROFILE */}
          {step === 2 ? (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold">Core Tutor Identity</h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Set your starting level, preferred speaking language, and coaching tone.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tutor-name">Tutor Name</Label>
                <Input
                  id="tutor-name"
                  value={tutorName}
                  onChange={(e) => setTutorName(e.target.value)}
                  placeholder="e.g., Daily Fluency Coach"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Current Skill Level</Label>
                  <Select value={skillLevel} onValueChange={setSkillLevel}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SKILL_LEVELS.map((lvl) => (
                        <SelectItem key={lvl} value={lvl}>{lvl}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Preferred Teaching Language</Label>
                  <Select value={preferredLanguage} onValueChange={setPreferredLanguage}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Teaching Style</Label>
                <Select value={teachingStyle} onValueChange={setTeachingStyle}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TEACHING_STYLES.map((style) => (
                      <SelectItem key={style} value={style}>{style}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ) : null}

          {/* STEP 3: CATEGORY-SPECIFIC PERSONALIZATION */}
          {step === 3 ? (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold">
                  {selectedCategory.name} Personalization
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  These tailored details shape every conversation with this tutor.
                </p>
              </div>

              {selectedCategory.safetyNotice ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-700 dark:text-amber-300">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{selectedCategory.safetyNotice}</span>
                </div>
              ) : null}

              <div className="space-y-2">
                <Label htmlFor="learning-goal">Learning Goal *</Label>
                <Textarea
                  id="learning-goal"
                  value={learningGoal}
                  onChange={(e) => setLearningGoal(e.target.value)}
                  placeholder="Describe what success looks like for you..."
                  rows={3}
                />
              </div>

              {dynamicFields.map((field) => {
                const value = personalizationData[field.key] || '';
                if (field.type === 'select') {
                  return (
                    <div key={field.key} className="space-y-2">
                      <Label>
                        {field.label} {field.required ? '*' : ''}
                      </Label>
                      <Select value={value} onValueChange={(v) => handleExtraField(field.key, v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose an option..." />
                        </SelectTrigger>
                        <SelectContent>
                          {field.options.map((opt) => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  );
                }

                if (field.type === 'textarea') {
                  return (
                    <div key={field.key} className="space-y-2">
                      <Label htmlFor={`field-${field.key}`}>
                        {field.label} {field.required ? '*' : ''}
                      </Label>
                      <Textarea
                        id={`field-${field.key}`}
                        value={value}
                        onChange={(e) => handleExtraField(field.key, e.target.value)}
                        placeholder={field.placeholder}
                      />
                    </div>
                  );
                }

                return (
                  <div key={field.key} className="space-y-2">
                    <Label htmlFor={`field-${field.key}`}>
                      {field.label} {field.required ? '*' : ''}
                    </Label>
                    <Input
                      id={`field-${field.key}`}
                      value={value}
                      onChange={(e) => handleExtraField(field.key, e.target.value)}
                      placeholder={field.placeholder}
                    />
                  </div>
                );
              })}

              <div className="space-y-2">
                <Label htmlFor="focus-areas">Additional Focus Topics</Label>
                <Input
                  id="focus-areas"
                  value={focusAreas}
                  onChange={(e) => setFocusAreas(e.target.value)}
                  placeholder="Optional: comma-separated topics or drills"
                />
              </div>
            </div>
          ) : null}

          {/* STEP 4: SESSION DURATION & PACING */}
          {step === 4 ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold">Session Pacing &amp; Length</h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Choose a target conversation length between 5 and 30 minutes. Server quotas enforce this cap automatically.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {[5, 10, 15, 20, 30].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setSessionDuration(mins)}
                    className={`whitespace-nowrap rounded-xl border py-3 text-sm font-semibold transition cursor-pointer ${
                      sessionDuration === mins
                        ? 'border-teal-500 bg-teal-500/15 text-teal-600 dark:text-teal-300'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {mins} min
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration-range">Fine-tune Duration: {sessionDuration} minutes</Label>
                <input
                  id="duration-range"
                  type="range"
                  min={5}
                  max={30}
                  step={1}
                  value={sessionDuration}
                  onChange={(e) => setSessionDuration(Number(e.target.value))}
                  className="w-full accent-teal-500 cursor-pointer"
                />
              </div>
            </div>
          ) : null}

          {/* STEP 5: PREVIEW & LAUNCH */}
          {step === 5 ? (
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">Review Tutor Configuration</h2>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Verify your personalized AI prompt variables before saving or launching voice practice.
                  </p>
                </div>
                <Sparkles className="h-5 w-5 shrink-0 text-teal-500" />
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/55 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="break-words text-lg font-semibold">{tutorName}</h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      {selectedCategory.group} • {effectiveCategoryName}
                    </p>
                  </div>
                  <Badge className="shrink-0 whitespace-nowrap">{sessionDuration}m session</Badge>
                </div>

                <div className="grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <span className="text-xs text-[var(--text-muted)]">Skill Level</span>
                    <p className="font-medium">{previewVariables.skill_level}</p>
                  </div>
                  <div>
                    <span className="text-xs text-[var(--text-muted)]">Teaching Language</span>
                    <p className="font-medium">{previewVariables.preferred_language}</p>
                  </div>
                  <div>
                    <span className="text-xs text-[var(--text-muted)]">Teaching Style</span>
                    <p className="font-medium">{previewVariables.teaching_style}</p>
                  </div>
                  <div>
                    <span className="text-xs text-[var(--text-muted)]">Learner Name</span>
                    <p className="font-medium">{previewVariables.user_name}</p>
                  </div>
                </div>

                <div>
                  <span className="text-xs text-[var(--text-muted)]">Learning Goal</span>
                  <p className="mt-0.5 break-words text-sm">{previewVariables.learning_goal}</p>
                </div>

                <div>
                  <span className="text-xs text-[var(--text-muted)]">Focus Areas &amp; Personalization Context</span>
                  <p className="mt-0.5 break-words text-xs leading-relaxed text-[var(--text-secondary)]">
                    {previewVariables.focus_areas}
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {/* Navigation Controls */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
            <Button
              type="button"
              variant="outline"
              onClick={goBack}
              disabled={step === 1 || savingMode !== null}
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>

            {step < STEPS.length ? (
              <Button type="button" onClick={goNext}>
                Next Step
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  disabled={savingMode !== null}
                  onClick={() => submitTutor(false)}
                >
                  {savingMode === 'save' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save Tutor
                </Button>
                <Button
                  type="button"
                  disabled={savingMode !== null}
                  onClick={() => submitTutor(true)}
                >
                  {savingMode === 'start' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mic className="h-4 w-4" />}
                  Save &amp; Start Learning
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}