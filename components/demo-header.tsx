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
    <header className="sticky top-0 z-50 bg-white/50 backdrop-blur-3xl border-b border-white/80 shadow-[0_4px_30px_rgba(30,60,110,0.08),inset_0_-1px_0_rgba(255,255,255,0.6)] supports-[backdrop-filter]:bg-white/50 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1px] after:bg-gradient-to-r after:from-transparent after:via-primary/20 after:to-transparent">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Title */}
        <div className="flex items-center gap-4 min-w-0">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-primary border border-white/60 shadow-[0_2px_10px_rgba(79,70,229,0.3)]">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[15px] font-bold tracking-wide text-slate-800 truncate">
              OB/GYN Access Concierge
            </h1>
            <p className="text-[10px] text-primary/80 hidden sm:block tracking-widest uppercase font-bold mt-0.5">
              AI Scheduling Agent Demo
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          {/* Mode badge */}
          <Badge
            variant={state.mode === 'live' ? 'default' : 'secondary'}
            className={`text-xs font-medium px-3 py-1 rounded-full border ${state.mode === 'live' ? 'bg-teal-500/10 text-teal-700 border-teal-500/20' : 'bg-slate-100 text-slate-500 border-slate-200'}`}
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
            <SelectTrigger className="w-[240px] h-10 text-[13px] font-medium text-slate-800 bg-white/70 border-white border-t-white shadow-[0_2px_10px_rgba(30,60,110,0.06),inset_0_1px_1px_rgba(255,255,255,0.8)] backdrop-blur-xl rounded-xl hover:bg-white/90 transition-all focus:ring-primary/20">
              <SelectValue placeholder="Select scenario..." />
            </SelectTrigger>
            <SelectContent className="bg-white/90 backdrop-blur-xl border-white shadow-xl rounded-xl">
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
            className="text-slate-500 hover:text-slate-800 hover:bg-white/60 font-medium tracking-wide h-10"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset State
          </Button>
        </div>
      </div>
    </header>
  );
}
