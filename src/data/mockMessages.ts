// Mock messaging data for secure care team communication

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: "patient" | "physician" | "nurse" | "coordinator";
  content: string;
  timestamp: string;
  read: boolean;
  thread?: string;
}

export interface CareTeamMember {
  id: string;
  name: string;
  role: string;
  avatarInitials: string;
  available: boolean;
}

export const careTeam: CareTeamMember[] = [
  { id: "dr-vega", name: "Dr. Sofia Vega", role: "Primary Physician", avatarInitials: "SV", available: true },
  { id: "rn-chen", name: "Rachel Chen, RN", role: "Care Navigator", avatarInitials: "RC", available: true },
  { id: "hc-james", name: "Marcus James", role: "Health Coach", avatarInitials: "MJ", available: false },
  { id: "coord-lee", name: "Stephanie Lee", role: "Member Coordinator", avatarInitials: "SL", available: true },
];

export const messages: Message[] = [
  {
    id: "msg-1",
    senderId: "dr-vega",
    senderName: "Dr. Sofia Vega",
    senderRole: "physician",
    content: "Good morning, Alexander. I've reviewed your latest labs. Your glucose and HbA1c are trending upward — I'd like to discuss a few adjustments to your protocol. Would a call this week work for you?",
    timestamp: "2026-03-12T09:15:00",
    read: true,
    thread: "lab-review",
  },
  {
    id: "msg-2",
    senderId: "pt-001",
    senderName: "Alexander Hartwell",
    senderRole: "patient",
    content: "Good morning Dr. Vega. Thursday afternoon would be ideal — I have a window between 2-4 PM. Should I fast before our call in case you want to discuss any dietary changes?",
    timestamp: "2026-03-12T10:32:00",
    read: true,
    thread: "lab-review",
  },
  {
    id: "msg-3",
    senderId: "dr-vega",
    senderName: "Dr. Sofia Vega",
    senderRole: "physician",
    content: "Thursday at 2:30 PM works perfectly. No fasting needed — we'll review your trends and I'll outline some targeted interventions. Stephanie will send the calendar invite.",
    timestamp: "2026-03-12T11:05:00",
    read: true,
    thread: "lab-review",
  },
  {
    id: "msg-4",
    senderId: "rn-chen",
    senderName: "Rachel Chen, RN",
    senderRole: "nurse",
    content: "Hi Alexander, just following up on your Vitamin D protocol — your levels are looking much better at 48 ng/mL (up from 28 last year). We'll keep the current supplementation at 5,000 IU daily. Your magnesium is also in a great range now.",
    timestamp: "2026-03-11T14:20:00",
    read: true,
    thread: "supplements",
  },
  {
    id: "msg-5",
    senderId: "coord-lee",
    senderName: "Stephanie Lee",
    senderRole: "coordinator",
    content: "Mr. Hartwell, your next comprehensive executive health assessment is scheduled for April 2nd at 10:00 AM. Please arrive 15 minutes early. I've reserved the private suite for you. Is there anything specific you'd like us to prepare?",
    timestamp: "2026-03-10T16:45:00",
    read: false,
    thread: "appointment",
  },
  {
    id: "msg-6",
    senderId: "hc-james",
    senderName: "Marcus James",
    senderRole: "coordinator",
    content: "Great session yesterday, Alexander. I've put together your updated nutrition plan focusing on glycemic management. You'll find it in your portal under 'My Plans.' The key change is incorporating more omega-3-rich proteins and shifting your carb timing to earlier in the day.",
    timestamp: "2026-03-09T08:30:00",
    read: true,
    thread: "nutrition",
  },
];
