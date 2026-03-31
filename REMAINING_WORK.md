# Jalusi Med – Summary of Remaining Work

This document summarises what is **already in place** and what **still needs to be done** across backend, frontend, and integrations.

---

## 1. What’s Already Done

### Auth & core
- Login, logout, password reset (email flow).
- Role-based redirect after login (patient, reception, nurse, doctor, coder, admin, superuser).
- Role-based nav in header (`role_nav` context processor).
- Health check endpoint (`/health/`).

### Patient portal (`/patient/`)
- Dashboard (next appointment, document count, unpaid count).
- My records (read-only).
- Appointments list, book, reschedule, cancel.
- Documents list and upload.
- Payments list and “pay invoice” entry point (redirect to PayFast not yet implemented).

### Reception
- Dashboard, patient list (with search), patient create/edit, patient detail, document upload for patient.
- Appointments list (today count, upcoming).
- Invoices list (pending).

### Nurse
- Dashboard.
- Nurse “Patients” link redirects to shared `patients:patient_list` (no nurse-specific list or vitals/notes/observations views yet).

### Doctor
- Dashboard.
- Doctor “Patients” link redirects to shared `patients:patient_list` (no doctor-specific list or file/notes/prescriptions/orders/treatment views yet).

### Coder
- Dashboard, code lookup (ICD/CPT search), invoices/claims list, coding reports (claims by status).

### Admin (practice)
- Dashboard, user management (staff list), practice settings (read-only details + note about notifications).

### Superuser
- Audit log view (`/super/audit/`).

### Models (in place)
- Patient, PatientDocument, Appointment, Invoice, Payment, PatientNotificationPreferences.
- PatientAllergy, PatientAlert.
- Vitals, NursingNote, Encounter, DocumentedDiagnosis, DocumentedProcedure, Prescription.
- ICDCode, CPTCode, Claim, ClaimLine.
- (Check migrations for LabOrder, TreatmentPlan, Observation-style models if added later.)

### Frontend
- Base template with logo, nav, footer; theme (DM Sans/Serif, teal palette); role dashboards; patient/reception/coder/admin/super templates; password reset templates. Some **nurse/doctor** templates exist but reference **URLs that are not wired** (see below).

---

## 2. Backend / URLs / Views Still To Do

### 2.1 Nurse
- **Nurse patient list**  
  Either:
  - Use a dedicated nurse list view and template (e.g. `core:nurse_patients` → nurse list with “Vitals / Notes / Observations” per patient), or  
  - Keep redirect to `patients:patient_list` and add nurse action links from patient detail.
- **Vitals**  
  - URL: e.g. `/nurse/patients/<id>/vitals/`.  
  - View: form to create `Vitals` (systolic, diastolic, pulse, temperature_c, weight_kg, spo2, notes); list recent vitals.  
  - Template: `nurse_patient_vitals.html` exists but expects `patient`, `form`, `recent_vitals`; field names in template may need aligning with model (`bp_systolic`/`bp_diastolic` vs `systolic`/`diastolic`, etc.).
- **Nursing notes**  
  - URL: e.g. `/nurse/patients/<id>/notes/`.  
  - View: create `NursingNote` (note text); list previous notes.  
  - Template: `nurse_patient_notes.html` exists; expects `patient`, `form`, `notes` (with `created_at`, `author_display`, `body`).
- **Observations**  
  - URL: e.g. `/nurse/patients/<id>/observations/`.  
  - View: if you have an “Observation” model, add create + list; otherwise repurpose or add a simple model.  
  - Template: `nurse_patient_observations.html` exists; expects `patient`, `form`, `observations`.

### 2.2 Doctor
- **Doctor patient list**  
  Either a dedicated doctor list (e.g. “My patients” with “Open file”) or keep redirect to `patients:patient_list` and add “Open file” from patient detail.
- **Patient file / encounter**  
  - URL: e.g. `/doctor/patients/<id>/file/`.  
  - View: patient summary, allergies, link to current/open encounter; actions: notes, prescriptions, orders, treatment.  
  - Template: `doctor_patient_file.html` exists; expects `patient`, `timeline` (items with `at`, `kind_display`, `summary`).
