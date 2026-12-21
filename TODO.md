# Bible Slot - Development TODO

## ✅ Completed

- [x] Project setup with Next.js, TypeScript, Tailwind
- [x] Database schema with RLS policies
- [x] Member request form
- [x] Admin authentication
- [x] Admin arrange interface
- [x] Slot reordering (up/down buttons)
- [x] 120-minute time limit enforcement
- [x] Publish sessions
- [x] Private slot view pages
- [x] Push notification setup
- [x] Service worker
- [x] PWA manifest
- [x] Notify interface
- [x] Send notifications API
- [x] WhatsApp fallback links
- [x] Build successfully

## 🔧 High Priority (Core Features)

### Add Member from Requests UI
- [ ] Create RequestsList component
- [ ] Show pending requests in admin
- [ ] "Add to session" button for each request
- [ ] Modal/form to set minutes when adding
- [ ] Update request status to "approved"
- [ ] Refresh slots list after adding

**Files to create:**
- `components/admin/RequestsList.tsx`
- `app/api/admin/requests/route.ts` (GET pending)

**API endpoint needed:**
```typescript
GET /api/admin/requests
// Returns list of pending requests with member info

POST /api/admin/requests/approve
// Body: { request_id, session_id, minutes }
// Creates slot, updates request status
```

### Edit Slot Minutes UI
- [ ] Add edit button/icon to each slot
- [ ] Inline input or modal for minutes
- [ ] Validate against 120-minute limit
- [ ] Update via existing PATCH /api/admin/slots
- [ ] Show error if would exceed limit
- [ ] Recalculate start times on success

**Files to modify:**
- `components/admin/ArrangeView.tsx` (add edit UI)

### Delete Slot UI
- [ ] Add delete button to each slot
- [ ] Confirmation dialog
- [ ] DELETE endpoint for slots
- [ ] Recalculate positions of remaining slots
- [ ] Refresh list

**Files to create:**
- `app/api/admin/slots/[id]/route.ts` (DELETE)

**Files to modify:**
- `components/admin/ArrangeView.tsx` (add delete button)

## 🎨 Medium Priority (UX Improvements)

### Better Loading States
- [ ] Skeleton loaders for arrange view
- [ ] Loading spinner for slot operations
- [ ] Optimistic UI updates
- [ ] Toast notifications for success/error

**Library suggestion:** `sonner` for toast notifications

### Confirmation Dialogs
- [ ] "Are you sure?" before delete
- [ ] "Publish session?" confirmation
- [ ] "Send notifications?" confirmation

**Library suggestion:** Use native `confirm()` or build custom modal

### Form Validation
- [ ] Real-time phone number validation
- [ ] Show formatted phone as user types
- [ ] Highlight errors before submit
- [ ] Better error messages

### Session Date Picker
- [ ] Allow admin to pick any weekday date
- [ ] Not just current week
- [ ] Show calendar interface
- [ ] Filter by date range

## 📱 Low Priority (Nice to Have)

### Admin Dashboard
- [ ] View all requests (pending, approved, rejected)
- [ ] Search members by name/phone
- [ ] Filter requests by status
- [ ] View notification history
- [ ] Member activity log

### Public Schedule View
- [ ] Show all slots for a published day
- [ ] Read-only public page
- [ ] No authentication required
- [ ] Could use as announcement board

### Better Icons
- [ ] Design custom 192x192 icon
- [ ] Design custom 512x512 icon
- [ ] Add favicon.ico
- [ ] Add apple-touch-icon.png

**Tool suggestion:** Use Figma or Canva

### Offline Support
- [ ] Cache static assets in service worker
- [ ] Show offline indicator
- [ ] Queue failed requests
- [ ] Sync when back online

### Email Notifications
- [ ] Send email in addition to push
- [ ] Use Supabase Auth email templates
- [ ] Fallback when push fails

## 🔮 Future (Not Now)

### WhatsApp Business API
- [ ] Sign up for WhatsApp Business
- [ ] Get API credentials
- [ ] Create message template
- [ ] Integrate send API
- [ ] Handle delivery status
- [ ] Remove manual wa.me links

**Cost:** WhatsApp Business API has conversation-based pricing

### Recurring Sessions
- [ ] Template system for weekly schedules
- [ ] Copy previous week
- [ ] Auto-create sessions
- [ ] Member history

### Analytics
- [ ] Track request submissions
- [ ] Track notification delivery rates
- [ ] Admin activity log
- [ ] Member engagement metrics

### Multi-tenancy
- [ ] Support multiple churches/groups
- [ ] Separate admin accounts
- [ ] Org-level settings
- [ ] Sub-domains

## 🧪 Testing Checklist

### Local Testing
- [ ] Member can submit request
- [ ] Admin can log in
- [ ] Admin can see sessions
- [ ] Admin can reorder slots
- [ ] Admin can publish
- [ ] 120-minute limit works
- [ ] Private slot page loads
- [ ] Service worker registers
- [ ] Notification permission works

### Android Device
- [ ] Submit request works
- [ ] Notification permission
- [ ] Push notification received
- [ ] Notification click works
- [ ] Install prompt appears
- [ ] Installed app works
- [ ] Installed app receives push

### iPhone (iOS 16.4+)
- [ ] Submit request works
- [ ] iOS install instructions shown
- [ ] Can install via Share > Add to Home Screen
- [ ] Installed app requests permission
- [ ] Push notification received (in installed app only)
- [ ] Notification click works

### Desktop (Chrome/Edge)
- [ ] All features work
- [ ] Install prompt works (optional)
- [ ] Notifications work

## 📚 Documentation TODO

- [ ] Add API documentation
- [ ] Add component documentation
- [ ] Add deployment guide (Vercel specific)
- [ ] Add database migration guide
- [ ] Add troubleshooting guide
- [ ] Add contributing guide

## 🐛 Known Issues

1. **TypeScript strict mode disabled**
   - Supabase types return `never` without real DB
   - Need to run type generation after DB setup
   - `@ts-nocheck` added to API routes

2. **Empty icon files**
   - icon-192.png and icon-512.png are placeholders
   - Need actual images

3. **No session date validation in UI**
   - Can't create sessions for past dates
   - Need date picker with validation

4. **No request rejection flow**
   - Can approve but not reject
   - Rejected requests stay as "pending"

## 🎯 MVP Definition

**Minimum Viable Product includes:**
- ✅ Member request submission
- ✅ Admin login
- ✅ Admin arrange with time limit
- ✅ Publish sessions
- ✅ Send notifications
- ✅ Private slot pages
- ⏳ Add member from requests (high priority)
- ⏳ Edit slot minutes (high priority)

**Current Status:** 85% complete

**To reach MVP:** Complete the 2 high-priority features above

## 📞 Support

For help with any of these:
1. Check `PROJECT_STATUS.md` for detailed status
2. Check `SETUP.md` for setup issues
3. Check `QUICK_START.md` for quick reference
4. Check Supabase logs for database errors
5. Check browser console for client errors
