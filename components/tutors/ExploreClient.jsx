'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Plus, Search, ShieldAlert, Sparkles } from 'lucide-react';
import {
  CATEGORY_GROUPS,
  getGroupBadgeClass,
  searchCategories,
} from '@/config/categories';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function ExploreClient() {
  const [query, setQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('All');

  const filteredCategories = useMemo(
    () => searchCategories({ query, group: selectedGroup }),
    [query, selectedGroup]
  );

  const groups = [{ id: 'All', label: 'All Categories' }, ...CATEGORY_GROUPS];

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-500">
            Learning Categories
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight">Explore Subjects</h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Choose any discipline to customize your AI tutor with tailored coaching questions.
          </p>
        </div>

        <Button asChild className="w-fit rounded-xl">
          <Link href="/tutors/new?category=custom-tutor">
            <Plus className="h-4 w-4" />
            Custom Subject Tutor
          </Link>
        </Button>
      </div>

      {/* Search + group filter */}
      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Spoken English, React, Physics, Cooking..."
            aria-label="Search learning categories"
            className="pl-10"
          />
        </div>

        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0" role="tablist" aria-label="Category groups">
          {groups.map((grp) => {
            const active = selectedGroup === grp.id;
            return (
              <button
                key={grp.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedGroup(grp.id)}
                className={`shrink-0 whitespace-nowrap rounded-xl border px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'border-teal-500/40 bg-teal-500/15 text-teal-600 dark:text-teal-300'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {grp.label}
              </button>
            );
          })}
        </div>
      </div>

      {filteredCategories.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center">
          <Sparkles className="mx-auto h-6 w-6 text-teal-500" />
          <h2 className="mt-3 text-base font-semibold">No matching category found</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Want to learn &ldquo;{query}&rdquo;? Create a Custom Tutor tailored to any topic.
          </p>
          <Button asChild className="mt-5">
            <Link href={`/tutors/new?category=custom-tutor&goal=${encodeURIComponent(query)}`}>
              Build Custom Tutor
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCategories.map((cat) => (
            <Card
              key={cat.slug}
              className="glass-panel flex flex-col justify-between transition hover:border-teal-500/40"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-block shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-0.5 text-[11px] font-medium ${getGroupBadgeClass(cat.group)}`}>
                    {cat.group}
                  </span>
                  {cat.safetyNotice ? (
                    <span title="Educational guidance only" className="text-amber-500">
                      <ShieldAlert className="h-4 w-4" />
                    </span>
                  ) : null}
                </div>
                <CardTitle className="mt-2.5 text-lg">{cat.name}</CardTitle>
                <CardDescription className="line-clamp-2">{cat.description}</CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <Button asChild variant="outline" className="w-full justify-between rounded-xl">
                  <Link href={`/tutors/new?category=${cat.slug}`}>
                    <span>Personalize Tutor</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}