# OB/GYN Concierge: Healthcare Voice AI Demo

## Overview
This repository contains a customer-facing demo application paired with an OB/GYN voice agent. Its primary purpose is to showcase nuanced scheduling, clinical triage, and specialty-aware conversational workflows for Go-To-Market (GTM) demonstrations. Rather than a simple conversational bot, this project illustrates how an AI agent can handle the complex, real-world operational rules of a women's health center.

## Assignment Mapping
The repository focuses on the customer-facing demo experience and deterministic scenario playback. The underlying voice prompt and workflow design are represented through the mocked voice provider, scenario scripts, and scheduling rules engine; a live Vapi integration point is scaffolded but not required to run the main demo.

This project fulfills the take-home assignment requirements across three key dimensions:
- **Voice Agent / Prompt Construction:** The agent's simulated reasoning is implemented as a specialty-aware workflow engine and scripted voice-agent scenarios designed to demonstrate how the prompt would handle nuanced OB/GYN scheduling cases. It handles intricate state extraction, enforces timing rules, manages multi-resource scheduling, and applies safety guardrails. 
- **Front-End Application:** A polished Next.js real-time dashboard visualizes the agent's reasoning state. It actively updates extracted context, safety levels, scheduling reasoning, and recommended slots as the conversation unfolds.
- **Live Demo Readiness:** The application is purpose-built for GTM presentations. It uses a robust `MockVoiceProvider` to simulate deterministic demo scenarios, ensuring reliable and impactful demonstrations of complex healthcare logic without the unpredictability of live LLMs during a pitch.

## Voice Agent Prompt Logic
The agent is designed to act as the primary scheduling assistant for a Women's Health Center. Its simulated prompt logic encompasses the following behaviors:

- **Intake & Identity Identification:** Progressively extracts patient type (new vs. established), preferred providers, gestational age, and last menstrual period (LMP) date.
- **Annual Wellness vs. Prenatal Flows:** 
  - *Annual Exams:* Checks eligibility intervals (must be ≥ 1 year + 1 day since the last exam).
  - *Hidden Complexity Upgrades:* If a patient requests an annual exam but mentions a secondary concern (e.g., irregular bleeding), the agent automatically upgrades the visit from a standard 30-minute slot to a 45-minute extended visit.
  - *Prenatal:* Identifies new pregnancies based on LMP, calculating gestational weeks to determine the proper prenatal follow-up cadence (e.g., 4 weeks, 2 weeks, or weekly).
- **Nuanced Scheduling & Resource Coordination:**
  - *Double-Resource Scheduling:* For a ~6-week pregnancy confirmation, the agent knows to book a dating ultrasound followed immediately (within 30–120 minutes) by a provider consultation at a facility equipped with ultrasound machines.
  - *Same-Day vs. Physician Notice:* When a patient requests a same-day problem visit, the agent checks the preferred MD's rules. If the MD restricts same-day scheduling, the agent seamlessly offers an available Nurse Practitioner (NP) as a fallback.
- **Clinical Escalation & Triage:** Cross-references transcripts against clinical red flags (e.g., severe cramping, heavy bleeding, decreased fetal movement). If a pregnant patient reports a red flag, the agent halts scheduling, overrides standard logic, flags the urgency as emergent, and initiates a warm transfer to a triage nurse.
- **Administrative Transfers:** Successfully identifies non-scheduling intents like billing inquiries or medication refill requests and routes them to the appropriate department.

## Supported Demo Scenarios
The codebase ships with five highly realistic, predefined scenarios:
- **Urgent Pregnancy Escalation:** A 28-week pregnant patient reporting severe cramping and spotting. Demonstrates immediate clinical safety guardrails and triage escalation.
- **Annual Exam + Additional Concern:** A routine annual request where the patient mentions irregular bleeding. Demonstrates the agent dynamically upgrading the visit type to an extended time slot mid-conversation.
- **New Pregnancy Confirmation:** A positive home test with an LMP 6 weeks ago. Demonstrates complex, double-resource scheduling (Ultrasound + MD gap management).
- **Same-Day Request (NP Fallback):** A patient with urinary symptoms requesting immediate care. Demonstrates provider preference fallbacks when the preferred MD does not allow same-day bookings.
- **Billing Question Transfer:** A non-clinical, non-scheduling request. Demonstrates basic intent routing and disposition outside of the core scheduling engine.

