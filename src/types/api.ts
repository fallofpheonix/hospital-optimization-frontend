export type Role = 'ADMIN' | 'STAFF';
export type BedStatus = 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE';
export type AppointmentStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
export type AlertStatus = 'ACTIVE' | 'ACKNOWLEDGED';
export type RecommendationStatus = 'PENDING' | 'APPLIED' | 'DISMISSED';

export interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export interface User {
  id: number;
  email: string;
  role: Role;
}

export interface AuthResponse {
  message: string;
  token: string;
  role: Role;
}

export interface Patient {
  id: number;
  name: string;
  contact_info: string | null;
}

export interface Department {
  id: number;
  name: string;
  capacity_thresholds: Record<string, unknown>;
  queues?: Queue[];
  beds?: Bed[];
  alerts?: Alert[];
  load_summary?: {
    totalBeds: number;
    occupiedBeds: number;
    occupancyRate: number;
    currentQueue: number;
  };
}

export interface Doctor {
  id: number;
  name: string;
  specialty: string | null;
  department_id: number;
  availabilities?: DoctorAvailability[];
}

export interface DoctorAvailability {
  id: number;
  doctor_id: number;
  department_id: number;
  shift: string;
  start_time: string;
  end_time: string;
  availability: boolean;
  doctor?: Doctor;
}

export interface Bed {
  id: number;
  department_id: number;
  status: BedStatus;
  department?: Department;
}

export interface PatientArrival {
  id: number;
  timestamp: string;
  department_id: number;
  category: string;
}

export interface Queue {
  id: number;
  department_id: number;
  timestamp: string;
  queue_length: number;
}

export interface Appointment {
  id: number;
  datetime: string;
  department_id: number;
  patient_id: number;
  doctor_id: number;
  slot: string;
  status: AppointmentStatus;
  patient?: Patient;
  doctor?: Doctor;
  department?: Department;
}

export interface Alert {
  id: number;
  created_at: string;
  department_id: number;
  resource: string;
  threshold: number;
  predicted_value: number;
  status: AlertStatus;
  recommendation_id: number | null;
  department?: Department;
}

export interface Prediction {
  id: number;
  created_at: string;
  forecast_time: string;
  department_id: number;
  target_type: string;
  predicted_value: number;
}

export interface Recommendation {
  id: number;
  created_at: string;
  resource: string;
  department_id: number;
  time: string;
  action: string;
  status: RecommendationStatus;
  department?: Department;
  alerts?: Alert[];
}

export interface DashboardDepartment extends Department {
  queues: Queue[];
  alerts: Alert[];
}

export interface QueryParams {
  [key: string]: string | number | boolean | undefined | null;
}