- **Clinical notes**  
  - URL: e.g. `/doctor/patients/<id>/notes/`.  
  - View: create/update Encounter clinical_notes; draft vs finalize (set status, finalized_at, finalized_by).  
  - Template: `doctor_patient_notes.html`; expects `patient`, `form`, `notes` (with `created_at`, `status_display`, `body`).
- **Prescriptions**  
  - URL: e.g. `/doctor/patients/<id>/prescriptions/`.  
  - View: CRUD for `Prescription` (medication, dosage, instructions); draft/active if you add status.  
  - Template: `doctor_patient_prescriptions.html`; expects `patient`, `form`, `prescriptions`.
- **Lab / imaging orders**  
  - URL: e.g. `/doctor/patients/<id>/orders/`.  
  - View: if you have a LabOrder/ImagingOrder model, add create + list; otherwise add model and view.  
  - Template: `doctor_patient_orders.html`; expects `patient`, `form`, `orders` (with `created_at`, `kind_display`, `name`, `status_display`).
- **Treatment plans**  
  - URL: e.g. `/doctor/patients/<id>/treatment/`.  
  - View: if you have a TreatmentPlan model, add create + list; otherwise add model and view.  
  - Template: `doctor_patient_treatment.html`; expects `patient`, `form`, `plans`.

### 2.3 Reception
- **Create / edit appointment**  
  - URLs: e.g. `/reception/appointments/create/`, `/reception/appointments/<id>/edit/`.  
  - View: form (patient, doctor/staff optional, date/time slot, status, notes); save `Appointment`.  
  - No template yet; reception appointments page currently list-only.
- **Send reminders**  
  - URL: e.g. `/reception/appointments/<id>/remind/`.  
  - View: call `send_appointment_reminder_email` and/or `send_appointment_reminder_sms` from `patients.notifications`; then redirect with message.  
  - Add “Send reminder” button/link on reception appointments list or detail.
- **Collect payment**  
  - URL: e.g. `/reception/invoices/<id>/pay/`.  
  - View: form (amount, method: cash/EFT/card); create `Payment`, update invoice status if fully paid.  
  - Add “Collect payment” link from reception invoices list to this view.

### 2.4 Coder
- **Apply codes / claim per invoice**  
  - URL: e.g. `/coder/invoices/<id>/` (detail).  
  - View: show encounter(s) and documented diagnoses/procedures; form to assign ICD/CPT (or select from lookup); create/update `Claim` and `ClaimLine`; optional “Generate claim” action.  
  - Template: not yet; coder invoices page is list-only.

### 2.5 Admin (practice)
- **Practice settings (editable)**  
  - View: form to update practice name, address, phone, email, slot duration (if you add it to the model).  
  - Optional: map embed (e.g. Google Maps) for address.
- **Notification settings**  
  - URL: e.g. `/admin-practice/notifications/`.  
  - View: email/SMS template placeholders and reminder timing (e.g. “remind X hours before”); can be stored in practice or in settings.  
  - Template: new; currently only a short note on `admin_settings.html`.

### 2.6 Superuser
- **Super dashboard**  
  - URL: e.g. `/super/` or reuse `/admin/`.  
  - Optional: high-level stats (practices, users, usage).
- **Impersonate**  
  - URL: e.g. `/super/impersonate/<user_id>/`.  
  - View: switch session to that user (or set “impersonating” in session); **must log to AuditLog** (user, action=impersonate, target_user).  
  - Permissions: `can_impersonate(user)` already in `core.permissions`.
- **Global settings**  
  - URL: e.g. `/super/settings/`.  
  - View: billing, subscriptions, limits (if you have such models/settings).  
  - Template: new or stub.

---

## 3. Integrations & Configuration

### 3.1 PayFast (patient payments)
- **Current state:** `PatientPayView` has a TODO; it does not build the PayFast URL. It only shows a message that online payment will be available once configured.
- **To do:**  
  - Implement signed PayFast payment URL (amount, return_url, cancel_url, notify_url).  
  - Add PayFast notify/callback view to receive payment result and create `Payment`, update `Invoice.status`.  
  - Configure `PAYFAST_MERCHANT_ID`, `PAYFAST_MERCHANT_KEY`, and any passphrase in settings (and keep keys out of version control).

