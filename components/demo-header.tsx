'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAppState, useAppDispatch } from '@/lib/store';
import { SCENARIOS } from '@/data/scenarios';
import { RotateCcw, Heart } from 'lucide-react';

export function DemoHeader() {
  const state = useAppState();
  const dispatch = useAppDispatch();

  return (
    <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-2xl border-b border-slate-200/60 shadow-[0_4px_30px_rgba(0,0,0,0.03)] supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Title */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 shadow-sm">
            <Heart className="w-4 h-4 text-primary" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-semibold tracking-wide text-slate-800 truncate">
              OB/GYN Access Concierge
            </h1>
            <p className="text-[10px] text-primary hidden sm:block tracking-widest uppercase font-medium mt-0.5">
              AI Scheduling Agent Demo
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          {/* Mode badge */}
          <Badge
            variant={state.mode === 'live' ? 'default' : 'secondary'}
            className={`text-xs font-medium px-2.5 py-1 ${state.mode === 'live' ? 'bg-teal-50 text-teal-700 border-teal-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}
          >
            {state.mode === 'live' ? (
              <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />Live Voice</span>
            ) : 'Mock Mode'}
          </Badge>

          {/* Scenario selector */}
          <Select
            value={state.currentScenarioId ?? ''}
            onValueChange={(val) =>
              dispatch({ type: 'SELECT_SCENARIO', scenarioId: val as string })
            }
            disabled={state.callStatus === 'active'}
          >
            <SelectTrigger className="w-[220px] h-9 text-sm">
              <SelectValue placeholder="Select scenario..." />
            </SelectTrigger>
            <SelectContent>
              {SCENARIOS.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  <span className="mr-2">{s.icon}</span>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Reset */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => dispatch({ type: 'RESET' })}
            disabled={state.callStatus === 'active'}
            className="text-muted-foreground"
          >
            <RotateCcw className="w-4 h-4 mr-1" />
            Reset
          </Button>
        </div>
      </div>
    </header>
  );
}
