  'use client'

import { useEffect, useMemo, useRef, useState, type ComponentType, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  CircleHelp,
  Clock,
  CreditCard,
  FileHeart,
  HeartPulse,
  Hospital,
  LayoutDashboard,
  ListOrdered,
  Lock,
  LogOut,
  Menu,
  MoreHorizontal,
  Plus,
  Radio,
  ScanLine,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Upload,
  UserPlus,
  Users,
  X,
  LoaderCircle,
} from 'lucide-react'

type Page =
  | 'Overview'
  | 'Patients'
  | 'NFC Cards'
  | 'Register Patient'
  | 'Add Switch Patient'
  | 'Emergency Profiles'
  | 'Patient Profile'
  | 'Queue'
  | 'Activity'
  | 'Staff'
  | 'Settings'

type BloodGroup = 'O+' | 'A+' | 'B+' | 'AB+' | 'O-' | 'AB-'
type PatientStatus = 'Active' | 'Pending' | 'Suspended'

type Patient = {
  name: string
  initials: string
  number: string
  nin: string
  card: string
  blood: BloodGroup
  status: PatientStatus
  updated: string
  tone: string
  phone: string
  dob: string
  condition: string
  allergies: string
  emergencyContact: string
  records: string[]
  originHospital: string
  imported: boolean
  visitHistory: VisitRecord[]
}

type VisitRecord = {
  hospital: string
  date: string
  reason: string
  summary: string
  clinician: string
}

type NetworkCardholder = Patient & {
  lookupIds: string[]
}

type ActivityEvent = {
  id: string
  time: string
  category: 'Patients' | 'NFC' | 'System'
  title: string
  detail: string
  tone: string
}

type StaffMember = {
  name: string
  role: string
  department: string
  email: string
  pin: string
  status: 'Online' | 'Away' | 'Offline'
  initials: string
  tone: string
}

type VisitReason =
  | 'General consultation'
  | 'Follow-up'
  | 'Lab / diagnostics'
  | 'Pharmacy refill'
  | 'Emergency'
  | 'NFC card service'
  | 'Records update'
  | 'Specialist clinic'

type Department = 'OPD' | 'Laboratory' | 'Pharmacy' | 'Emergency' | 'Front desk' | 'Cardiology' | 'Medical Records'

type TicketStatus = 'Waiting' | 'Serving' | 'Completed' | 'Skipped'
type AppointmentStatus = 'Scheduled' | 'Checked in' | 'Completed' | 'Cancelled'

type QueueTicket = {
  id: string
  number: string
  patientNumber: string
  patientName: string
  card: string
  reason: VisitReason
  department: Department
  status: TicketStatus
  waitMins: number
  createdAt: string
  notes: string
}

type Appointment = {
  id: string
  patientNumber: string
  patientName: string
  reason: VisitReason
  department: Department
  clinician: string
  date: string
  time: string
  status: AppointmentStatus
}

type WorkspaceState = {
  hospital: string
  patients: Patient[]
  events: ActivityEvent[]
  availableCards: string[]
  queue: QueueTicket[]
  appointments: Appointment[]
}

const STORAGE_KEY = 'switch-health-workspace'
const SESSION_KEY = 'switch-health-staff-session'

const avatarTones = [
  'bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300',
  'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
  'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
]

const HOME_HOSPITAL = 'St. Raphael Medical'

const seedPatients: Patient[] = [
  {
    name: 'David Chukwu',
    initials: 'DC',
    number: 'SH-8F42K',
    nin: '23456789012',
    card: 'SH-NFC-004821',
    blood: 'O+',
    status: 'Active',
    updated: '2 min ago',
    tone: avatarTones[0],
    phone: '+234 803 441 2291',
    dob: '1988-04-12',
    condition: 'Asthma',
    allergies: 'Penicillin',
    emergencyContact: 'Ngozi Chukwu · +234 809 112 8830',
    records: ['Chest X-ray 2024.pdf'],
    originHospital: HOME_HOSPITAL,
    imported: false,
    visitHistory: [
      { hospital: HOME_HOSPITAL, date: '2026-09-12', reason: 'Follow-up', summary: 'Asthma review, inhaler renewed', clinician: 'Dr. Adeyemi' },
    ],
  },
  {
    name: 'Amaka Bello',
    initials: 'AB',
    number: 'SH-2K91P',
    nin: '23456789013',
    card: 'SH-NFC-004822',
    blood: 'A+',
    status: 'Active',
    updated: 'Yesterday',
    tone: avatarTones[1],
    phone: '+234 802 190 4410',
    dob: '1994-11-03',
    condition: 'Hypertension',
    allergies: 'None recorded',
    emergencyContact: 'Tunde Bello · +234 701 552 0194',
    records: [],
    originHospital: HOME_HOSPITAL,
    imported: false,
    visitHistory: [
      { hospital: HOME_HOSPITAL, date: '2026-11-02', reason: 'Lab / diagnostics', summary: 'BP panel, lipids', clinician: 'Lab desk' },
    ],
  },
  {
    name: 'John Obi',
    initials: 'JO',
    number: 'SH-7L31A',
    nin: '23456789014',
    card: 'Not assigned',
    blood: 'B+',
    status: 'Pending',
    updated: 'Yesterday',
    tone: avatarTones[3],
    phone: '+234 815 220 7712',
    dob: '1979-07-21',
    condition: 'Type 2 diabetes',
    allergies: 'Sulfa drugs',
    emergencyContact: 'Ada Obi · +234 806 441 2290',
    records: ['Lab panel March.pdf'],
    originHospital: HOME_HOSPITAL,
    imported: false,
    visitHistory: [],
  },
  {
    name: 'Daniel Okafor',
    initials: 'DO',
    number: 'SH-9M22Q',
    nin: '23456789015',
    card: 'SH-NFC-004823',
    blood: 'AB+',
    status: 'Active',
    updated: '2 days ago',
    tone: avatarTones[2],
    phone: '+234 809 330 1188',
    dob: '2001-01-15',
    condition: 'None recorded',
    allergies: 'Peanuts',
    emergencyContact: 'Ifeoma Okafor · +234 803 991 0044',
    records: [],
    originHospital: HOME_HOSPITAL,
    imported: false,
    visitHistory: [],
  },
  {
    name: 'Sarah Ibrahim',
    initials: 'SI',
    number: 'SH-4D15R',
    nin: '23456789016',
    card: 'SH-NFC-004824',
    blood: 'O-',
    status: 'Suspended',
    updated: '3 days ago',
    tone: avatarTones[4],
    phone: '+234 701 884 3321',
    dob: '1990-09-08',
    condition: 'Sickle cell trait',
    allergies: 'Ibuprofen',
    emergencyContact: 'Musa Ibrahim · +234 802 667 1190',
    records: ['Emergency note.pdf'],
    originHospital: HOME_HOSPITAL,
    imported: false,
    visitHistory: [
      { hospital: HOME_HOSPITAL, date: '2026-08-19', reason: 'Emergency', summary: 'Pain crisis, fluids and observation', clinician: 'Nurse Chioma' },
    ],
  },
]

const networkCardholders: NetworkCardholder[] = [
  {
    name: 'Fatima Lawal',
    initials: 'FL',
    number: 'SH-3N88T',
    card: 'SH-NFC-110204',
    nin: '23456789021',
    blood: 'O+',
    status: 'Active',
    updated: 'Network',
    tone: avatarTones[0],
    phone: '+234 809 441 7702',
    dob: '1991-02-28',
    condition: 'Pregnancy (second trimester)',
    allergies: 'Latex',
    emergencyContact: 'Ibrahim Lawal · +234 803 229 4410',
    records: ['Antenatal card.pdf'],
    originHospital: 'Lagos General Hospital',
    imported: true,
    lookupIds: ['SH-3N88T', 'SH-NFC-110204'],
    visitHistory: [
      { hospital: 'Lagos General Hospital', date: '2026-10-14', reason: 'Follow-up', summary: 'Antenatal visit, BP 118/76, fetal heart present', clinician: 'Dr. Amina Yusuf' },
      { hospital: 'Ikeja Maternity', date: '2026-07-03', reason: 'Lab / diagnostics', summary: 'Blood group confirm O+, malaria negative', clinician: 'Lab desk' },
    ],
  },
  {
    name: 'Chinedu Eze',
    initials: 'CE',
    number: 'SH-6P10C',
    card: 'SH-NFC-110311',
    nin: '23456789022',
    blood: 'A+',
    status: 'Active',
    updated: 'Network',
    tone: avatarTones[1],
    phone: '+234 706 118 3340',
    dob: '1984-06-09',
    condition: 'Hypertension',
    allergies: 'None recorded',
    emergencyContact: 'Nkechi Eze · +234 802 441 9912',
    records: ['ECG 2026.pdf'],
    originHospital: 'Enugu Specialist Hospital',
    imported: true,
    lookupIds: ['SH-6P10C', 'SH-NFC-110311'],
    visitHistory: [
      { hospital: 'Enugu Specialist Hospital', date: '2026-11-08', reason: 'Specialist clinic', summary: 'Cardiology review, amlodipine continued', clinician: 'Dr. Okoro' },
      { hospital: 'Nsukka Community Clinic', date: '2026-04-22', reason: 'General consultation', summary: 'Headache, BP 148/94, referred', clinician: 'Nurse Ada' },
    ],
  },
  {
    name: 'Blessing Ade',
    initials: 'BA',
    number: 'SH-1H55W',
    card: 'SH-NFC-110428',
    nin: '23456789023',
    blood: 'B+',
    status: 'Active',
    updated: 'Network',
    tone: avatarTones[2],
    phone: '+234 813 552 0091',
    dob: '1998-12-01',
    condition: 'Asthma',
    allergies: 'Aspirin',
    emergencyContact: 'Kunle Ade · +234 809 771 2204',
    records: [],
    originHospital: 'University College Hospital, Ibadan',
    imported: true,
    lookupIds: ['SH-1H55W', 'SH-NFC-110428'],
    visitHistory: [
      { hospital: 'University College Hospital, Ibadan', date: '2026-09-30', reason: 'Emergency', summary: 'Wheeze after dust exposure, nebulized, discharged', clinician: 'ER desk' },
    ],
  },
  {
    name: 'Yusuf Garba',
    initials: 'YG',
    number: 'SH-5R72M',
    card: 'SH-NFC-110509',
    nin: '23456789024',
    blood: 'O-',
    status: 'Active',
    updated: 'Network',
    tone: avatarTones[4],
    phone: '+234 701 229 8834',
    dob: '1972-03-17',
    condition: 'Type 2 diabetes',
    allergies: 'None recorded',
    emergencyContact: 'Aisha Garba · +234 806 441 2288',
    records: ['HbA1c Oct 2026.pdf'],
    originHospital: 'Abuja Central Clinic',
    imported: true,
    lookupIds: ['SH-5R72M', 'SH-NFC-110509'],
    visitHistory: [
      { hospital: 'Abuja Central Clinic', date: '2026-10-21', reason: 'Follow-up', summary: 'HbA1c 7.2%, metformin increased', clinician: 'Dr. Hassan' },
      { hospital: 'Gwagwalada Specialist', date: '2025-12-11', reason: 'Lab / diagnostics', summary: 'Renal panel within range', clinician: 'Lab desk' },
    ],
  },
]