### 3.2 Email (SMTP)
- Used for password reset and (when called) appointment reminders.  
- Ensure `DEFAULT_FROM_EMAIL`, `EMAIL_HOST`, etc. are set for production.  
- Optional: practice-specific “from” or templates.

### 3.3 SMS (Twilio)
- `patients.notifications` has `send_appointment_reminder_sms` and `send_billing_reminder_sms`.  
- Configure Twilio credentials (e.g. `TWILIO_*`) and ensure they are used when “Send reminder” is triggered.

---

## 4. Frontend / Templates

### 4.1 Templates that reference missing URLs
These templates exist but use URL names that **do not exist** in `core/urls.py` or elsewhere:

- **Nurse:**  
  `nurse_patients.html` uses `core:nurse_patient_vitals`, `core:nurse_patient_notes`, `core:nurse_patient_observations`.  
  Currently `core:nurse_patients` redirects to `patients:patient_list`, so the nurse-specific list template is **not** used by any view.  
  **Options:** (a) Add nurse vitals/notes/observations URLs and views and use a real nurse list view with this template, or (b) remove/change links to point to `patients:patient_detail` and add nurse actions there.

- **Doctor:**  
  `doctor_patients.html`, `doctor_patient_file.html`, `doctor_patient_notes.html`, `doctor_patient_prescriptions.html`, `doctor_patient_orders.html`, `doctor_patient_treatment.html` use `core:doctor_patient_file`, `core:doctor_patient_notes`, etc.  
  None of these URLs exist; `core:doctor_patients` redirects to `patients:patient_list`.  
  **To do:** Add the doctor URLs and views above, and optionally a dedicated doctor patient list view that uses `doctor_patients.html`.

### 4.2 Template variable alignment
- **Nurse vitals:** Template uses `recent_vitals` with e.g. `bp_systolic`/`bp_diastolic`; model has `systolic`/`diastolic`. Adjust template or expose model fields with the expected names in context.
- **Nurse notes:** Template expects `body` and `author_display`; model has `note` and `author`. Map in view or template.
- **Coder reports:** View passes `claims_by_status` with keys `status` and `count`; template uses `row.status` and `row.count` — already correct.

---

## 5. Optional / Nice-to-have

- **Demo users:** Document or automate `create_demo_users` (or similar) for each role so testers can log in without creating users manually.
- **Patient “invoices” alias:** Your spec had “/patient/invoices/”; currently payments are under `/patient/payments/`. Add redirect or link if you want a dedicated invoices URL.
- **Reception calendar view:** Spec mentioned “Calendar view” for appointments; current reception appointments page is a list. Add a calendar UI (e.g. full calendar or simple month grid) if desired.
- **Home hero video:** `home.html` can use `static/video/hero.mp4` and optional `static/img/hero_poster.jpg`; add the file(s) for the hero background.
- **Favicon:** Already set to `static/img/logo.png` in base template.

---

## 6. Quick checklist (by role)

| Area | Item | Status |
|------|------|--------|
| **Auth** | Login, logout, password reset | Done |
| **Patient** | Dashboard, records, appointments, documents, payments list | Done |
| **Patient** | Pay invoice (PayFast redirect + notify) | TODO |
| **Reception** | Dashboard, patients CRUD, appointments list, invoices list | Done |
| **Reception** | Create/edit appointment, send reminder, collect payment | TODO |
| **Nurse** | Dashboard, patient list redirect | Done |
| **Nurse** | Vitals, nursing notes, observations (URLs + views + use nurse list template) | TODO |
| **Doctor** | Dashboard, patient list redirect | Done |
| **Doctor** | Patient file, notes, prescriptions, orders, treatment (URLs + views) | TODO |
| **Coder** | Dashboard, codes, invoices list, reports | Done |
| **Coder** | Invoice detail: apply ICD/CPT, generate claim | TODO |
| **Admin** | Dashboard, users, settings (read-only) | Done |
| **Admin** | Editable practice settings, notification settings page | TODO |
| **Super** | Audit log | Done |
| **Super** | Super dashboard, impersonate, global settings | TODO |

Use this file as a single reference for what’s done and what’s left; update it as you complete items.
