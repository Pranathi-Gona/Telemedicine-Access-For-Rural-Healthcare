# End-to-End Manual Test Checklist

## Language & public site

- [ ] First visit redirects to language selection; English is default if skipped
- [ ] Switching language updates the entire UI immediately, persists across refresh
- [ ] Landing, About, How It Works, Contact all render and translate correctly

## Registration & auth

- [ ] Patient registration → lands on patient dashboard
- [ ] Doctor registration → lands on doctor dashboard, shows "pending verification"
- [ ] Login/logout works for all three roles
- [ ] Wrong password shows a clear error, doesn't crash
- [ ] 6 rapid failed logins → 429 rate limit

## Admin

- [ ] Admin sees real dashboard stats
- [ ] Admin verifies a pending doctor → doctor appears in patient search immediately
- [ ] Admin suspends a patient → that patient can't log in until reactivated
- [ ] Audit log shows real entries for logins, verifications, status changes

## Doctor setup

- [ ] Doctor sets weekly availability → appears on their public profile
- [ ] Doctor edits profile → changes persist

## Booking → consultation → prescription (the core loop)

- [ ] Patient searches doctors, filters by specialty/language
- [ ] Patient books a real available slot (from the doctor's actual availability)
- [ ] Doctor confirms → patient gets a real notification
- [ ] Both sides can join the same Jitsi room and see/hear each other
- [ ] Doctor writes consultation notes (doctor-only, not visible to patient)
- [ ] Doctor writes a prescription → appointment auto-completes → patient sees it with Print working
- [ ] Patient and doctor can chat on the confirmed appointment; both get notified of new messages

## Reschedule / cancel / no-show

- [ ] Patient requests reschedule on a confirmed appointment; doctor can accept (time updates) or decline (stays as-is)
- [ ] Either side can cancel; the cancelled slot becomes bookable again by someone else
- [ ] Doctor can mark a confirmed appointment No-Show
- [ ] Doctor can check the (informational-only) attendance risk badge

## Medical records

- [ ] Patient uploads a real PDF/JPG — appears in their list, downloads correctly
- [ ] A doctor with a confirmed/completed appointment CAN view/download that patient's records
- [ ] A doctor without that relationship gets 403 (verify via Postman, not just UI)

## AI Health Assistant

- [ ] Selecting an emergency symptom (e.g. chest pain) returns the hard-coded emergency response, not a model prediction
- [ ] A normal symptom combination returns a real prediction + specialty + risk badge
- [ ] "Find a Doctor" from the result pre-fills and searches; falls back gracefully if no exact specialty match
- [ ] Assessment history persists and displays correctly

## Responsive & multilingual spot-check

- [ ] Narrow (mobile-width) browser: header nav wraps, forms remain usable, buttons stay tappable
- [ ] Full flow above repeated at least once in Hindi or Punjabi to confirm nothing breaks outside English
