# Switch Health — Backend Engineering & API Documentation

**Product:** Switch Health (Hospital NFC, Emergency Profiles & Smart Queue Workspace)  
**Vendor:** AJ Switch Global  
**Frontend Baseline:** Next.js `16.3.3` / React `19` / TypeScript (`components/switch-health-workspace.tsx`)  
**Document Purpose:** Complete technical specification for building the production backend that replaces the frontend's current browser-local state (`localStorage` / `sessionStorage`) and hardcoded mock datasets.

---

## 1. Current Frontend Architecture & What the Backend Must Replace

Right now, the entire frontend workspace lives in [components/switch-health-workspace.tsx](file:///c:/Users/maxlo/Desktop/My%20Switch%20Health/NFC%20Management%20Software/components/switch-health-workspace.tsx) and runs as a self-contained browser prototype:

| Concern | Current Prototype Implementation | Production Backend Requirement |
| :--- | :--- | :--- |
| **Persistence** | `window.localStorage` (`switch-health-workspace`) | Relational database (e.g., PostgreSQL) + multi-hospital tenant scoping |
| **Auth & Shift Session** | Hardcoded `staffMembers` array with plaintext 4-digit PINs stored in `sessionStorage` (`switch-health-staff-session`) | Server-side auth with hashed credentials/PINs, HTTP-only session/JWT cookies, midnight shift expiry in hospital timezone |
| **Cross-Hospital Network** | Hardcoded `networkCardholders` array (4 sample patients) | Central Switch Network directory/service with cross-hospital patient lookup & visit history federation |
| **NFC Cards & Verification** | Static `availableCards` array + simulated `setTimeout` verifying `assigned[0]` | Card inventory table, cryptographic card UID/payload verification, real reader integration |
| **Digitized Records** | Profile camera capture, file selection, and manual record names are listed in browser-local state; registration's intake controls remain simulated. Selected file contents are not uploaded or persisted. | Object storage (S3 / R2 / GCS) with presigned upload/download URLs and record metadata |
| **Queue & Appointments** | Client-side arrays in `WorkspaceState` | Transactional queue/appointment endpoints with atomic ticket numbering & optional real-time updates (SSE/WebSocket) |
| **Activity / Audit Log** | Client-generated `ActivityEvent` array with `Date.now()` IDs & `"Just now"` strings | Append-only server-side audit log with UTC ISO timestamps and actor attribution |
| **Settings & Staff** | Local React state (`notifications`, `timezone`, `hospital`) & stubbed `Invite staff` button | Persistent hospital settings API and staff invitation/RBAC management |

---

## 2. Core Domain Concepts & Multi-Hospital Model

### 2.1 Tenancy: Hospital vs. Switch Network
Switch Health operates as a **network of participating hospitals** (e.g., `St. Raphael Medical`, `Lagos General Hospital`, `Enugu Specialist Hospital`, `University College Hospital, Ibadan`, `Abuja Central Clinic`):

1. **Global Cardholder Identity (Switch Network Level):**
   - Every patient issued a Switch card has a unique **Switch Number** (`SH-XXXXX`) and an optional linked **NFC Card ID** (`SH-NFC-XXXXXX`).
   - Core emergency/identity data (name, DOB, blood group, allergies, primary condition, emergency contact) and cross-facility `visitHistory` can be retrieved when a patient visits another participating hospital.
2. **Hospital-Local Membership (`HospitalPatient`):**
   - A hospital maintains its own directory of patients registered locally **or** imported via **Add Switch Patient** (`imported: true`).
   - Importing an existing Switch patient links them to the current hospital while keeping their `number` (`SH-XXXXX`) and `card` (`SH-NFC-XXXXXX`) unchanged and surfacing prior `visitHistory` from other facilities.
   - Queue tickets, appointments, NFC card inventory pools, staff accounts, and workspace activity logs are **strictly scoped to a single `hospitalId`**.

### 2.2 Canonical Identifiers & Formats
Derived directly from [components/switch-health-workspace.tsx](file:///c:/Users/maxlo/Desktop/My%20Switch%20Health/NFC%20Management%20Software/components/switch-health-workspace.tsx#L464-L511):

- **Switch Number (`number`):** `SH-` followed by 5 characters from the unambiguous uppercase alphanumeric alphabet `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (excludes `I`, `O`, `0`, `1`). Must be globally unique across the Switch Network.
- **NFC Card ID (`card`):** `SH-NFC-` followed by 6 digits (e.g., `SH-NFC-004821`), or unassigned (`null` / `'Not assigned'` in UI). Must map 1:1 to a physical NFC tag UID in production.
- **Queue Ticket Number (`ticketNumber`):** `<DEPT_PREFIX>-<3-DIGIT-SEQ>` (e.g., `OPD-014`, `LAB-006`). Recommended: sequence resets daily per hospital + department (`OPD`, `LAB`, `PHM`, `ER`, `FD`, `CAR`, `REC`).

### 2.3 Enums & Domain Mappings

- **`BloodGroup`:** `'O+' | 'A+' | 'B+' | 'AB+' | 'O-' | 'AB-'` *(Backend may also support `'A-' | 'B-'` for completeness).*
- **`PatientStatus`:** `'Active' | 'Pending' | 'Suspended'`
  - Newly registered patient with an assigned card -> `'Active'`.
  - Patient registered without a card (`card === null`) -> `'Pending'`.
  - Deactivated/lost-card patient -> `'Suspended'`.
- **`StaffStatus`:** `'Online' | 'Away' | 'Offline'`
- **`VisitReason` -> `Department` & Ticket Prefix Mapping:**

| VisitReason | Department | Ticket Prefix |
| :--- | :--- | :--- |
| `General consultation` | `OPD` | `OPD` |
| `Follow-up` | `OPD` | `OPD` |
| `Lab / diagnostics` | `Laboratory` | `LAB` |
| `Pharmacy refill` | `Pharmacy` | `PHM` |
| `Emergency` | `Emergency` | `ER` |
| `NFC card service` | `Front desk` | `FD` |
| `Records update` | `Medical Records` | `REC` |
| `Specialist clinic` | `Cardiology` | `CAR` |

- **`TicketStatus`:** `'Waiting' | 'Serving' | 'Completed' | 'Skipped'`
- **`AppointmentStatus`:** `'Scheduled' | 'Checked in' | 'Completed' | 'Cancelled'`
- **`ActivityCategory`:** `'Patients' | 'NFC' | 'System'`

---

## 3. Authentication, Sessions & RBAC

### 3.1 Daily Shift Login
The frontend enforces a **daily staff login** valid until midnight:
- **Current UI fields:** Staff member selector (`email`) + 4-digit numeric `pin`.
- **Backend requirements:**
  - Store `pinHash` using `Argon2id` or `bcrypt` (never store or return plaintext PINs, and remove the demo PIN hint from the login screen in production).
  - Issue an HTTP-only, `Secure`, `SameSite=Lax` session cookie (or short-lived JWT + refresh token) whose `expiresAt` is set to **23:59:59 of the current date in the hospital's configured timezone** (e.g., `Africa/Lagos`).
  - Note: Frontend `todayKey()` currently uses UTC (`new Date().toISOString().slice(0, 10)`); the backend should be the single source of truth for shift validity (`GET /api/v1/auth/me`) so WAT (`UTC+1`) midnight rollovers don't misalign.
  - Lockout / rate limiting: Lock or throttle after 5 failed PIN attempts per account/workstation.
  - On login and `End shift` logout, update the staff member's presence status (`Online` / `Offline`) and record an audit event.

### 3.2 Recommended Role-Based Access Control (RBAC)

| Role (from seed data) | Permissions |
| :--- | :--- |
| `Hospital Administrator` | Full access: Settings, Staff invites/management, NFC inventory, Patient CRUD, Emergency Profiles, Queue, Audit Log |
| `Charge Nurse` / `Emergency` | Read/write Patients, Emergency Profiles (triggers emergency access alert if configured), Queue, Visit records |
| `Clinician` (e.g., `Cardiology`) | Read/write Patients, Visit records, Appointments, Queue (`Call next`, `Complete`, `Skip`) |
| `NFC Desk` / `Front Desk` | Register/Import Patients, Assign/Verify NFC cards, Queue check-in & appointments |
| `Records Officer` | Read/write Patients, Upload/manage digitized medical records, Audit Log read |

---

## 4. Recommended Database Schema (PostgreSQL)

Below is a normalized relational schema matching all frontend fields while supporting multi-hospital isolation and network portability.

### 4.1 `hospitals`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` PK | |
| `name` | `varchar(120)` | e.g., `'St. Raphael Medical'` |
| `domain` | `varchar(120)` | e.g., `'straphael.health'` |
| `timezone` | `varchar(64)` | Default `'Africa/Lagos'` |
| `notify_activations` | `boolean` | Default `true` |
| `notify_emergency` | `boolean` | Default `true` |
| `notify_inventory` | `boolean` | Default `false` |
| `created_at` | `timestamptz` | |

### 4.2 `staff_members`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` PK | |
| `hospital_id` | `uuid` FK -> `hospitals.id` | |
| `name` | `varchar(120)` | |
| `initials` | `varchar(4)` | |
| `role` | `varchar(80)` | |
| `department` | `varchar(80)` | |
| `email` | `varchar(180)` UNIQUE | |
| `pin_hash` | `text` | Argon2id/bcrypt hash |
| `status` | `varchar(16)` | `'Online' \| 'Away' \| 'Offline'` |
| `tone` | `varchar(64)` | UI badge/avatar token (optional) |
| `is_active` | `boolean` | Soft disable / invite pending |
| `created_at` | `timestamptz` | |

### 4.3 `patients` (Global Switch Cardholder Record)
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` PK | |
| `switch_number` | `varchar(16)` UNIQUE | `SH-XXXXX` |
| `name` | `varchar(160)` | |
| `initials` | `varchar(4)` | |
| `dob` | `date` | |
| `phone` | `varchar(40)` | |
| `blood_group` | `varchar(4)` | `'O+' \| 'A+' \| 'B+' \| 'AB+' \| 'O-' \| 'AB-'` |
| `condition` | `text` | Primary chronic/medical condition |
| `allergies` | `text` | Critical emergency field |
| `emergency_contact` | `text` | Name + phone |
| `origin_hospital_id` | `uuid` FK -> `hospitals.id` | Hospital that originally issued the Switch ID |
| `tone` | `varchar(64)` | Optional UI avatar style |
| `created_at` | `timestamptz` | |
| `updated_at` | `timestamptz` | |

### 4.4 `hospital_patients` (Local Hospital Directory Link)
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` PK | |
| `hospital_id` | `uuid` FK -> `hospitals.id` | |
| `patient_id` | `uuid` FK -> `patients.id` | UNIQUE `(hospital_id, patient_id)` |
| `status` | `varchar(16)` | `'Active' \| 'Pending' \| 'Suspended'` |
| `imported` | `boolean` | `false` if registered locally, `true` if added via Switch ID |
| `updated_at` | `timestamptz` | Drives `Last Updated` column |

### 4.5 `nfc_cards`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` PK | |
| `hospital_id` | `uuid` FK -> `hospitals.id` | Owning hospital inventory pool |
| `card_code` | `varchar(32)` UNIQUE | e.g., `SH-NFC-004821` |
| `hardware_uid` | `varchar(64)` UNIQUE NULL | Physical ISO 14443 / NTAG UID |
| `patient_id` | `uuid` FK -> `patients.id` NULL | `NULL` when unassigned in pool |
| `status` | `varchar(16)` | `'Available' \| 'Active' \| 'Suspended' \| 'Lost'` |
| `assigned_at` | `timestamptz` NULL | |
| `last_verified_at` | `timestamptz` NULL | |

### 4.6 `patient_records` (Digitized Documents)
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` PK | |
| `patient_id` | `uuid` FK -> `patients.id` | |
| `hospital_id` | `uuid` FK -> `hospitals.id` | Uploading hospital |
| `uploaded_by` | `uuid` FK -> `staff_members.id` | |
| `filename` | `varchar(255)` | e.g., `Chest X-ray 2024.pdf` |
| `mime_type` | `varchar(100)` | `application/pdf`, `image/jpeg`, `image/png` |
| `size_bytes` | `bigint` | |
| `source_type` | `varchar(16)` | `'upload' \| 'camera' \| 'scan'` |
| `storage_key` | `text` | Object storage key (never expose public bucket URLs) |
| `created_at` | `timestamptz` | |

### 4.7 `visit_records`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` PK | |
| `patient_id` | `uuid` FK -> `patients.id` | |
| `hospital_id` | `uuid` FK -> `hospitals.id` | Facility where visit occurred |
| `visit_date` | `date` | |
| `reason` | `varchar(40)` | `VisitReason` enum |
| `summary` | `text` | Clinical / desk summary |
| `clinician_name` | `varchar(120)` | |
| `created_at` | `timestamptz` | |

### 4.8 `queue_tickets`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` PK | |
| `hospital_id` | `uuid` FK -> `hospitals.id` | |
| `patient_id` | `uuid` FK -> `patients.id` | |
| `ticket_number` | `varchar(16)` | e.g., `OPD-015` (unique per `hospital_id`, `service_date`, `department`) |
| `service_date` | `date` | Local hospital date for daily sequence reset |
| `reason` | `varchar(40)` | `VisitReason` |
| `department` | `varchar(40)` | Derived from `reason` |
| `status` | `varchar(16)` | `'Waiting' \| 'Serving' \| 'Completed' \| 'Skipped'` |
| `notes` | `text` | |
| `appointment_id` | `uuid` FK -> `appointments.id` NULL | Set when checked in from an appointment |
| `created_at` | `timestamptz` | Used for FIFO ordering |
| `called_at` | `timestamptz` NULL | |
| `completed_at` | `timestamptz` NULL | |

### 4.9 `appointments`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` PK | |
| `hospital_id` | `uuid` FK -> `hospitals.id` | |
| `patient_id` | `uuid` FK -> `patients.id` | |
| `reason` | `varchar(40)` | `VisitReason` |
| `department` | `varchar(40)` | Derived from `reason` |
| `clinician_name` | `varchar(120)` | |
| `scheduled_date` | `date` | |
| `scheduled_time` | `time` | `HH:mm` |
| `status` | `varchar(16)` | `'Scheduled' \| 'Checked in' \| 'Completed' \| 'Cancelled'` |
| `created_at` | `timestamptz` | |

### 4.10 `activity_events` (Immutable Audit Log)
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` PK | |
| `hospital_id` | `uuid` FK -> `hospitals.id` | |
| `actor_staff_id` | `uuid` FK -> `staff_members.id` NULL | |
| `category` | `varchar(16)` | `'Patients' \| 'NFC' \| 'System'` |
| `title` | `varchar(120)` | e.g., `'Card verified'`, `'Patient registered'` |
| `detail` | `text` | Human-readable summary |
| `entity_type` | `varchar(40)` NULL | `'patient' \| 'nfc_card' \| 'queue_ticket' \| 'appointment'` |
| `entity_id` | `uuid` NULL | |
| `created_at` | `timestamptz` | Indexed DESC for log feed |

---

## 5. REST API Specification

**Base URL:** `/api/v1`  
**Content-Type:** `application/json` (except multipart or presigned file uploads)  
**Standard Error Shape:**
```json
{
  "error": {
    "code": "CARD_POOL_EMPTY",
    "message": "No available NFC cards remain in this hospital's inventory.",
    "details": {}
  }
}
```

### 5.1 Authentication & Shift Management

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/auth/staff-options` | Public/workstation-scoped list of on-duty staff names/roles/emails for the login dropdown (never return `pin_hash`) |
| `POST` | `/auth/login` | Validate `{ email, pin }`; create session expiring at hospital midnight; set staff status `Online`; log event |
| `GET` | `/auth/me` | Return current `staff`, `hospital`, and `shiftExpiresAt`; `401` if expired/unauthenticated |
| `POST` | `/auth/logout` | End shift; revoke session; set staff status `Offline` |

### 5.2 Overview & Workspace Bootstrap

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/dashboard/overview` | Returns KPI counts (`totalPatients`, `activeNfcCards`, `inQueueNow`, `emergencyProfilesReady`) and `recentPatients` (latest 4) |

### 5.3 Patients & Cross-Hospital Network Import

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/patients` | List hospital patients. Query params: `q` (matches `name`, `number`, `card`, `phone`), `status` (`All \| Active \| Pending \| Suspended`), `page`, `limit` |
| `POST` | `/patients` | **Register Patient** (5-step wizard completion). Runs inside a DB transaction: generates unique `SH-XXXXX`, optionally pops next `'Available'` card from `nfc_cards` (or allows `cardMode: 'pending'` if pool empty), creates `patients` + `hospital_patients`, attaches uploaded `recordIds`, logs `'Patient registered'` |
| `GET` | `/patients/:switchNumber` | Full patient profile including `records[]`, `visitHistory[]` (across Switch network), and `originHospital`. *If `notify_emergency` is enabled and caller accesses emergency profile, optionally emit alert/audit event.* |
| `PATCH` | `/patients/:switchNumber` | Update demographic, medical (`condition`, `allergies`, `blood`), `emergencyContact`, or `status` (`Active` / `Suspended`) |
| `GET` | `/network/cardholders/lookup?query=...` | **Add Switch Patient Step 1:** Case-insensitive, whitespace-normalized lookup by `SH-XXXXX` or `SH-NFC-XXXXXX` across the Switch Network. Returns confirmed cardholder profile + `originHospital` + `alreadyOnFile` boolean |
| `POST` | `/network/cardholders/import` | **Add Switch Patient Step 3:** Links an existing network patient (`switchNumber`) to the current hospital (`imported: true`), merges/syncs access to cross-hospital `visitHistory`, logs `'Switch patient added'` or `'Switch record refreshed'` |

**`POST /patients` Request Body:**
```json
{
  "name": "David Chukwu",
  "dob": "1988-04-12",
  "phone": "+234 803 441 2291",
  "blood": "O+",
  "condition": "Asthma",
  "allergies": "Penicillin",
  "emergencyContact": "Ngozi Chukwu · +234 809 112 8830",
  "assignNfcCard": true,
  "recordIds": ["uuid-1", "uuid-2"]
}
```

### 5.4 Digitized Medical Records (Files)

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `POST` | `/records/presign` | Validate `{ filename, mimeType, sizeBytes, sourceType }` (`application/pdf`, `image/jpeg`, `image/png`, max e.g. 15 MB); return `{ recordId, uploadUrl, storageKey }` |
| `POST` | `/records/:recordId/confirm` | Mark upload complete and attach to `patientId` (if already created) |
| `GET` | `/records/:recordId/download` | Authorize hospital access to patient and return short-lived signed download URL |
| `DELETE` | `/records/:recordId` | Detach/delete record (before registration completes or by authorized staff) |

### 5.5 NFC Cards & Verification

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/nfc/inventory` | Returns summary counts (`total`, `assigned`, `available`, `inactive`), `pendingPatients` (`card === 'Not assigned'`), assigned cards list, and unassigned `availableCards` pool |
| `POST` | `/nfc/cards` | Bulk-register new blank NFC cards into hospital inventory (`cardCode`, optional `hardwareUid`) |
| `POST` | `/nfc/verify` | Verify a tapped/entered card (`{ cardCode }` or `{ hardwareUid }`). Returns `{ valid, cardStatus, patient }` and logs `'Card verified'` in `activity_events` |
| `POST` | `/nfc/assign` | Assign either a specified `cardCode` or the next `'Available'` card from the pool to a `'Pending'` patient (`{ switchNumber, cardCode? }`). Transitions patient status to `'Active'` and logs `'Card assigned'` |
| `POST` | `/nfc/cards/:cardCode/status` | Suspend or reactivate a lost/damaged card |

### 5.6 Smart Queue & Appointments

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/queue` | List today's active tickets (`Waiting`, `Serving`, `Skipped`) + computed KPIs (`nowServing`, `waitingCount`, `avgWaitMins`, `departments[]`). Optional filter: `department` |
| `POST` | `/queue/check-in` | Check in a patient (`{ switchNumber, reason, notes? }`) from `PatientProfile` or `Walk-in`. Atomically assigns next `<PREFIX>-XXX` ticket number, derives `department` from `reason`, computes `waitMins`, and logs `'Checked into line'`. *(Design decision: create the `VisitRecord` either on `Completed` or on check-in—be consistent between walk-in and appointment check-in.)* |
| `POST` | `/queue/call-next` | Body `{ department }`. Transactionally marks any currently `'Serving'` ticket in `department` as `'Completed'`, promotes the oldest `'Waiting'` ticket in `department` to `'Serving'`, and logs `'Called next'` |
| `POST` | `/queue/:ticketId/complete` | Mark a `'Serving'` ticket `'Completed'` (optionally accepting visit summary/clinician notes to create/finalize `VisitRecord`) |
| `POST` | `/queue/:ticketId/skip` | Mark a ticket `'Skipped'` |
| `POST` | `/queue/:ticketId/requeue` | Return a `'Skipped'` ticket back to `'Waiting'` *(recommended addition—currently missing in UI)* |
| `GET` | `/appointments` | List appointments (`date`, `status` filters) |
| `POST` | `/appointments` | Book future appointment (`{ switchNumber, reason, date, time, clinician }`); derives `department`; logs `'Appointment booked'` |
| `POST` | `/appointments/:id/check-in` | Marks appointment `'Checked in'`, issues a `'Waiting'` `QueueTicket` (`notes: 'From appointment'`), and logs `'Appointment checked in'` |
| `PATCH` | `/appointments/:id` | Cancel or mark `'Completed'` |

### 5.7 Activity Log, Staff & Hospital Settings

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/activity` | Paginated audit feed. Query: `category` (`All \| Patients \| NFC \| System`), `limit`, `cursor` |
| `GET` | `/staff` | List hospital staff (`q` search on `name`, `role`, `department`) |
| `POST` | `/staff/invite` | Invite staff member (`{ email, name, role, department }`), send onboarding link to set PIN |
| `PATCH` | `/staff/:id` | Update role, department, or active status (Admin only) |
| `GET` | `/settings` | Fetch hospital profile (`name`, `timezone`, `notifications`, `readerConfig`) |
| `PATCH` | `/settings` | Persist hospital display name, timezone, and notification preferences |

---

## 6. NFC Hardware & Security Considerations

Because browsers only support Web NFC on Android Chrome (not desktop Windows/macOS browsers) and desktop hospital desks use USB NFC readers (e.g., ACR122U / PC/SC readers):

1. **Desktop USB Reader Bridge:** Plan for either a **keyboard-wedge reader** (types `SH-NFC-XXXXXX` + Enter into a focused input) or a lightweight **local WebSocket/localhost bridge** using PC/SC to read the card UID and pass it to `POST /nfc/verify`.
2. **Do Not Put Raw Medical Data Unencrypted on the Tag:** Store only a signed/opaque card token or `cardCode` on the NFC tag so anyone with a smartphone cannot read a patient's HIV/sickle-cell/asthma history off the physical card. All PHI must require an authenticated staff session via the API.
3. **Emergency Access Auditing:** If a staff member opens an Emergency Profile or verifies an NFC card when `notify_emergency` is enabled, record the viewer's `staffId`, `hospitalId`, and timestamp in `activity_events` and trigger configured admin alerts.

---

## 7. Frontend Integration Notes & Known Prototype Quirks

When connecting the Next.js frontend ([components/switch-health-workspace.tsx](file:///c:/Users/maxlo/Desktop/My%20Switch%20Health/NFC%20Management%20Software/components/switch-health-workspace.tsx)) to this backend:

1. **De-monolith & App Router:** Split `switch-health-workspace.tsx` into feature modules and move views into Next.js App Router pages (`/patients`, `/patients/[switchNumber]`, `/queue`, `/nfc-cards`, etc.) so deep links and browser navigation work.
2. **Fix TypeScript Build Check:** Remove `typescript: { ignoreBuildErrors: true }` from [next.config.mjs](file:///c:/Users/maxlo/Desktop/My%20Switch%20Health/NFC%20Management%20Software/next.config.mjs#L3-L5) once types are cleaned up.
3. **Visit History Creation Rule:** Today, checking in from `PatientProfile` immediately appends a `VisitRecord`, while checking in from `QueueBoard` (`onAppointmentCheckIn`) does not. Standardize on the backend: create a `VisitRecord` when a ticket is **completed** (or checked in) consistently across both flows.
4. **Validation & ID Generation:** Move `SH-XXXXX` generation, `nextTicketNumber` calculation, and duplicate-check guards strictly to the backend to prevent race conditions when two front-desk clerks register or check in patients simultaneously.
