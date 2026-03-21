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
          {/* Premium Ambient depth background */}
          <div className="fixed inset-0 overflow-hidden pointer-events-none bg-brand-icy/30">
            {/* Top Right Pink/Lavender Blob */}
            <div className="absolute -top-[10%] -right-[5%] w-[50%] h-[50%] bg-[#A5A2E8]/20 blur-[120px] rounded-full mix-blend-multiply opacity-80" />
            {/* Top Left Bright Blue Blob */}
            <div className="absolute -top-[5%] -left-[10%] w-[40%] h-[40%] bg-[#3C82FA]/15 blur-[120px] rounded-full mix-blend-multiply opacity-70" />
            {/* Bottom Left Cyan/Teal Blob */}
            <div className="absolute -bottom-[10%] -left-[5%] w-[45%] h-[45%] bg-[#3CB2C6]/20 blur-[120px] rounded-full mix-blend-multiply opacity-80" />
            {/* Bottom Right Soft Blue Blob */}
            <div className="absolute blur-[120px] rounded-full mix-blend-multiply opacity-60 bottom-[0%] right-[5%] w-[40%] h-[40%] bg-[#6BA2E6]/15" />
          </div>
          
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