const seedEvents: ActivityEvent[] = [
  { id: '1', time: '2 min ago', category: 'NFC', title: 'Card verified', detail: 'SH-NFC-004821 assigned to David Chukwu', tone: avatarTones[0] },
  { id: '2', time: '18 min ago', category: 'Patients', title: 'Profile updated', detail: 'Amaka Bello · emergency contact refreshed', tone: avatarTones[1] },
  { id: '3', time: '1 hr ago', category: 'NFC', title: 'Card activated', detail: 'SH-NFC-004824 linked to Sarah Ibrahim', tone: avatarTones[2] },
  { id: '4', time: '3 hr ago', category: 'Patients', title: 'Registration started', detail: 'John Obi · pending NFC assignment', tone: avatarTones[3] },
  { id: '5', time: 'Yesterday', category: 'System', title: 'Inventory sync', detail: '76 cards marked available in St. Raphael pool', tone: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200' },
  { id: '6', time: 'Yesterday', category: 'System', title: 'Staff access review', detail: '2 nurses granted emergency profile read access', tone: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' },
]

const seedAvailableCards = ['SH-NFC-004825', 'SH-NFC-004826', 'SH-NFC-004827', 'SH-NFC-004828']

const seedQueue: QueueTicket[] = [
  { id: 'q1', number: 'OPD-014', patientNumber: 'SH-2K91P', patientName: 'Amaka Bello', card: 'SH-NFC-004822', reason: 'Follow-up', department: 'OPD', status: 'Serving', waitMins: 0, createdAt: '08:12', notes: 'BP check' },
  { id: 'q2', number: 'OPD-015', patientNumber: 'SH-8F42K', patientName: 'David Chukwu', card: 'SH-NFC-004821', reason: 'General consultation', department: 'OPD', status: 'Waiting', waitMins: 12, createdAt: '08:24', notes: '' },
  { id: 'q3', number: 'LAB-006', patientNumber: 'SH-7L31A', patientName: 'John Obi', card: 'Not assigned', reason: 'Lab / diagnostics', department: 'Laboratory', status: 'Waiting', waitMins: 18, createdAt: '08:31', notes: 'Fasting glucose' },
  { id: 'q4', number: 'PHM-003', patientNumber: 'SH-9M22Q', patientName: 'Daniel Okafor', card: 'SH-NFC-004823', reason: 'Pharmacy refill', department: 'Pharmacy', status: 'Waiting', waitMins: 8, createdAt: '08:40', notes: '' },
]

const seedAppointments: Appointment[] = [
  { id: 'a1', patientNumber: 'SH-8F42K', patientName: 'David Chukwu', reason: 'Follow-up', department: 'OPD', clinician: 'Dr. Adeyemi', date: new Date().toISOString().slice(0, 10), time: '10:30', status: 'Scheduled' },
  { id: 'a2', patientNumber: 'SH-4D15R', patientName: 'Sarah Ibrahim', reason: 'Specialist clinic', department: 'Cardiology', clinician: 'Dr. Musa', date: new Date().toISOString().slice(0, 10), time: '11:15', status: 'Scheduled' },
  { id: 'a3', patientNumber: 'SH-2K91P', patientName: 'Amaka Bello', reason: 'Lab / diagnostics', department: 'Laboratory', clinician: 'Lab desk', date: new Date().toISOString().slice(0, 10), time: '09:00', status: 'Checked in' },
]

const staffMembers: StaffMember[] = [
  { name: 'Dr. Adeyemi', role: 'Hospital Administrator', department: 'Administration', email: 'adeyemi@straphael.health', pin: '1001', status: 'Online', initials: 'DA', tone: 'bg-primary/15 text-primary' },
  { name: 'Nurse Chioma', role: 'Charge Nurse', department: 'Emergency', email: 'chioma@straphael.health', pin: '2048', status: 'Online', initials: 'NC', tone: avatarTones[0] },
  { name: 'Dr. Musa', role: 'Cardiology', department: 'Internal Medicine', email: 'musa@straphael.health', pin: '3310', status: 'Away', initials: 'DM', tone: avatarTones[1] },
  { name: 'Tunde Bakare', role: 'NFC Desk', department: 'Front Desk', email: 'tunde@straphael.health', pin: '4410', status: 'Online', initials: 'TB', tone: avatarTones[2] },
  { name: 'Grace Okon', role: 'Records Officer', department: 'Medical Records', email: 'grace@straphael.health', pin: '5501', status: 'Offline', initials: 'GO', tone: avatarTones[4] },
]

const navItems: [Page, typeof LayoutDashboard][] = [
  ['Overview', LayoutDashboard],
  ['Patients', Users],
  ['Queue', ListOrdered],
  ['NFC Cards', CreditCard],
  ['Register Patient', UserPlus],
  ['Add Switch Patient', Hospital],
  ['Emergency Profiles', HeartPulse],
  ['Activity', Activity],
  ['Staff', Stethoscope],
  ['Settings', Settings],
]

const visitReasons: VisitReason[] = [
  'General consultation',
  'Follow-up',
  'Lab / diagnostics',
  'Pharmacy refill',
  'Emergency',
  'NFC card service',
  'Records update',
  'Specialist clinic',
]

const reasonDepartment: Record<VisitReason, Department> = {
  'General consultation': 'OPD',
  'Follow-up': 'OPD',
  'Lab / diagnostics': 'Laboratory',
  'Pharmacy refill': 'Pharmacy',
  Emergency: 'Emergency',
  'NFC card service': 'Front desk',
  'Records update': 'Medical Records',
  'Specialist clinic': 'Cardiology',
}

const departmentPrefix: Record<Department, string> = {
  OPD: 'OPD',
  Laboratory: 'LAB',
  Pharmacy: 'PHM',
  Emergency: 'ER',
  'Front desk': 'FD',
  Cardiology: 'CAR',
  'Medical Records': 'REC',
}

const bloodOptions: BloodGroup[] = ['O+', 'A+', 'B+', 'AB+', 'O-', 'AB-']

const defaultState = (): WorkspaceState => ({
  hospital: HOME_HOSPITAL,
  patients: seedPatients,
  events: seedEvents,
  availableCards: seedAvailableCards,
  queue: seedQueue,
  appointments: seedAppointments,
})

function patientInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('')
}

function randomSwitchNumber() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let suffix = ''
  for (let i = 0; i < 5; i += 1) suffix += chars[Math.floor(Math.random() * chars.length)]
  return `SH-${suffix}`
}

function formatToday() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function normalizePatient(patient: Patient): Patient {
  return {
    ...patient,
    nin: patient.nin ?? '',
    originHospital: patient.originHospital || HOME_HOSPITAL,
    imported: Boolean(patient.imported),
    visitHistory: patient.visitHistory ?? [],
    records: patient.records ?? [],
  }
}

function lookupNetworkCardholder(query: string) {
  const key = query.trim().toUpperCase().replace(/\s+/g, '')
  if (!key) return null
  return networkCardholders.find(person => person.lookupIds.some(id => id.replace(/\s+/g, '').toUpperCase() === key) || person.number.replace(/\s+/g, '').toUpperCase() === key || person.card.replace(/\s+/g, '').toUpperCase() === key || person.nin === key) ?? null
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function nextTicketNumber(queue: QueueTicket[], department: Department) {
  const prefix = departmentPrefix[department]
  const max = queue
    .filter(ticket => ticket.department === department)
    .reduce((high, ticket) => {
      const n = Number(ticket.number.split('-')[1] ?? 0)
      return Number.isFinite(n) ? Math.max(high, n) : high
    }, 0)
  return `${prefix}-${String(max + 1).padStart(3, '0')}`
}

function logEvent(category: ActivityEvent['category'], title: string, detail: string): ActivityEvent {
  const tones: Record<ActivityEvent['category'], string> = {
    Patients: avatarTones[1],
    NFC: avatarTones[0],
    System: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
  }
  return { id: `${Date.now()}`, time: 'Just now', category, title, detail, tone: tones[category] }
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      {label}
      <div className="mt-2">{children}</div>
    </label>
  )
}

function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20 ${props.className ?? ''}`}
    />
  )
}

function SelectInput(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20 ${props.className ?? ''}`}
    />
  )
}

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <HeartPulse className="size-5" />
      </div>
      <div>
        <p className="font-semibold tracking-tight">
          switch<span className="text-primary">health</span>
        </p>
        <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">AJ Switch Global</p>
      </div>
    </div>
  )
}

function Status({ value }: { value: PatientStatus | 'Available' | 'Inactive' }) {
  const styles = {
    Active: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    Pending: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
    Suspended: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
    Available: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
    Inactive: 'bg-muted text-muted-foreground',
  }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${styles[value]}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {value}
    </span>
  )
}

function SuccessBanner({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
      <Check className="size-4 shrink-0" />
      {children}
    </div>
  )
}

