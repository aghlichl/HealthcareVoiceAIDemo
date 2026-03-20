'use client';

import { AppProvider } from '@/lib/store';
import { DemoHeader } from '@/components/demo-header';
import { CallPanel } from '@/components/call-panel';
import { CallerContext } from '@/components/caller-context';
import { SchedulingReasoning } from '@/components/scheduling-reasoning';
import { AppointmentRecs } from '@/components/appointment-recs';
import { SafetyPanel } from '@/components/safety-panel';
import { PostCallSummary } from '@/components/post-call-summary';

export default function Home() {
  return (
    <AppProvider>
      <div className="flex flex-col h-screen overflow-hidden selection:bg-primary/30">
        <DemoHeader />

        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 relative">
          {/* Ambient depth background */}
          <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(60,130,250,0.06),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(40,180,160,0.04),transparent_50%)] pointer-events-none" />
          
          <div className="max-w-[1600px] mx-auto relative z-10 flex flex-col gap-6">
            {/* Main grid: 3-column layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left column: Call Panel */}
              <div className="lg:col-span-4 flex flex-col">
                <div className="h-full min-h-[500px] lg:min-h-[550px] w-full">
                  <CallPanel />
                </div>
              </div>

              {/* Middle column: Caller Context + Safety */}
              <div className="lg:col-span-3 flex flex-col gap-6">
                <CallerContext />
                <SafetyPanel />
              </div>

              {/* Right column: Scheduling Reasoning + Appointment Recs */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                <SchedulingReasoning />
                <AppointmentRecs />
              </div>
            </div>

            {/* Bottom row: Post-Call Summary */}
            <PostCallSummary />
          </div>
        </main>
      </div>
    </AppProvider>
  );
}
