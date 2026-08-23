export interface BaseEvent {
  id: string;
  createdAt: any; // Firestore Timestamp
  updatedAt: any;
  status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled';
}

export interface AagamanamEvent extends BaseEvent {
  title: string;
  date: string;
  time: string;
  venue: string;
  volunteerCount: number;
  description?: string;
}

export interface AnnadanamEvent extends BaseEvent {
  date: string;
  location: string;
  foodMenu: string;
  expectedPeople: number;
  sponsors: string[];
  budget: number;
}

export interface BhajanaEvent extends BaseEvent {
  programName: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  bhajanaGroup: string;
  coordinator: string;
  participantsCount: number;
}

export interface GameEvent extends BaseEvent {
  gameName: string;
  category: string;
  ageGroup: string;
  date: string;
  time: string;
  venue: string;
  participantsCount: number;
  winner?: string;
  runnerUp?: string;
  coordinator: string;
}

export interface NimarjanamEvent extends BaseEvent {
  date: string;
  startTime: string;
  startLocation: string;
  immersionLocation: string;
  route: string;
  vehicleDetails: string;
  policeCoordination: boolean;
  medicalSupport: boolean;
  emergencyContact: string;
}

export interface DJEvent extends BaseEvent {
  eventName: string;
  djName: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  organizer: string;
  contact: string;
  estimatedCrowd: number;
}

export interface RecentActivity {
  id: string;
  action: string;
  timestamp: any;
  userEmail: string;
}