function Sidebar({
  page,
  setPage,
  collapsed,
  setCollapsed,
  hospital,
  staff,
}: {
  page: Page
  setPage: (p: Page) => void
  collapsed: boolean
  setCollapsed: (v: boolean) => void
  hospital: string
  staff: StaffMember
}) {
  return (
    <aside className={`${collapsed ? 'w-[76px]' : 'w-[248px]'} sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-card px-3 py-5 transition-all md:flex`}>
      <div className="mb-8 flex items-center justify-between px-2">
        {!collapsed && <Logo />}
        <button aria-label="Collapse navigation" onClick={() => setCollapsed(!collapsed)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted">
          <Menu className="size-4" />
        </button>
      </div>
      <nav className="flex flex-1 flex-col gap-1">
        {navItems
          .filter(
            ([label]) =>
              label !== 'Staff' ||
              (staff.role !== 'Records Officer' && staff.role !== 'NFC Desk'),
          )
          .map(([label, Icon]) => (
          <button
            key={label}
            onClick={() => setPage(label)}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${page === label || (label === 'Patients' && page === 'Patient Profile') ? 'bg-primary/10 font-medium text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
          >
            <Icon className="size-[18px] shrink-0" />
            {!collapsed && <span>{label}</span>}
            {label === 'Register Patient' && !collapsed && (
              <span className="ml-auto rounded-md bg-primary px-1.5 py-0.5 text-[10px] text-primary-foreground">NEW</span>
            )}
          </button>
        ))}
      </nav>
      {!collapsed && (
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl bg-muted/60 p-3">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">SR</div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{hospital}</p>
                <p className="text-[11px] text-muted-foreground">Administrator</p>
              </div>
              <ChevronDown className="ml-auto size-4 text-muted-foreground" />
            </div>
          </div>
          <p className="px-1 text-[10px] leading-4 text-muted-foreground">Built by AJ Switch Global</p>
        </div>
      )}
    </aside>
  )
}

function Topbar({
  patients,
  setPage,
  theme,
  setTheme,
  onOpenPatient,
  staff,
  onLogout,
}: {
  patients: Patient[]
  setPage: (p: Page) => void
  theme: 'light' | 'dark'
  setTheme: (t: 'light' | 'dark') => void
  onOpenPatient: (patient: Patient) => void
  staff: StaffMember
  onLogout: () => void
}) {
  const [help, setHelp] = useState(false)
  const [notice, setNotice] = useState(false)
  const [query, setQuery] = useState('')
  const matches = query.trim().length > 1
    ? patients.filter(p => `${p.name} ${p.number} ${p.card}`.toLowerCase().includes(query.toLowerCase())).slice(0, 5)
    : []

  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-border bg-card/90 px-5 backdrop-blur md:px-8">
      <div className="flex items-center gap-3 md:hidden">
        <Logo />
      </div>
      <div className="relative hidden w-80 md:block">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          aria-label="Global search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              if (matches[0]) {
                onOpenPatient(matches[0])
                setQuery('')
              } else {
                setPage('Patients')
              }
            }
          }}
          placeholder="Search patients, cards..."
          className="h-10 w-full rounded-xl border border-border bg-muted/40 pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20"
        />
        {matches.length > 0 && (
          <div className="absolute top-12 z-20 w-full overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
            {matches.map(patient => (
              <button
                key={patient.number}
                onClick={() => {
                  onOpenPatient(patient)
                  setQuery('')
                }}
                className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm hover:bg-muted"
              >
                <span className={`flex size-8 items-center justify-center rounded-full text-xs font-semibold ${patient.tone}`}>{patient.initials}</span>
                <span className="min-w-0">
                  <span className="block truncate font-medium">{patient.name}</span>
                  <span className="font-mono text-xs text-muted-foreground">{patient.number}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="relative flex items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-2 rounded-full border border-border bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground sm:flex">
          <span className="size-2 rounded-full bg-emerald-500" />
          On duty · {staff.name.split(' ')[0]}
        </div>
        <button aria-label="Toggle color theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted">
          {theme === 'light' ? 'Dark' : 'Light'} mode
        </button>
        <button aria-label="Help" onClick={() => { setHelp(!help); setNotice(false) }} className="rounded-lg p-2 text-muted-foreground hover:bg-muted">
          <CircleHelp className="size-[18px]" />
        </button>
        <button aria-label="Notifications" onClick={() => { setNotice(!notice); setHelp(false) }} className="relative rounded-lg p-2 text-muted-foreground hover:bg-muted">
          <Bell className="size-[18px]" />
          <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-primary" />
        </button>
        <div className="hidden h-7 w-px bg-border sm:block" />
        <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary" title={staff.name}>{staff.initials}</div>
        <button aria-label="End shift" onClick={onLogout} className="rounded-lg p-2 text-muted-foreground hover:bg-muted">
          <LogOut className="size-4" />
        </button>
        {(help || notice) && (
          <div className="absolute right-0 top-12 z-10 w-72 rounded-2xl border border-border bg-card p-4 text-sm shadow-lg">
            <div className="flex items-center justify-between">
              <p className="font-semibold">{help ? 'Need help?' : 'Notifications'}</p>
              <button onClick={() => { setHelp(false); setNotice(false) }} aria-label="Close">
                <X className="size-4" />
              </button>
            </div>
            <p className="mt-2 leading-6 text-muted-foreground">
              {help
                ? 'Register a patient, assign an NFC card, then open the emergency profile from a tap or search.'
                : `${patients.filter(p => p.status === 'Pending').length} patient${patients.filter(p => p.status === 'Pending').length === 1 ? '' : 's'} waiting for card assignment.`}
            </p>
          </div>
        )}
      </div>
    </header>
  )
}

function Overview({ setPage, patients, onOpen, waiting, staffName }: { setPage: (p: Page) => void; patients: Patient[]; onOpen: (patient: Patient) => void; waiting: number; staffName: string }) {
  const activeCards = patients.filter(p => p.card !== 'Not assigned' && p.status !== 'Suspended').length
  const pending = patients.filter(p => p.status === 'Pending' || p.card === 'Not assigned').length
  const stats: [string, string, string, typeof Users, string][] = [
    ['Total Patients', String(patients.length), 'On file', Users, 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300'],
    ['Active NFC Cards', String(activeCards), patients.length ? `${Math.round((activeCards / patients.length) * 100)}%` : '0%', CreditCard, 'bg-teal-50 text-teal-600 dark:bg-teal-950/50 dark:text-teal-300'],
    ['In queue now', String(waiting), waiting ? 'Live line' : 'No wait', ListOrdered, 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300'],
    ['Emergency Profiles', String(patients.length), 'Ready', HeartPulse, 'bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-300'],
  ]
  const actions: [string, string, Page, typeof UserPlus][] = [
    ['Register Patient', 'Create a new health profile', 'Register Patient', UserPlus],
    ['Add Switch Patient', 'Look up an existing Switch ID', 'Add Switch Patient', Hospital],
    ['Assign NFC Card', 'Link a card to a patient', 'NFC Cards', CreditCard],
    ['Verify NFC Card', 'Check card status', 'NFC Cards', ShieldCheck],
    ['Line queue', 'Call next and manage wait times', 'Queue', ListOrdered],
    ['Emergency Profiles', 'Access medical IDs quickly', 'Emergency Profiles', HeartPulse],
    ['View Patients', 'Search the patient directory', 'Patients', Users],
    ['Activity Log', 'Review recent workspace events', 'Activity', Activity],
  ]

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-sm font-medium text-primary">{formatToday()}</p>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{greeting()}, {staffName}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Here&apos;s what&apos;s happening with your Switch Health cards today.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setPage('Register Patient')} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90">
            <Plus className="size-4" />
            Register Patient
          </button>
          <button onClick={() => setPage('NFC Cards')} className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium hover:bg-muted">
            <CreditCard className="size-4" />
            Scan / Verify
          </button>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value, note, Icon, accent]) => (
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm" key={label}>
            <div className="flex items-start justify-between">
              <div className={`flex size-10 items-center justify-center rounded-xl ${accent}`}>
                <Icon className="size-[19px]" />
              </div>
              <MoreHorizontal className="size-4 text-muted-foreground" />
            </div>
            <p className="mt-5 text-sm text-muted-foreground">{label}</p>
            <div className="mt-1 flex items-baseline gap-2">
              <p className="text-2xl font-semibold tracking-tight">{value}</p>
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{note}</span>
            </div>
          </div>
        ))}
      </div>
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Quick Actions</h2>
          <button onClick={() => setPage('Activity')} className="text-sm font-medium text-primary">View all</button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {actions.map(([title, desc, target, Icon]) => (
            <button key={title} onClick={() => setPage(target)} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-[18px]" />
              </span>
              <span>
                <span className="block text-sm font-medium">{title}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{desc}</span>
              </span>
              <ArrowUpRight className="ml-auto size-4 text-muted-foreground" />
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="font-semibold">Recent patients</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">Latest activity in your workspace</p>
          </div>
          <button onClick={() => setPage('Patients')} className="text-sm font-medium text-primary">View directory</button>
        </div>
        <div className="divide-y divide-border">
          {patients.slice(0, 4).map(p => (
            <button key={p.number} onClick={() => onOpen(p)} className="flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-muted/30">
              <span className={`flex size-9 items-center justify-center rounded-full text-xs font-semibold ${p.tone}`}>{p.initials}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{p.name}</span>
                <span className="font-mono text-xs text-muted-foreground">{p.number}</span>
              </span>
              <Status value={p.status} />
              <span className="hidden text-xs text-muted-foreground sm:block">{p.updated}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function Patients({
  setPage,
  patients,
  onOpen,
}: {
  setPage: (p: Page) => void
  patients: Patient[]
  onOpen: (patient: Patient) => void
}) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'All' | PatientStatus>('All')
  const filtered = patients.filter(p => (filter === 'All' || p.status === filter) && `${p.name} ${p.number} ${p.card} ${p.phone}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Patients</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage patients registered with your hospital.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setPage('Add Switch Patient')} className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium hover:bg-muted">
            <Hospital className="size-4" />
            Add existing Switch ID
          </button>
          <button onClick={() => setPage('Register Patient')} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">
            <Plus className="size-4" />
            Register Patient
          </button>
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name, Switch Number or card ID" className="h-11 w-full rounded-xl border border-border bg-card pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary/20" />
        </div>
        <select aria-label="Filter patients" value={filter} onChange={e => setFilter(e.target.value as typeof filter)} className="h-11 rounded-xl border border-border bg-card px-4 text-sm">
          <option>All</option>
          <option>Active</option>
          <option>Pending</option>
          <option>Suspended</option>
        </select>
      </div>
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/30 text-xs text-muted-foreground">
              <tr>
                {['Patient', 'Switch Number', 'NFC Card', 'Blood Group', 'Status', 'Last Updated'].map(h => (
                  <th className="px-5 py-3.5 font-medium" key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(p => (
                <tr key={p.number} className="hover:bg-muted/20">
                  <td className="px-5 py-4">
                    <button onClick={() => onOpen(p)} className="flex items-center gap-3 text-left">
                      <span className={`flex size-9 items-center justify-center rounded-full text-xs font-semibold ${p.tone}`}>{p.initials}</span>
                      <span>
                        <span className="block font-medium">{p.name}</span>
                        <span className="text-xs text-muted-foreground">{p.phone}</span>
                      </span>
                    </button>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs">{p.number}</td>
                  <td className="px-5 py-4 font-mono text-xs">{p.card}</td>
                  <td className="px-5 py-4">{p.blood}</td>
                  <td className="px-5 py-4"><Status value={p.status} /></td>
                  <td className="px-5 py-4 text-xs text-muted-foreground">{p.updated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="divide-y divide-border md:hidden">
          {filtered.map(p => (
            <button key={p.number} onClick={() => onOpen(p)} className="flex w-full items-center gap-3 p-4 text-left">
              <span className={`flex size-9 items-center justify-center rounded-full text-xs font-semibold ${p.tone}`}>{p.initials}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{p.name}</span>
                <span className="font-mono text-xs text-muted-foreground">{p.number} · {p.card}</span>
              </span>
              <Status value={p.status} />
            </button>
          ))}
        </div>
        {filtered.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No patients found.</p>}
      </div>
    </div>
  )
}

function RecordsIntake({ files, onAdd }: { files: string[]; onAdd: (label: string) => void }) {
  const [source, setSource] = useState<'upload' | 'camera' | 'scan'>('upload')
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex items-center gap-2">
            <FileHeart className="size-5 text-primary" />
            <h2 className="font-semibold">Digitize old records</h2>
          </div>
          <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">Upload archived patient files or capture paper records with a camera or scanner.</p>
        </div>
        <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{files.length} files added</span>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {(
          [
            ['upload', 'Upload files', 'PDF, JPG or PNG', Upload, 'Archived record.pdf'],
            ['camera', 'Use camera', 'Capture a paper file', Camera, 'Camera capture.jpg'],
            ['scan', 'Scan document', 'Connect a scanner', ScanLine, 'Scanned document.pdf'],
          ] as const
        ).map(([key, title, hint, Icon, file]) => (
          <button
            key={key}
            onClick={() => {
              setSource(key)
              onAdd(file)
            }}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${source === key ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted'}`}
          >
            <Icon className="size-5 text-primary" />
            <span>
              <span className="block text-sm font-medium">{title}</span>
              <span className="block text-xs text-muted-foreground">{hint}</span>
            </span>
          </button>
        ))}
      </div>
      {files.length > 0 && (
        <div className="mt-4 flex flex-col gap-2">
          {files.slice(-4).map((file, index) => (
            <div key={`${file}-${index}`} className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2.5 text-sm">
              <span className="flex items-center gap-2">
                <Check className="size-4 text-emerald-600" />
                {file}
              </span>
              <span className="text-xs text-muted-foreground">Attached</span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function Register({
  setPage,
  availableCards,
  onComplete,
  onViewPatient,
}: {
  setPage: (p: Page) => void
  availableCards: string[]
  onComplete: (patient: Patient) => void
  onViewPatient: () => void
}) {
  const [step, setStep] = useState(1)
  const [done, setDone] = useState(false)
  const [name, setName] = useState('')
  const [dob, setDob] = useState('1992-06-18')
  const [phone, setPhone] = useState('+234 ')
  const [nin, setNin] = useState('')
  const [blood, setBlood] = useState<BloodGroup>('O+')
  const [condition, setCondition] = useState('')
  const [allergies, setAllergies] = useState('')
  const [emergencyContact, setEmergencyContact] = useState('')
  const [records, setRecords] = useState<string[]>([])
  const [registered, setRegistered] = useState<{ number: string; card: string }>({ number: '', card: '' })
  const nextCard = availableCards[0] ?? `SH-NFC-${String(Math.floor(100000 + Math.random() * 900000))}`
  const labels = ['Personal', 'Medical', 'Emergency', 'NFC Card', 'Review']

  if (done) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-5 py-12 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
          <Check className="size-8" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold">Patient Successfully Registered</h1>
          <p className="mt-2 text-sm text-muted-foreground">{name || 'New patient'} has been registered and assigned a Switch Health NFC card.</p>
        </div>
        <div className="grid w-full gap-3 rounded-2xl border border-border bg-card p-5 text-left sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Switch Number</p>
            <p className="mt-1 font-mono text-sm font-medium">{registered.number}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">NFC Card</p>
            <p className="mt-1 font-mono text-sm font-medium">{registered.card}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Status</p>
            <p className="mt-1 text-sm font-medium text-emerald-600">Active</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={onViewPatient} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">View Patient</button>
          <button
            onClick={() => {
              setDone(false)
              setStep(1)
              setName('')
              setNin('')
              setRecords([])
            }}
            className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium"
          >
            Register Another
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-7">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Register Patient</h1>
        <p className="mt-1 text-sm text-muted-foreground">Create a new health profile and connect an NFC card. If they already have a Switch card from another hospital, add them by Switch ID instead.</p>
        <button onClick={() => setPage('Add Switch Patient')} className="mt-3 text-sm font-medium text-primary">Add existing Switch ID</button>
      </div>
      <div className="flex items-center justify-between overflow-x-auto rounded-2xl border border-border bg-card p-4 sm:px-7">
        {labels.map((label, i) => (
          <div key={label} className="flex shrink-0 items-center gap-2">
            <div className={`flex size-8 items-center justify-center rounded-full text-xs font-semibold ${step > i + 1 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : step === i + 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
              {step > i + 1 ? <Check className="size-4" /> : i + 1}
            </div>
            <span className={`hidden text-xs sm:inline ${step === i + 1 ? 'font-medium' : 'text-muted-foreground'}`}>{label}</span>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
        <h2 className="font-semibold">{labels[step - 1]} information</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {step === 1 && "Enter the patient's basic identity details."}
          {step === 2 && 'Add essential medical information for emergency access.'}
          {step === 3 && 'Add emergency contact details used during a crisis.'}
          {step === 4 && 'Tap or assign an available NFC card, and attach paper records.'}
          {step === 5 && 'Review the profile before saving it to the workspace.'}
        </p>
        {step === 1 && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Full name"><TextInput value={name} onChange={e => setName(e.target.value)} placeholder="e.g. David Chukwu" /></Field>
            <Field label="Date of birth"><TextInput type="date" value={dob} onChange={e => setDob(e.target.value)} /></Field>
            <Field label="Phone number"><TextInput value={phone} onChange={e => setPhone(e.target.value)} placeholder="+234 800 000 0000" /></Field>
            <Field label="NIN (11 digits)"><TextInput value={nin} onChange={e => setNin(e.target.value.replace(/\D/g, ''))} placeholder="23456789012" maxLength={11} /></Field>
            <Field label="Blood group">
              <SelectInput value={blood} onChange={e => setBlood(e.target.value as BloodGroup)}>
                {bloodOptions.map(option => <option key={option}>{option}</option>)}
              </SelectInput>
            </Field>
          </div>
        )}
        {step === 2 && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Primary condition"><TextInput value={condition} onChange={e => setCondition(e.target.value)} placeholder="e.g. Asthma" /></Field>
            <Field label="Allergies"><TextInput value={allergies} onChange={e => setAllergies(e.target.value)} placeholder="e.g. Penicillin" /></Field>
          </div>
        )}
        {step === 3 && (
          <div className="mt-6">
            <Field label="Emergency contact"><TextInput value={emergencyContact} onChange={e => setEmergencyContact(e.target.value)} placeholder="Name · phone number" /></Field>
          </div>
        )}
        {step === 4 && (
          <div className="mt-6 flex flex-col gap-4">
            <div className="rounded-xl bg-muted/50 p-4 text-sm">
              Available NFC card: <span className="font-mono font-medium">{nextCard}</span> · Ready to assign
            </div>
            <RecordsIntake files={records} onAdd={label => setRecords(current => [...current, label])} />
          </div>
        )}
        {step === 5 && (
          <div className="mt-6 grid gap-3 rounded-xl bg-muted/50 p-4 text-sm sm:grid-cols-2">
            <p><span className="text-muted-foreground">Name:</span> {name.trim() || 'New Patient'}</p>
            <p><span className="text-muted-foreground">Blood:</span> {blood}</p>
            <p><span className="text-muted-foreground">Condition:</span> {condition || 'None recorded'}</p>
            <p><span className="text-muted-foreground">Allergies:</span> {allergies || 'None recorded'}</p>
            <p><span className="text-muted-foreground">NIN:</span> {nin || 'Not provided'}</p>
            <p className="sm:col-span-2"><span className="text-muted-foreground">Emergency:</span> {emergencyContact || 'On file later'}</p>
            <p className="sm:col-span-2"><span className="text-muted-foreground">NFC card:</span> {nextCard}</p>
          </div>
        )}
        <div className="mt-8 flex justify-between">
          <button disabled={step === 1} onClick={() => setStep(step - 1)} className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium disabled:opacity-40">Back</button>
          <button
            onClick={() => {
              if (step < 5) {
                setStep(step + 1)
                return
              }
              const number = randomSwitchNumber()
              if (nin && !/^\d{11}$/.test(nin)) return
              const patient: Patient = {
                name: name.trim() || 'New Patient',
                initials: patientInitials(name) || 'NP',
                number,
                card: nextCard,
                blood,
                status: 'Active',
                updated: 'Just now',
                tone: avatarTones[Math.floor(Math.random() * avatarTones.length)],
                phone: phone.trim() || 'Not provided',
                nin: nin.trim() || 'Not provided',
                dob,
                condition: condition.trim() || 'None recorded',
                allergies: allergies.trim() || 'None recorded',
                emergencyContact: emergencyContact.trim() || 'On file',
                records,
                originHospital: HOME_HOSPITAL,
                imported: false,
                visitHistory: [],
              }
              setRegistered({ number, card: nextCard })
              onComplete(patient)
              setDone(true)
            }}
            className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
          >
            {step === 5 ? 'Register patient' : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  )
}

function ImportSwitchPatient({
  patients,
  hospital,
  onAdd,
  onOpen,
}: {
  patients: Patient[]
  hospital: string
  onAdd: (patient: Patient) => void
  onOpen: (patient: Patient) => void
}) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const [query, setQuery] = useState('')
  const [ninQuery, setNinQuery] = useState('')
  const [error, setError] = useState('')
  const [found, setFound] = useState<NetworkCardholder | null>(null)
  const [saved, setSaved] = useState<Patient | null>(null)

  const lookup = () => {
    const match = lookupNetworkCardholder(query)
    if (!match) {
      setError('No Switch record found. Check the Switch ID or NFC number and try again.')
      setFound(null)
      return
    }
    setError('')
    setFound(match)
    setStep(2)
  }

  const lookupByNin = () => {
    if (!/^\d{11}$/.test(ninQuery)) {
      setError('NIN must be exactly 11 digits')
      setFound(null)
      return
    }
    const match = lookupNetworkCardholder(ninQuery)
    if (!match) {
      setError('No Switch record found with that NIN')
      setFound(null)
      return
    }
    setError('')
    setFound(match)
    setStep(2)
  }

  const addToHospital = () => {
    if (!found) return
    const existing = patients.find(p => p.number === found.number || p.card === found.card)
    if (existing) {
      const merged: Patient = {
        ...existing,
        originHospital: existing.originHospital || found.originHospital,
        imported: true,
        visitHistory: [
          ...found.visitHistory,
          ...existing.visitHistory.filter(visit => !found.visitHistory.some(other => other.hospital === visit.hospital && other.date === visit.date && other.summary === visit.summary)),
        ],
        updated: 'Just now',
      }
      onAdd(merged)
      setSaved(merged)
      setStep(4)
      return
    }
    const patient: Patient = {
      ...found,
      imported: true,
      updated: 'Just now',
      visitHistory: found.visitHistory,
    }
    onAdd(patient)
    setSaved(patient)
    setStep(4)
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-7">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Add existing Switch patient</h1>
        <p className="mt-1 text-sm text-muted-foreground">Look up a Switch ID issued at another hospital, confirm vita details, then save the record and history here.</p>
      </div>
      <div className="flex items-center justify-between overflow-x-auto rounded-2xl border border-border bg-card p-4 sm:px-7">
        {['Switch ID', 'Confirm vita', 'Add to system', 'History saved'].map((label, i) => (
          <div key={label} className="flex shrink-0 items-center gap-2">
            <div className={`flex size-8 items-center justify-center rounded-full text-xs font-semibold ${step > i + 1 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : step === i + 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
              {step > i + 1 ? <Check className="size-4" /> : i + 1}
            </div>
            <span className={`hidden text-xs sm:inline ${step === i + 1 ? 'font-medium' : 'text-muted-foreground'}`}>{label}</span>
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
          <h2 className="font-semibold">Enter Switch ID</h2>
          <p className="mt-1 text-sm text-muted-foreground">Use the Switch Number printed on the card (SH-xxxxx) or the NFC ID.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <TextInput value={query} onChange={e => setQuery(e.target.value)} placeholder="e.g. SH-3N88T or SH-NFC-110204" className="font-mono" />
            <button onClick={lookup} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">Look up</button>
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <TextInput value={ninQuery} onChange={e => setNinQuery(e.target.value.replace(/\D/g, ''))} placeholder="Search by NIN (11 digits)" className="font-mono" maxLength={11} />
            <button onClick={lookupByNin} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">Find by NIN</button>
          </div>
          {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
          <p className="mt-4 text-xs text-muted-foreground">Network examples: SH-3N88T, SH-6P10C, SH-1H55W, SH-5R72M · NIN: 23456789012</p>
        </div>
      )}

      {step === 2 && found && (
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
          <h2 className="font-semibold">Confirm vita information</h2>
          <p className="mt-1 text-sm text-muted-foreground">Verify this is the correct cardholder before adding them to {hospital}.</p>
          <div className="mt-6 flex items-start gap-4">
            <span className={`flex size-14 items-center justify-center rounded-2xl text-sm font-semibold ${found.tone}`}>{found.initials}</span>
            <div>
              <p className="text-lg font-semibold">{found.name}</p>
              <p className="font-mono text-sm text-muted-foreground">{found.number} · {found.card}</p>
              <p className="mt-1 text-xs text-muted-foreground">Issued at {found.originHospital}</p>
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              ['Date of birth', found.dob],
              ['Blood group', found.blood],
              ['Phone', found.phone],
              ['Condition', found.condition],
              ['Allergies', found.allergies],
              ['Emergency contact', found.emergencyContact],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-muted/50 p-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 text-sm font-medium">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex justify-between">
            <button onClick={() => { setStep(1); setFound(null) }} className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium">Back</button>
            <button onClick={() => setStep(3)} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">Confirm identity</button>
          </div>
        </div>
      )}

      {step === 3 && found && (
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
          <h2 className="font-semibold">Add to this hospital</h2>
          <p className="mt-1 text-sm text-muted-foreground">{found.name} will be added to {hospital}. Their Switch card stays the same. History from other hospitals is copied into your records.</p>
          <div className="mt-5 rounded-xl bg-muted/50 p-4 text-sm">
            {patients.some(p => p.number === found.number || p.card === found.card)
              ? 'This Switch ID is already on file. Confirming will refresh vita details and merge outside-hospital history.'
              : 'New to this hospital. The existing NFC card will be recognized at the desk.'}
          </div>
          <div className="mt-8 flex justify-between">
            <button onClick={() => setStep(2)} className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium">Back</button>
            <button onClick={addToHospital} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">Add to system</button>
          </div>
        </div>
      )}

      {step === 4 && saved && (
        <div className="flex flex-col gap-5">
          <SuccessBanner>{saved.name} is now on file at {hospital}. History from other hospitals has been saved.</SuccessBanner>
          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
            <h2 className="font-semibold">History from other hospitals</h2>
            <p className="mt-1 text-sm text-muted-foreground">These visits are stored with the patient record and stay available for clinicians here.</p>
            <div className="mt-4 divide-y divide-border rounded-xl border border-border">
              {saved.visitHistory.map(visit => (
                <div key={`${visit.hospital}-${visit.date}-${visit.summary}`} className="px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium">{visit.hospital}</p>
                    <span className="text-xs text-muted-foreground">{visit.date}</span>
                  </div>
                  <p className="mt-1 text-sm">{visit.reason} · {visit.clinician}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{visit.summary}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <button onClick={() => onOpen(saved)} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">Open profile</button>
              <button
                onClick={() => {
                  setStep(1)
                  setQuery('')
                  setFound(null)
                  setSaved(null)
                }}
                className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium"
              >
                Add another Switch ID
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

function StaffLogin({ onLogin }: { onLogin: (staff: StaffMember) => void }) {
  const [email, setEmail] = useState(staffMembers[3].email)
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const selected = staffMembers.find(member => member.email === email) ?? staffMembers[0]

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-5 py-10 text-foreground">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Lock className="size-5" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Staff daily login</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in each day to run the hospital workspace. Your shift is valid until midnight.</p>
          <p className="mt-2 text-xs font-medium text-primary">{formatToday()}</p>
          <div className="mt-6 flex flex-col gap-4">
            <Field label="On-duty staff">
              <SelectInput value={email} onChange={e => setEmail(e.target.value)}>
                {staffMembers.map(member => (
                  <option key={member.email} value={member.email}>{member.name} · {member.role}</option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Staff PIN">
              <TextInput type="password" inputMode="numeric" autoComplete="off" value={pin} onChange={e => setPin(e.target.value)} placeholder="4-digit PIN" />
            </Field>
            {error && <p className="text-sm text-rose-600">{error}</p>}
            <button
              onClick={() => {
                if (pin.trim() !== selected.pin) {
                  setError('Incorrect PIN for this staff account.')
                  return
                }
                onLogin(selected)
              }}
              className="mt-2 rounded-xl bg-primary py-2.5 text-sm font-medium text-primary-foreground"
            >
              Start shift
            </button>
          </div>
          <p className="mt-5 text-xs leading-5 text-muted-foreground">PINs are issued by hospital administration. Front desk: Tunde Bakare · 4410. Administrator: Dr. Adeyemi · 1001.</p>
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">Switch Health · AJ Switch Global</p>
      </div>
    </div>
  )
}

function Nfc({
  patients,
  availableCards,
  onVerify,
  onAssign,
  onOpen,
}: {
  patients: Patient[]
  availableCards: string[]
  onVerify: (patient: Patient) => void
  onAssign: (patient: Patient) => void
  onOpen: (patient: Patient) => void
}) {
  const [scanning, setScanning] = useState(false)
  const [verified, setVerified] = useState<Patient | null>(null)
  const [assignment, setAssignment] = useState<{ patient: Patient; card: string; step: number; complete: boolean } | null>(null)
  const assigned = patients.filter(p => p.card !== 'Not assigned')
  const pending = patients.filter(p => p.card === 'Not assigned')
  const inactive = patients.filter(p => p.status === 'Suspended').length
  const assignmentSteps = ['Checking patient details', 'Verifying card availability', 'Linking card to patient profile']

  useEffect(() => {
    if (!assignment || assignment.complete) return
    const timeout = window.setTimeout(() => {
      const nextStep = assignment.step + 1
      if (nextStep === assignmentSteps.length) {
        onAssign(assignment.patient)
        setAssignment({ ...assignment, step: nextStep, complete: true })
      } else {
        setAssignment({ ...assignment, step: nextStep })
      }
    }, 700)
    return () => window.clearTimeout(timeout)
  }, [assignment, onAssign])

  const startAssignment = (patient: Patient) => {
    const card = availableCards[0]
    if (!card) return
    setAssignment({ patient, card, step: 0, complete: false })
  }

  const scan = (patient?: Patient) => {
    setScanning(true)
    window.setTimeout(() => {
      setScanning(false)
      const target = patient ?? assigned[0] ?? patients[0]
      if (target) {
        setVerified(target)
        onVerify(target)
      }
    }, 900)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">NFC Cards</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage your hospital&apos;s Switch Health NFC inventory.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium ${scanning ? 'border-primary/30 bg-primary/10 text-primary' : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'}`}>
            <Radio className={`size-3.5 ${scanning ? 'animate-pulse' : ''}`} />
            {scanning ? 'NFC reader active' : 'NFC reader ready'}
          </div>
          <button onClick={() => scan()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">
            <ShieldCheck className="size-4" />
            {scanning ? 'Scanning...' : 'Verify Card'}
          </button>
        </div>
      </div>
      {verified && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 sm:flex-row sm:items-center">
          <span className="flex items-center gap-2">
            <Check className="size-4" />
            {verified.card} is {verified.status === 'Active' ? 'active' : verified.status.toLowerCase()} and assigned to {verified.name}.
          </span>
          <button onClick={() => onOpen(verified)} className="font-medium underline">Open profile</button>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Total Cards', String(assigned.length + availableCards.length + pending.length)],
          ['Assigned', String(assigned.length)],
          ['Available', String(availableCards.length)],
          ['Inactive', String(inactive)],
        ].map(([a, b]) => (
          <div className="rounded-2xl border border-border bg-card p-5" key={a}>
            <p className="text-sm text-muted-foreground">{a}</p>
            <p className="mt-2 text-2xl font-semibold">{b}</p>
            <div className="mt-3 h-1.5 rounded-full bg-muted">
              <div className="h-full w-4/5 rounded-full bg-primary" />
            </div>
          </div>
        ))}
      </div>
      {pending.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/30">
          <h2 className="font-semibold">Waiting for assignment</h2>
          <p className="mt-1 text-sm text-muted-foreground">These patients have a Switch Number but no NFC card yet.</p>
          <div className="mt-4 flex flex-col gap-2">
            {pending.map(patient => (
              <div key={patient.number} className="flex flex-col gap-2 rounded-xl bg-card px-4 py-3 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{patient.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{patient.number}</p>
                </div>
                <button onClick={() => startAssignment(patient)} disabled={availableCards.length === 0 || assignment !== null} className="rounded-xl bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:opacity-40">
                  Assign next card
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-semibold">Card inventory</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Recently issued and available cards</p>
        </div>
        <div className="divide-y divide-border">
          {patients.map(p => (
            <div className="flex items-center gap-4 px-5 py-4" key={p.number}>
              <div className="flex size-10 items-center justify-center rounded-xl bg-muted text-primary">
                <CreditCard className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-sm font-medium">{p.card}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{p.card === 'Not assigned' ? 'Available for assignment' : `${p.name} · assigned`}</p>
              </div>
              <Status value={p.card === 'Not assigned' ? 'Available' : p.status === 'Suspended' ? 'Inactive' : 'Active'} />
              {p.card !== 'Not assigned' && (
                <button onClick={() => scan(p)} aria-label={`Verify ${p.card}`} className="rounded-lg p-2 text-muted-foreground hover:bg-muted">
                  <ShieldCheck className="size-4" />
                </button>
              )}
            </div>
          ))}
          {availableCards.map(card => (
            <div className="flex items-center gap-4 px-5 py-4" key={card}>
              <div className="flex size-10 items-center justify-center rounded-xl bg-muted text-primary">
                <CreditCard className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-sm font-medium">{card}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">In hospital pool · unassigned</p>
              </div>
              <Status value="Available" />
            </div>
          ))}
        </div>
      </div>
      {assignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="presentation">
          <section role="dialog" aria-modal="true" aria-labelledby="card-assignment-title" aria-live="polite" className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            {assignment.complete ? (
              <>
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  <Check className="size-7" />
                </div>
                <div className="mt-4 text-center">
                  <h2 id="card-assignment-title" className="text-xl font-semibold">Card assignment confirmed</h2>
                  <p className="mt-2 text-sm text-muted-foreground">The card has been linked to this patient profile.</p>
                </div>
                <div className="mt-5 space-y-3 rounded-xl bg-muted/50 p-4 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">NFC card</p>
                    <p className="mt-1 font-mono font-medium">{assignment.card}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Assigned to</p>
                    <p className="mt-1 font-medium">{assignment.patient.name} · {assignment.patient.number}</p>
                  </div>
                </div>
                <button onClick={() => setAssignment(null)} className="mt-5 w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">
                  Done
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Sparkles className="size-5" />
                  </span>
                  <div>
                    <h2 id="card-assignment-title" className="font-semibold">AI card setup assistant</h2>
                    <p className="text-xs text-muted-foreground">Preparing {assignment.card} for {assignment.patient.name}</p>
                  </div>
                </div>
                <div className="mt-5 space-y-3">
                  {assignmentSteps.map((step, index) => {
                    const complete = index < assignment.step
                    const active = index === assignment.step
                    return (
                      <div key={step} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${active ? 'bg-primary/5 text-foreground' : 'text-muted-foreground'}`}>
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted">
                          {complete ? <Check className="size-4 text-emerald-600" /> : active ? <LoaderCircle className="size-4 animate-spin text-primary" /> : <span className="text-xs">{index + 1}</span>}
                        </span>
                        {step}
                      </div>
                    )
                  })}
                </div>
                <p className="mt-4 rounded-lg bg-muted/50 px-3 py-2 text-xs leading-5 text-muted-foreground">
                  Guided demo flow — physical NFC encoding and AI services are not connected in this prototype.
                </p>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

function NfcScanModal({
  open,
  patient,
  availableCards,
  onConfirm,
  onCancel,
}: {
  open: boolean
  patient: Patient
  availableCards: string[]
  onConfirm: (card: string) => void
  onCancel: () => void
}) {
  const [scanned, setScanned] = useState('')
  const [error, setError] = useState('')
  const [scanning, setScanning] = useState(false)

  const validate = () => {
    const value = scanned.trim().toUpperCase()
    if (!/^SH-NFC-\d{6}$/.test(value)) return 'Enter a valid NFC card number (e.g. SH-NFC-004825)'
    const hasAssignedCard = patient.card && patient.card !== 'Not assigned'
    if (hasAssignedCard && value !== patient.card) return 'Scanned card is not assigned to this patient'
    if (!hasAssignedCard && !availableCards.includes(value)) return 'Card is not in the available NFC pool'
    return null
  }

  const handleConfirm = () => {
    const problem = validate()
    if (problem) {
      setError(problem)
      return
    }
    setScanning(true)
    setTimeout(() => {
      setScanning(false)
      onConfirm(scanned.trim().toUpperCase())
    }, 500)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="nfc-scan-title" onClick={onCancel}>
      <section className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-2 mb-2">
          <CreditCard className="size-5 text-primary" />
          <h2 id="nfc-scan-title" className="font-semibold">Scan NFC Card</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">Tap or scan the patient&apos;s Switch Health NFC card before the ticket is issued.</p>
        <div className="mt-5 flex flex-col gap-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">NFC card number</label>
          <input
            autoFocus
            value={scanned}
            onChange={e => {
              setScanned(e.target.value)
              setError('')
            }}
            placeholder="SH-NFC-004825"
            className="rounded-xl border px-3 py-2.5 text-sm focus-2:ring-2 focus-2:ring-primary"
          />
          {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
          <p className="text-xs text-muted-foreground">
            {patient.card && patient.card !== 'Not assigned' ? `Assigned card: ${patient.card}` : 'No card assigned — scan a card from the available pool.'}
          </p>
        </div>
        <div className="mt-6 flex items-center justify-end gap-2">
          <button onClick={onCancel} className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium">Cancel</button>
          <button onClick={handleConfirm} disabled={scanning} className={`rounded-xl px-4 py-2.5 text-sm font-medium text-primary-foreground ${scanning ? 'bg-primary/20' : 'bg-primary'}`}>
            {scanning ? <ScanLine className="size-4 animate-spin" /> : <Check className="size-4" />}{' '}
            Confirm scan
          </button>
        </div>
      </section>
    </div>
  )
}

function Emergency({
  patients,
  onOpen,
}: {
  patients: Patient[]
  onOpen: (patient: Patient) => void
}) {
  const [emergencySearch, setEmergencySearch] = useState('')
  const filtered = patients.filter(p => {
    const q = emergencySearch.toLowerCase().trim()
    if (!q) return true
    return p.name.toLowerCase().includes(q) || p.number.toLowerCase().includes(q) || p.nin.toLowerCase().includes(q)
  })
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Emergency Profiles</h1>
        <p className="mt-1 text-sm text-muted-foreground">Open a full patient page, choose the reason for visit, then check them into the line.</p>
      </div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <TextInput value={emergencySearch} onChange={e => setEmergencySearch(e.target.value)} placeholder="Search by name, ID, or NIN" className="flex-1" />
        <button onClick={() => setEmergencySearch('')} className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted">Clear</button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map(p => (
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm" key={p.number}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className={`flex size-11 items-center justify-center rounded-full text-sm font-semibold ${p.tone}`}>{p.initials}</span>
                <div>
                  <p className="font-medium">{p.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{p.number}</p>
                </div>
              </div>
              <Status value={p.status} />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-muted/50 p-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Blood group</p>
                <p className="mt-1 font-semibold">{p.blood}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Condition</p>
                <p className="mt-1 font-medium">{p.condition}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Allergies</p>
                <p className="mt-1 font-medium">{p.allergies}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">NFC card</p>
                <p className="mt-1 truncate font-mono text-[11px]">{p.card}</p>
              </div>
            </div>
            <button onClick={() => onOpen(p)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm font-medium hover:bg-muted">
              <ArrowUpRight className="size-4" />
              Open profile
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

function PatientProfile({
  patient,
  onBack,
  onCheckIn,
  onBook,
  onAddRecords,
}: {
  patient: Patient
  onBack: () => void
  onCheckIn: (reason: VisitReason, notes: string) => QueueTicket
  onBook: (reason: VisitReason, date: string, time: string, clinician: string) => void
  onAddRecords: (records: string[]) => void
}) {
  const [reason, setReason] = useState<VisitReason>('General consultation')
  const [notes, setNotes] = useState('')
  const [ticket, setTicket] = useState<QueueTicket | null>(null)
  const [apptDate, setApptDate] = useState(new Date().toISOString().slice(0, 10))
  const [apptTime, setApptTime] = useState('11:00')
  const [clinician, setClinician] = useState('Dr. Adeyemi')
  const [booked, setBooked] = useState(false)
  const [recordTitle, setRecordTitle] = useState('')
  const cameraInput = useRef<HTMLInputElement>(null)
  const uploadInput = useRef<HTMLInputElement>(null)
  const department = reasonDepartment[reason]

  return (
    <div className="flex flex-col gap-6">
      <button onClick={onBack} className="inline-flex w-fit items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" />
        Back to directory
      </button>
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <span className={`flex size-16 items-center justify-center rounded-2xl text-lg font-semibold ${patient.tone}`}>{patient.initials}</span>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-primary">Patient profile</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight">{patient.name}</h1>
              <p className="mt-1 font-mono text-sm text-muted-foreground">{patient.number} · {patient.card}</p>
            </div>
          </div>
          <Status value={patient.status} />
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Blood group', patient.blood],
            ['Date of birth', patient.dob],
            ['Phone', patient.phone],
            ['Primary condition', patient.condition],
            ['Allergies', patient.allergies],
            ['Emergency contact', patient.emergencyContact],
            ['Last updated', patient.updated],
            ['Home hospital', patient.originHospital],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-muted/50 p-3">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="mt-1 text-sm font-medium">{value}</p>
            </div>
          ))}
        </div>
      </div>
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <h2 className="font-semibold">Medical records</h2>
            <p className="mt-1 text-sm text-muted-foreground">Add a paper record with the camera, upload a file or enter a record name.</p>
          </div>
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{patient.records.length} records</span>
        </div>
        <input
          ref={cameraInput}
          type="file"
          accept="image/*"
          capture="environment"
          multiple
          className="sr-only"
          aria-label="Capture medical record with camera"
          onChange={event => {
            const files = Array.from(event.currentTarget.files ?? [])
            if (files.length) onAddRecords(files.map(file => file.name))
            event.currentTarget.value = ''
          }}
        />
        <input
          ref={uploadInput}
          type="file"
          accept=".pdf,image/*,application/pdf"
          multiple
          className="sr-only"
          aria-label="Upload medical record files"
          onChange={event => {
            const files = Array.from(event.currentTarget.files ?? [])
            if (files.length) onAddRecords(files.map(file => file.name))
            event.currentTarget.value = ''
          }}
        />
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => cameraInput.current?.click()} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">
            <Camera className="size-4" />
            Take photo
          </button>
          <button onClick={() => uploadInput.current?.click()} className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-muted">
            <Upload className="size-4" />
            Upload or scan files
          </button>
        </div>
        <form
          className="mt-4 flex flex-col gap-2 sm:flex-row"
          onSubmit={event => {
            event.preventDefault()
            const title = recordTitle.trim()
            if (!title) return
            onAddRecords([title])
            setRecordTitle('')
          }}
        >
          <TextInput value={recordTitle} onChange={event => setRecordTitle(event.target.value)} placeholder="Enter a record name (e.g. Lab results)" aria-label="Record name" />
          <button type="submit" disabled={!recordTitle.trim()} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50">
            <Plus className="size-4" />
            Add record
          </button>
        </form>
        <div className="mt-4 divide-y divide-border rounded-xl border border-border">
          {patient.records.length === 0 && <p className="p-4 text-sm text-muted-foreground">No records attached yet.</p>}
          {patient.records.map((record, index) => (
            <div key={`${record}-${index}`} className="flex items-center gap-2 px-4 py-3 text-sm">
              <FileHeart className="size-4 shrink-0 text-primary" />
              <span className="break-all">{record}</span>
            </div>
          ))}
        </div>
      </section>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
          <h2 className="font-semibold">Reason for visit</h2>
          <p className="mt-1 text-sm text-muted-foreground">The representative selects why the patient is here, then checks them into the matching line.</p>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {visitReasons.map(item => (
              <button
                key={item}
                onClick={() => { setReason(item); setTicket(null); setBooked(false) }}
                className={`rounded-xl border px-4 py-3 text-left text-sm transition ${reason === item ? 'border-primary bg-primary/10 font-medium text-primary' : 'border-border hover:bg-muted'}`}
              >
                <span className="block">{item}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{reasonDepartment[item]}</span>
              </button>
            ))}
          </div>
          <Field label="Visit notes">
            <TextInput value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional note for the clinician or desk" />
          </Field>
          <button
            onClick={() => setTicket(onCheckIn(reason, notes))}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
          >
            <ListOrdered className="size-4" />
            Check in to {department} line
          </button>
          {ticket && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
              Ticket <span className="font-mono font-semibold">{ticket.number}</span> issued for {ticket.department}. Estimated wait {ticket.waitMins} min.
            </div>
          )}
        </section>
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
          <h2 className="font-semibold">Book appointment</h2>
          <p className="mt-1 text-sm text-muted-foreground">Schedule a future slot instead of joining the live line.</p>
          <div className="mt-5 flex flex-col gap-4">
            <Field label="Date"><TextInput type="date" value={apptDate} onChange={e => setApptDate(e.target.value)} /></Field>
            <Field label="Time"><TextInput type="time" value={apptTime} onChange={e => setApptTime(e.target.value)} /></Field>
            <Field label="Clinician">
              <SelectInput value={clinician} onChange={e => setClinician(e.target.value)}>
                <option>Dr. Adeyemi</option>
                <option>Dr. Musa</option>
                <option>Nurse Chioma</option>
                <option>Lab desk</option>
              </SelectInput>
            </Field>
          </div>
          <button
            onClick={() => {
              onBook(reason, apptDate, apptTime, clinician)
              setBooked(true)
            }}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-muted"
          >
            <CalendarDays className="size-4" />
            {booked ? 'Appointment saved' : 'Save appointment'}
          </button>
        </section>
      </div>
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
        <h2 className="font-semibold">Visit history</h2>
        <p className="mt-1 text-sm text-muted-foreground">Care from this hospital and other Switch Health facilities on the cardholder&apos;s record.</p>
        <div className="mt-4 divide-y divide-border rounded-xl border border-border">
          {patient.visitHistory.length === 0 && <p className="p-4 text-sm text-muted-foreground">No prior visits on file.</p>}
          {patient.visitHistory.map(visit => (
            <div key={`${visit.hospital}-${visit.date}-${visit.reason}`} className="px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium">{visit.hospital}</p>
                <span className="text-xs text-muted-foreground">{visit.date}</span>
              </div>
              <p className="mt-1 text-sm">{visit.reason} · {visit.clinician}</p>
              <p className="mt-1 text-xs text-muted-foreground">{visit.summary}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function QueueBoard({
  queue,
  appointments,
  patients,
  onCallNext,
  onComplete,
  onSkip,
  onOpen,
  onWalkIn,
  onAppointmentCheckIn,
  onCancelAppointment,
}: {
  queue: QueueTicket[]
  appointments: Appointment[]
  patients: Patient[]
  onCallNext: (department: Department) => void
  onComplete: (id: string) => void
  onSkip: (id: string) => void
  onOpen: (patient: Patient) => void
  onWalkIn: (patient: Patient, reason: VisitReason, card?: string) => void
  onAppointmentCheckIn: (id: string) => void
  onCancelAppointment: (id: string) => void
}) {
  const [dept, setDept] = useState<Department | 'All'>('All')
  const [walkIn, setWalkIn] = useState(patients[0]?.number ?? '')
  const [walkReason, setWalkReason] = useState<VisitReason>('General consultation')
  const [tab, setTab] = useState<'line' | 'appointments'>('line')
  const [nfcScanOpen, setNfcScanOpen] = useState(false)
  const [scannedCard, setScannedCard] = useState('')
  const [cancelAppt, setCancelAppt] = useState<Appointment | null>(null)
  const live = queue.filter(t => t.status !== 'Completed')
  const visible = live.filter(t => dept === 'All' || t.department === dept)
  const serving = visible.filter(t => t.status === 'Serving')
  const waiting = visible.filter(t => t.status === 'Waiting')
  const skipped = visible.filter(t => t.status === 'Skipped')
  const departments = Array.from(new Set(queue.map(t => t.department))) as Department[]
  const avgWait = waiting.length ? Math.round(waiting.reduce((sum, t) => sum + t.waitMins, 0) / waiting.length) : 0

  return (
    <>
      <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Smart appointments &amp; line</h1>
          <p className="mt-1 text-sm text-muted-foreground">Call the next patient, watch wait times, and keep booked slots in one desk.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setTab('line')} className={`rounded-xl px-4 py-2.5 text-sm font-medium ${tab === 'line' ? 'bg-primary text-primary-foreground' : 'border border-border bg-card hover:bg-muted'}`}>Live line</button>
          <button onClick={() => setTab('appointments')} className={`rounded-xl px-4 py-2.5 text-sm font-medium ${tab === 'appointments' ? 'bg-primary text-primary-foreground' : 'border border-border bg-card hover:bg-muted'}`}>Appointments</button>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Now serving</p>
          <p className="mt-2 text-2xl font-semibold">{serving[0]?.number ?? '—'}</p>
          <p className="mt-1 text-xs text-muted-foreground">{serving[0]?.patientName ?? 'No patient at a desk'}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Waiting</p>
          <p className="mt-2 text-2xl font-semibold">{waiting.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">Avg wait {avgWait} min</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Today&apos;s bookings</p>
          <p className="mt-2 text-2xl font-semibold">{appointments.filter(a => a.status !== 'Cancelled').length}</p>
          <p className="mt-1 text-xs text-muted-foreground">{appointments.filter(a => a.status === 'Scheduled').length} still to arrive</p>
        </div>
      </div>
      {tab === 'line' ? (
        <>
          <div className="flex flex-wrap gap-2">
            {(['All', ...departments] as const).map(item => (
              <button key={item} onClick={() => setDept(item)} className={`rounded-full px-3 py-1.5 text-xs font-medium ${dept === item ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}>
                {item}
              </button>
            ))}
          </div>
          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h2 className="font-semibold">Walk-in check-in</h2>
            <p className="mt-1 text-sm text-muted-foreground">Issue a ticket without opening the full profile first.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <SelectInput value={walkIn} onChange={e => setWalkIn(e.target.value)}>
                {patients.map(p => <option key={p.number} value={p.number}>{p.name} · {p.number}</option>)}
              </SelectInput>
              <SelectInput value={walkReason} onChange={e => setWalkReason(e.target.value as VisitReason)}>
                {visitReasons.map(item => <option key={item}>{item}</option>)}
              </SelectInput>
              <button
                onClick={() => setNfcScanOpen(true)}
                className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
              >
                Scan card & issue
              </button>
              {nfcScanOpen && (
                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                  <TextInput
                    value={scannedCard}
                    onChange={e => setScannedCard(e.target.value.toUpperCase())}
                    placeholder="Scan or enter NFC card (SH-NFC-XXXXXX)"
                    className="flex-1 font-mono"
                    maxLength={13}
                  />
                  <button
                    onClick={() => {
                      const patient = patients.find(p => p.number === walkIn)
                      if (patient) onWalkIn(patient, walkReason, scannedCard || undefined)
                      setNfcScanOpen(false)
                      setScannedCard('')
                    }}
                    className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
                  >
                    Issue ticket with card
                  </button>
                  <button
                    onClick={() => { setNfcScanOpen(false); setScannedCard('') }}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    Cancel scan
                  </button>
                </div>
              )}
            </div>
          </section>
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-2xl border border-border bg-card shadow-sm">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <div>
                  <h2 className="font-semibold">Serving</h2>
                  <p className="text-xs text-muted-foreground">Patients currently at a desk</p>
                </div>
                {dept !== 'All' && (
                  <button onClick={() => onCallNext(dept)} className="rounded-xl bg-primary px-3 py-2 text-xs font-medium text-primary-foreground">Call next</button>
                )}
              </div>
              <div className="divide-y divide-border">
                {serving.map(ticket => (
                  <div key={ticket.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-sm font-semibold">{ticket.number}</p>
                      <p className="text-sm">{ticket.patientName}</p>
                      <p className="text-xs text-muted-foreground">{ticket.reason} · {ticket.department}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => onComplete(ticket.id)} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">Complete</button>
                      <button onClick={() => onSkip(ticket.id)} className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium">Skip</button>
                    </div>
                  </div>
                ))}
                {serving.length === 0 && <p className="p-5 text-sm text-muted-foreground">No one is being served. {dept === 'All' ? 'Pick a department to call next.' : 'Call the next waiting patient.'}</p>}
              </div>
            </section>
            <section className="rounded-2xl border border-border bg-card shadow-sm">
              <div className="border-b border-border px-5 py-4">
                <h2 className="font-semibold">Waiting line</h2>
                <p className="text-xs text-muted-foreground">Ordered by check-in time</p>
              </div>
              <div className="divide-y divide-border">
                {waiting.map((ticket, index) => {
                  const patient = patients.find(p => p.number === ticket.patientNumber)
                  return (
                    <button key={ticket.id} onClick={() => patient && onOpen(patient)} className="flex w-full items-center gap-4 px-5 py-4 text-left hover:bg-muted/30">
                      <span className="flex size-9 items-center justify-center rounded-full bg-muted text-xs font-semibold">{index + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-mono text-sm font-medium">{ticket.number}</span>
                        <span className="block text-sm">{ticket.patientName}</span>
                        <span className="block text-xs text-muted-foreground">{ticket.reason}{ticket.notes ? ` · ${ticket.notes}` : ''}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="size-3.5" />
                        {ticket.waitMins} min
                      </span>
                    </button>
                  )
                })}
                {waiting.length === 0 && <p className="p-5 text-sm text-muted-foreground">The line is clear.</p>}
              </div>
            </section>
          </div>
          {skipped.length > 0 && (
            <p className="text-xs text-muted-foreground">Skipped: {skipped.map(t => t.number).join(', ')}</p>
          )}
          {dept === 'All' && (
            <div className="flex flex-wrap gap-2">
              {departments.map(item => (
                <button key={item} onClick={() => onCallNext(item)} className="rounded-xl border border-border px-3 py-2 text-xs font-medium hover:bg-muted">
                  Call next in {item}
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/30 text-xs text-muted-foreground">
                <tr>
                  {['Patient', 'Reason', 'Department', 'Clinician', 'When', 'Status', ''].map(h => (
                    <th className="px-5 py-3.5 font-medium" key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {appointments.map(appt => {
                  const patient = patients.find(p => p.number === appt.patientNumber)
                  return (
                    <tr key={appt.id}>
                      <td className="px-5 py-4">
                        <button onClick={() => patient && onOpen(patient)} className="text-left font-medium hover:underline">{appt.patientName}</button>
                        <p className="font-mono text-xs text-muted-foreground">{appt.patientNumber}</p>
                      </td>
                      <td className="px-5 py-4">{appt.reason}</td>
                      <td className="px-5 py-4">{appt.department}</td>
                      <td className="px-5 py-4">{appt.clinician}</td>
                      <td className="px-5 py-4">{appt.date} · {appt.time}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${appt.status === 'Scheduled' ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300' : appt.status === 'Checked in' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300' : 'bg-muted text-muted-foreground'}`}>{appt.status}</span>
                      </td>
                      <td className="px-5 py-4">
                        {appt.status === 'Scheduled' && (
                          <>
                            <button onClick={() => onAppointmentCheckIn(appt.id)} className="text-xs font-medium text-primary">Check in</button>
                            <button onClick={() => { setCancelAppt(appt) }} className="ml-2 text-xs font-medium text-rose-600 hover:text-rose-700">Cancel</button>
                          </>
                        )}
                        {appt.status === 'Checked in' && (
                          <button onClick={() => { setCancelAppt(appt) }} className="text-xs font-medium text-rose-600 hover:text-rose-700">Cancel</button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="divide-y divide-border md:hidden">
            {appointments.map(appt => (
              <div key={appt.id} className="p-4">
                <p className="font-medium">{appt.patientName}</p>
                <p className="text-xs text-muted-foreground">{appt.reason} · {appt.date} {appt.time}</p>
                {appt.status === 'Scheduled' && (
                  <>
                    <button onClick={() => onAppointmentCheckIn(appt.id)} className="mt-2 text-xs font-medium text-primary">Check in to line</button>
                    <button onClick={() => { setCancelAppt(appt) }} className="mt-2 text-xs font-medium text-rose-600 hover:text-rose-700">Cancel</button>
                  </>
                )}
                {appt.status === 'Checked in' && (
                  <button onClick={() => { setCancelAppt(appt) }} className="mt-2 text-xs font-medium text-rose-600 hover:text-rose-700">Cancel</button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
      </div>
    {cancelAppt && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setCancelAppt(null)}>
        <section className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl" onClick={e => e.stopPropagation()}>
          <h2 className="font-semibold">Cancel appointment</h2>
          <p className="mt-1 text-sm text-muted-foreground">Cancel {cancelAppt.patientName}&apos;s {cancelAppt.status.toLowerCase()} appointment for {cancelAppt.date} at {cancelAppt.time}?</p>
          <div className="mt-6 flex items-center justify-end gap-2">
            <button onClick={() => setCancelAppt(null)} className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium">No</button>
            <button onClick={() => { onCancelAppointment(cancelAppt.id); setCancelAppt(null) }} className="rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-100">Yes, cancel</button>
          </div>
        </section>
      </div>
    )}
    </>
  )
}

function ActivityLog({ events, setPage }: { events: ActivityEvent[]; setPage: (p: Page) => void }) {
  const [filter, setFilter] = useState<'All' | ActivityEvent['category']>('All')
  const visible = events.filter(e => filter === 'All' || e.category === filter)
  const iconFor: Record<ActivityEvent['category'], ComponentType<{ className?: string }>> = { Patients: Users, NFC: CreditCard, System: Settings }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Activity</h1>
          <p className="mt-1 text-sm text-muted-foreground">Review recent patient, NFC, and workspace events.</p>
        </div>
        <button onClick={() => setPage('NFC Cards')} className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium hover:bg-muted">
          <ShieldCheck className="size-4" />
          Verify a card
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {(['All', 'Patients', 'NFC', 'System'] as const).map(item => (
          <button key={item} onClick={() => setFilter(item)} className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${filter === item ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}>
            {item}
          </button>
        ))}
      </div>
      <div className="rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-semibold">Event log</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{visible.length} events on file</p>
        </div>
        <div className="divide-y divide-border">
          {visible.map(event => {
            const Icon = iconFor[event.category]
            return (
              <div key={event.id} className="flex gap-4 px-5 py-4">
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${event.tone}`}>
                  <Icon className="size-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium">{event.title}</p>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">{event.category}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{event.detail}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{event.time}</span>
              </div>
            )
          })}
          {visible.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No events in this filter.</p>}
        </div>
      </div>
    </div>
  )
}

function StaffDirectory({ setPage }: { setPage: (p: Page) => void }) {
  const [query, setQuery] = useState('')
  const [invited, setInvited] = useState(false)
  const filtered = staffMembers.filter(m => `${m.name} ${m.role} ${m.department}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Staff</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage who can register patients and view emergency profiles.</p>
        </div>
        <button onClick={() => setInvited(true)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">
          <UserPlus className="size-4" />
          {invited ? 'Invite sent' : 'Invite staff'}
        </button>
      </div>
      {invited && <SuccessBanner>Invite queued for records@{hospitalDomain()}</SuccessBanner>}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search staff by name or role" className="h-11 w-full rounded-xl border border-border bg-card pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary/20" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map(member => (
          <div key={member.email} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <span className={`flex size-11 items-center justify-center rounded-full text-sm font-semibold ${member.tone}`}>{member.initials}</span>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{member.name}</p>
                <p className="text-sm text-muted-foreground">{member.role}</p>
                <p className="mt-1 text-xs text-muted-foreground">{member.department}</p>
              </div>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-medium ${member.status === 'Online' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300' : member.status === 'Away' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300' : 'bg-muted text-muted-foreground'}`}>
                <span className="size-1.5 rounded-full bg-current" />
                {member.status}
              </span>
            </div>
            <p className="mt-4 truncate font-mono text-xs text-muted-foreground">{member.email}</p>
            <button onClick={() => setPage('Settings')} className="mt-4 w-full rounded-xl border border-border py-2 text-sm font-medium hover:bg-muted">Manage access</button>
          </div>
        ))}
      </div>
      {filtered.length === 0 && <p className="text-center text-sm text-muted-foreground">No staff match your search.</p>}
    </div>
  )
}

function hospitalDomain() {
  return 'straphael.health'
}

function WorkspaceSettings({
  hospital,
  setHospital,
  staff,
  onLogout,
}: {
  hospital: string
  setHospital: (value: string) => void
  staff: StaffMember
  onLogout: () => void
}) {
  const [notifications, setNotifications] = useState({ activations: true, emergency: true, inventory: false })
  const [saved, setSaved] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Hospital preferences for NFC workflows and alerts.</p>
      </div>
      {saved && <SuccessBanner>Settings saved.</SuccessBanner>}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="font-semibold">Hospital profile</h2>
          <p className="mt-1 text-sm text-muted-foreground">Shown to staff across the workspace.</p>
          <Field label="Display name">
            <TextInput value={hospital} onChange={e => setHospital(e.target.value)} />
          </Field>
          <Field label="Timezone">
            <SelectInput defaultValue="Africa/Lagos (WAT)">
              <option>Africa/Lagos (WAT)</option>
              <option>UTC</option>
            </SelectInput>
          </Field>
        </section>
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="font-semibold">Notifications</h2>
          <p className="mt-1 text-sm text-muted-foreground">Choose which events notify administrators.</p>
          <div className="mt-5 flex flex-col gap-3">
            {([['activations', 'Card activations awaiting review'], ['emergency', 'Emergency profile access alerts'], ['inventory', 'Weekly NFC inventory summary']] as const).map(([key, label]) => (
              <label key={key} className="flex cursor-pointer items-center justify-between rounded-xl border border-border px-4 py-3 text-sm">
                <span>{label}</span>
                <input type="checkbox" checked={notifications[key]} onChange={e => setNotifications(current => ({ ...current, [key]: e.target.checked }))} className="size-4 accent-primary" />
              </label>
            ))}
          </div>
        </section>
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="font-semibold">NFC reader</h2>
          <p className="mt-1 text-sm text-muted-foreground">Reader status for card verify and assignment flows.</p>
          <div className="mt-5 flex items-center justify-between rounded-xl bg-muted/50 px-4 py-3 text-sm">
            <span className="flex items-center gap-2">
              <Radio className="size-4 text-emerald-600" />
              USB reader connected
            </span>
            <span className="text-xs font-medium text-emerald-600">Ready</span>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Use Verify Card on the NFC Cards page when a patient taps at the desk.</p>
        </section>
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="font-semibold">On-duty staff</h2>
          <p className="mt-1 text-sm text-muted-foreground">{staff.name} · {staff.role}. Daily login is required to keep this workstation signed in.</p>
          <button onClick={onLogout} className="mt-5 inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-muted">
            <LogOut className="size-4" />
            End shift
          </button>
        </section>
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="font-semibold">Product</h2>
          <p className="mt-1 text-sm text-muted-foreground">Switch Health is designed and built by AJ Switch Global for hospital NFC, emergency IDs, and smart queues.</p>
        </section>
      </div>
      <button onClick={() => setSaved(true)} className="self-start rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">Save changes</button>
    </div>
  )
}

export default function Workspace() {
  const [page, setPage] = useState<Page>('Overview')
  const [collapsed, setCollapsed] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [state, setState] = useState<WorkspaceState>(defaultState)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [selected, setSelected] = useState<Patient | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const [staff, setStaff] = useState<StaffMember | null>(null)

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('switch-health-theme')
    if (savedTheme === 'dark' || savedTheme === 'light') setTheme(savedTheme)
    try {
      const sessionRaw = window.sessionStorage.getItem(SESSION_KEY)
      if (sessionRaw) {
        const session = JSON.parse(sessionRaw) as { email?: string; date?: string }
        if (session.date === todayKey()) {
          const member = staffMembers.find(item => item.email === session.email)
          if (member) setStaff(member)
        } else {
          window.sessionStorage.removeItem(SESSION_KEY)
        }
      }
      const raw = window.localStorage.getItem(STORAGE_KEY) ?? window.sessionStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<WorkspaceState>
        setState({
          ...defaultState(),
          ...parsed,
          patients: (parsed.patients ?? seedPatients).map(normalizePatient),
          queue: parsed.queue ?? seedQueue,
          appointments: parsed.appointments ?? seedAppointments,
        })
      }
    } catch {
      setState(defaultState())
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.classList.toggle('light', theme === 'light')
    window.localStorage.setItem('switch-health-theme', theme)
  }, [theme])

  useEffect(() => {
    if (!hydrated) return
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state, hydrated])

  const startShift = (member: StaffMember) => {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify({ email: member.email, date: todayKey() }))
    setStaff(member)
  }

  const endShift = () => {
    window.sessionStorage.removeItem(SESSION_KEY)
    setStaff(null)
    setPage('Overview')
    setSelected(null)
    setMobileNavOpen(false)
  }

  const goTo = (next: Page) => {
    setPage(next)
    setMobileNavOpen(false)
    if (next !== 'Patient Profile') setSelected(null)
  }

  const openPatient = (patient: Patient) => {
    setSelected(patient)
    setPage('Patient Profile')
    setMobileNavOpen(false)
  }

  const checkInPatient = (patient: Patient, reason: VisitReason, notes = '', card = '') => {
    const department = reasonDepartment[reason]
    const waitingAhead = state.queue.filter(t => t.department === department && t.status === 'Waiting').length
    const ticket: QueueTicket = {
      id: `q-${Date.now()}`,
      number: nextTicketNumber(state.queue, department),
      patientNumber: patient.number,
      patientName: patient.name,
      card,
      reason,
      department,
      status: 'Waiting',
      waitMins: Math.max(4, waitingAhead * 7),
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      notes,
    }
    const visit: VisitRecord = {
      hospital: state.hospital,
      date: todayKey(),
      reason,
      summary: notes.trim() || `Checked in for ${reason}`,
      clinician: staff?.name ?? 'Desk',
    }
    const updatedPatient: Patient = {
      ...patient,
      updated: 'Just now',
      visitHistory: [visit, ...patient.visitHistory],
    }
    setSelected(updatedPatient)
    setState(current => ({
      ...current,
      queue: [...current.queue, ticket],
      patients: current.patients.map(item => item.number === patient.number ? updatedPatient : item),
      events: [logEvent('Patients', 'Checked into line', `${patient.name} · ${ticket.number} · ${reason}`), ...current.events],
    }))
    return ticket
  }

  const content = useMemo(() => {
    const waitingCount = state.queue.filter(t => t.status === 'Waiting' || t.status === 'Serving').length
    if (page === 'Overview') return <Overview setPage={goTo} patients={state.patients} onOpen={openPatient} waiting={waitingCount} staffName={staff?.name ?? 'Staff'} />
    if (page === 'Patients') return <Patients setPage={goTo} patients={state.patients} onOpen={openPatient} />
    if (page === 'Register Patient') {
      return (
        <Register
          setPage={goTo}
          availableCards={state.availableCards}
          onViewPatient={() => {
            if (selected) openPatient(selected)
          }}
          onComplete={patient => {
            setState(current => ({
              ...current,
              patients: [patient, ...current.patients],
              availableCards: current.availableCards.filter(card => card !== patient.card),
              events: [logEvent('Patients', 'Patient registered', `${patient.name} · ${patient.number} linked to ${patient.card}`), ...current.events],
            }))
            setSelected(patient)
          }}
        />
      )
    }
    if (page === 'Add Switch Patient') {
      return (
        <ImportSwitchPatient
          patients={state.patients}
          hospital={state.hospital}
          onOpen={openPatient}
          onAdd={patient => {
            setState(current => {
              const exists = current.patients.some(item => item.number === patient.number || item.card === patient.card)
              return {
                ...current,
                patients: exists
                  ? current.patients.map(item => item.number === patient.number || item.card === patient.card ? patient : item)
                  : [patient, ...current.patients],
                events: [logEvent('Patients', exists ? 'Switch record refreshed' : 'Switch patient added', `${patient.name} · ${patient.number} from ${patient.originHospital}`), ...current.events],
              }
            })
            setSelected(patient)
          }}
        />
      )
    }
    if (page === 'NFC Cards') {
      return (
        <Nfc
          patients={state.patients}
          availableCards={state.availableCards}
          onOpen={openPatient}
          onVerify={patient => {
            setState(current => ({
              ...current,
              events: [logEvent('NFC', 'Card verified', `${patient.card} · ${patient.name}`), ...current.events],
            }))
          }}
          onAssign={patient => {
            setState(current => {
              const card = current.availableCards[0]
              if (!card) return current
              return {
                ...current,
                availableCards: current.availableCards.slice(1),
                patients: current.patients.map(item => item.number === patient.number ? { ...item, card, status: 'Active', updated: 'Just now' } : item),
                events: [logEvent('NFC', 'Card assigned', `${card} linked to ${patient.name}`), ...current.events],
              }
            })
          }}
        />
      )
    }
    if (page === 'Emergency Profiles') return <Emergency patients={state.patients} onOpen={openPatient} />
    if (page === 'Patient Profile') {
      if (!selected) return <Patients setPage={goTo} patients={state.patients} onOpen={openPatient} />
      return (
        <PatientProfile
          patient={selected}
          onBack={() => goTo('Patients')}
          onCheckIn={(reason, notes) => checkInPatient(selected, reason, notes)}
          onAddRecords={records => {
            const updatedPatient = {
              ...selected,
              records: [...selected.records, ...records],
              updated: 'Just now',
            }
            setSelected(updatedPatient)
            setState(current => ({
              ...current,
              patients: current.patients.map(patient => patient.number === selected.number
                ? { ...patient, records: [...patient.records, ...records], updated: 'Just now' }
                : patient),
              events: [logEvent('Patients', 'Medical records added', `${selected.name} · ${records.length} record${records.length === 1 ? '' : 's'}`), ...current.events],
            }))
          }}
          onBook={(reason, date, time, clinician) => {
            setState(current => ({
              ...current,
              appointments: [
                {
                  id: `a-${Date.now()}`,
                  patientNumber: selected.number,
                  patientName: selected.name,
                  reason,
                  department: reasonDepartment[reason],
                  clinician,
                  date,
                  time,
                  status: 'Scheduled',
                },
                ...current.appointments,
              ],
              events: [logEvent('Patients', 'Appointment booked', `${selected.name} · ${reason} · ${date} ${time}`), ...current.events],
            }))
          }}
        />
      )
    }
    if (page === 'Queue') {
      return (
        <QueueBoard
          queue={state.queue}
          appointments={state.appointments}
          patients={state.patients}
          onOpen={openPatient}
          onWalkIn={(patient, reason, card) => { checkInPatient(patient, reason, '', card) }}
          onCallNext={department => {
            setState(current => {
              const next = current.queue.find(t => t.department === department && t.status === 'Waiting')
              if (!next) return current
              return {
                ...current,
                queue: current.queue.map(t => {
                  if (t.id === next.id) return { ...t, status: 'Serving' as const, waitMins: 0 }
                  if (t.department === department && t.status === 'Serving') return { ...t, status: 'Completed' as const }
                  return t
                }),
                events: [logEvent('System', 'Called next', `${next.number} · ${next.patientName} · ${department}`), ...current.events],
              }
            })
          }}
          onComplete={id => {
            setState(current => ({
              ...current,
              queue: current.queue.map(t => t.id === id ? { ...t, status: 'Completed' as const } : t),
            }))
          }}
          onSkip={id => {
            setState(current => ({
              ...current,
              queue: current.queue.map(t => t.id === id ? { ...t, status: 'Skipped' as const } : t),
            }))
          }}
          onAppointmentCheckIn={id => {
            setState(current => {
              const appt = current.appointments.find(item => item.id === id)
              if (!appt) return current
              const patient = current.patients.find(item => item.number === appt.patientNumber)
              const department = reasonDepartment[appt.reason]
              const waitingAhead = current.queue.filter(t => t.department === department && t.status === 'Waiting').length
              const ticket: QueueTicket | null = patient
                ? {
                    id: `q-${Date.now()}`,
                    number: nextTicketNumber(current.queue, department),
                    patientNumber: patient.number,
                    patientName: patient.name,
                    card: patient?.card ?? '',
                    reason: appt.reason,
                    department,
                    status: 'Waiting',
                    waitMins: Math.max(4, waitingAhead * 7),
                    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    notes: 'From appointment',
                  }
                : null
              return {
                ...current,
                appointments: current.appointments.map(item => item.id === id ? { ...item, status: 'Checked in' as const } : item),
                queue: ticket ? [...current.queue, ticket] : current.queue,
                events: [logEvent('Patients', 'Appointment checked in', `${appt.patientName} · ${appt.reason}`), ...current.events],
              }
            })
          }}
          onCancelAppointment={id => {
            setState(current => ({
              ...current,
              appointments: current.appointments.map(item =>
                item.id === id ? { ...item, status: 'Cancelled' as const } : item,
              ),
              events: [
                logEvent('Patients', 'Appointment cancelled', current.appointments.find(a => a.id === id)?.patientNumber ?? 'unknown'),
                ...current.events,
              ],
            }))
          }}
        />
      )
    }
    if (page === 'Activity') return <ActivityLog events={state.events} setPage={goTo} />
    if (page === 'Staff') return <StaffDirectory setPage={goTo} />
    if (!staff) return null
    return (
      <WorkspaceSettings
        hospital={state.hospital}
        setHospital={value => setState(current => ({ ...current, hospital: value }))}
        staff={staff}
        onLogout={endShift}
      />
    )
  }, [page, state, selected, staff])

  const mobilePrimary: Page[] = ['Overview', 'Patients', 'Queue', 'Register Patient']
  const mobileMore: Page[] = [
    'Add Switch Patient',
    'Emergency Profiles',
    'NFC Cards',
    'Activity',
    ...((staff && staff.role !== 'Records Officer' && staff.role !== 'NFC Desk' ? ['Staff'] : []) as Page[]),
    'Settings',
  ]

  if (!hydrated) {
    return <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">Loading Switch Health…</div>
  }

  if (!staff) {
    return <StaffLogin onLogin={startShift} />
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar page={page} setPage={goTo} collapsed={collapsed} setCollapsed={setCollapsed} hospital={state.hospital} staff={staff} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar patients={state.patients} setPage={goTo} theme={theme} setTheme={setTheme} onOpenPatient={openPatient} staff={staff} onLogout={endShift} />
        <main className="min-h-0 flex-1 overflow-y-auto px-5 py-7 pb-24 md:px-8 md:py-9 md:pb-9">
          <div className="mx-auto max-w-[1280px]">
            {content}
            <p className="mt-10 text-center text-xs text-muted-foreground">Switch Health · Built by AJ Switch Global</p>
          </div>
        </main>
        <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-border bg-card/95 px-1 py-2 shadow-[0_-4px_18px_rgba(0,0,0,0.06)] backdrop-blur md:hidden">
          {mobilePrimary.map((item, i) => {
            const icons = [LayoutDashboard, Users, ListOrdered, UserPlus]
            const Icon = icons[i]
            const active = page === item || (item === 'Patients' && page === 'Patient Profile')
            return (
              <button key={item} onClick={() => goTo(item)} className={`flex flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[10px] ${active ? 'text-primary' : 'text-muted-foreground'}`}>
                <Icon className="size-4" />
                {item === 'Register Patient' ? 'Register' : item}
              </button>
            )
          })}
          <button onClick={() => setMobileNavOpen(open => !open)} className={`flex flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[10px] ${mobileMore.includes(page) ? 'text-primary' : 'text-muted-foreground'}`}>
            <Menu className="size-4" />
            More
          </button>
        </nav>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-30 md:hidden">
            <button aria-label="Close menu" className="absolute inset-0 bg-foreground/20" onClick={() => setMobileNavOpen(false)} />
            <div className="absolute inset-x-0 bottom-0 rounded-t-3xl border border-border bg-card p-4 pb-6 shadow-xl">
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-muted" />
              <p className="mb-3 px-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">Workspace</p>
              <div className="grid grid-cols-2 gap-2">
                {mobileMore.map(label => {
                  const Icon = navItems.find(([item]) => item === label)?.[1] ?? Settings
                  return (
                    <button key={label} onClick={() => goTo(label)} className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-left text-sm ${page === label ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border hover:bg-muted'}`}>
                      <Icon className="size-4 shrink-0" />
                      <span className="leading-tight">{label === 'Emergency Profiles' ? 'Emergency' : label === 'Add Switch Patient' ? 'Add Switch ID' : label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export { Logo }