## Front-End Experience
The UI is a polished "control center" designed to make the AI's intelligence visible during a demo:
- **Live Call Panel:** Displays the real-time, auto-scrolling transcript of the conversation as the mock agent speaks. 
- **Caller Context:** An extraction panel that lights up as the agent identifies demographics, intents, pregnancy details, and location/provider preferences.
- **Safety Panel:** Monitors for clinical urgency, displaying detected red flags and rendering high-visibility transfer warnings.
- **Scheduling Reasoning:** A transparent view into the decisioning state of the agent, showing candidate visit types, missing required information, and the exact clinical/timing rules being applied to select a slot.
- **Appointment Recommendations:** Presents the calculated best-fit single or linked appointments.
- **Post-Call Summary:** Generates a structured wrap-up at the end of the call, stating the final disposition (booked, escalated, transferred) and handoff reasons.

## Product / Demo Story
OB/GYN scheduling is notoriously difficult because it isn't just about finding an open slot on a calendar; it's about adhering to strict clinical protocols, managing multi-step journeys, and ensuring patient safety. 

This demo provides an agent experience designed to reflect real operational constraints in OB/GYN scheduling. By visualizing the backend extraction and rule-matching, the demo proves to prospective customers that the voice agent can handle the "hidden complexities" of their practice—upgrading visit lengths to prevent provider backlog, enforcing 365-day insurance rules, coordinating ultrasound tech availability with doctor availability, and recognizing when a symptom is too dangerous to simply book for next Thursday.

## Technical Approach
- **Frameworks:** Next.js 16 (App Router), React 19, Tailwind CSS v4.
- **UI Components:** Built using standard accessibility primitives from Base UI and styled with Tailwind.
- **State Management:** A custom React Context with `useReducer` to synchronously dispatch state patches that emulate a streaming LLM tool-calling backend.
- **Voice AI Integrations:** Features a `MockVoiceProvider` for deterministic, reliable GTM presentations. A skeleton `VapiVoiceProvider` is included, demonstrating exactly where a live `@vapi-ai/web` SDK integration would hook into the UI callbacks.
- **Logic Engine:** The core scheduling and escalation rules run locally on mock data, acting as a functional simulation of an EHR scheduling API wrapper.

## Running the Project
The project is completely self-contained with no external API keys required to run the primary mock scenarios.

\`\`\`bash
# Install dependencies
npm install

# Start the development server
npm run dev
\`\`\`
Open [http://localhost:3000](http://localhost:3000) to view the application in your browser.

## Project Structure
- `app/page.tsx`: The main layout engine for the demo dashboard.
- `components/`: UI panels including the Call Panel, Caller Context, and Scheduling Reasoning.
- `lib/engine/`: The decision engine simulating EHR rules (visit-type resolution, red flag detection, linked slot calculation).
- `lib/voice/`: Voice provider adapters allowing swapping between deterministic mock scripts and future live LLMs.
- `data/`: Mocked clinic data including providers, locations, available slots, visit types, and the complete script sequences for `scenarios.ts`.

## Known Limitations / Tradeoffs
- **Mocked NLP:** Speech-to-text and LLM intent extraction are bypassed using predefined scenario scripts. This is an intentional tradeoff to ensure 100% reliability during live enterprise pitches. 
- **Local Rules Engine:** EHR logic and scheduling are simulated locally rather than querying a live Epic/Cerner sandbox.
- **Immutable Mock Data:** In order to keep the demo replayable, "booking" an appointment does not mutate the available mock slots in the static data file.

## Live Demo Notes
When presenting this to a customer, use the following flow for maximum impact:
1. **Start with Scenario 2 (Annual + Additional Concern):** It's a common workflow that subtly showcases the agent shifting gears based on new information. Call attention to the Visit Type dynamically changing in the "Scheduling Reasoning" panel.
2. **Follow with Scenario 3 (New Pregnancy):** This scenario addresses a major operational pain point. Emphasize how difficult double-resource scheduling is for human staff, and show the agent successfully pairing the Ultrasound with the MD visit.
3. **End with Scenario 1 (Urgent Pregnancy):** Prove that the agent prioritizes patient safety over scheduling, highlighting the immediate detection of red flags in the "Safety" panel and the warm handoff to triage.

## Optional Future Extensions
- **Live LLM Integration:** Complete the `VapiVoiceProvider` to allow live callers to trigger the same UI state updates in real-time.
- **FHIR / EHR Sandbox Hooks:** Replace the mock static slots with live queries against an Epic MyChart scheduling API.
- **Multi-Specialty Expansion:** Introduce scenarios for Pediatrics or Primary Care to demonstrate horizontal scalability of the reasoning engine.
- **Post-Call Automations:** Trigger mock SMS confirmations or waitlist entries upon disposition.
