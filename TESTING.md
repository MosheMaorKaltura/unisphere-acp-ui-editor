# Testing Guide

## Quick Test (5 minutes)

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Configure Environment

Create `.env` file with your Kaltura credentials:

```bash
# Copy the template
cp .env.example .env

# Edit .env with your credentials
nano .env  # or use any text editor
```

Your `.env` should look like:
```env
VITE_API_URL=https://www.kaltura.com
VITE_PARTNER_ID=123456
VITE_ADMIN_SECRET=your_admin_secret_here
```

**Where to find your credentials:**
- Partner ID: Kaltura Management Console (KMC) → Settings → Integration Settings
- Admin Secret: KMC → Settings → Integration Settings → Administrator Secret

### Step 3: Start Development Server

```bash
npm run dev
```

You should see:
```
  VITE v5.0.12  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

### Step 4: Open Browser

Navigate to: **http://localhost:3000**

---

## 🎯 Test Scenarios

### Test 1: Login ✅
1. You should see the login page
2. Enter your Partner ID
3. Enter your Admin Secret
4. Click "Sign in"
5. **Expected**: Redirect to profiles list

**Troubleshooting:**
- If login fails, check credentials in `.env`
- Check browser console (F12) for error messages
- Verify API URL is correct

### Test 2: List Profiles ✅
1. After login, you should see the profiles list
2. **Expected**:
   - Table with existing profiles (if any)
   - "Create New Profile" button
   - Pagination (if >20 profiles)

### Test 3: Create New Profile ✅
1. Click "Create New Profile" button
2. Fill in the form:
   ```
   Name: Test Profile
   System Name: test_profile_123
   Description: This is a test profile for validation
   Is Default: ☐ (unchecked)
   ```
3. Click "Create Profile"
4. **Expected**:
   - Success message
   - Redirect to profile detail page
   - Profile appears in list

**Test Validation:**
- Try empty name → Should show "Name is required"
- Try name with 200 characters → Should show "Name must be 128 characters or less"
- Create profile with system name "test_profile_123"
- Try creating another with same system name → Should show error

### Test 4: View Profile Details ✅
1. Click on any profile name or "View" button
2. **Expected**:
   - Profile information displayed
   - Metadata (ID, Partner ID, dates)
   - Rules section
   - Edit and Delete buttons

### Test 5: Edit Profile ✅
1. Click "Edit" on any profile
2. Modify the description
3. Click "Update Profile"
4. **Expected**:
   - Success message
   - Changes saved
   - "Update Profile" button disabled if no changes

**Test Validation:**
- Make changes then click Cancel → Should discard changes
- Change name to empty → Should show validation error
- Change system name to existing one → Should show uniqueness error

### Test 6: Set Default Profile ✅
1. Edit any non-default profile
2. Check "Set as Default Profile"
3. Click "Update Profile"
4. **Expected**:
   - Warning message appears when checkbox is checked
   - Profile becomes default
   - Badge changes to "Default"

### Test 7: Delete Profile ✅
1. Try to delete a default profile
2. **Expected**: Delete button is disabled
3. Try to delete a non-default profile
4. Click "Delete"
5. Confirm deletion
6. **Expected**: Profile removed from list

### Test 8: Pagination ✅
*Only if you have >20 profiles*
1. Navigate through pages
2. **Expected**: Previous/Next buttons work

### Test 9: Logout ✅
1. Click "Logout" button in header
2. **Expected**: Redirect to login page
3. Try accessing `/profiles` directly
4. **Expected**: Redirect to login page

---

## 🔍 What to Check

### Visual Testing
- ✅ Responsive design (resize browser window)
- ✅ Loading spinners appear during API calls
- ✅ Error messages display in red
- ✅ Success messages appear
- ✅ Forms are aligned properly
- ✅ Buttons have hover effects

### Functionality Testing
- ✅ Form validation works in real-time
- ✅ Character counts update
- ✅ Required fields marked with asterisk
- ✅ Help text appears below inputs
- ✅ Confirmation dialogs appear for destructive actions
- ✅ Navigation works (back buttons, links)

### Browser Console
Press F12 and check:
- ✅ No console errors (red text)
- ✅ API calls succeed (Network tab)
- ✅ KS is stored in localStorage (Application tab)

---

## 🧪 Advanced Testing

### Test API Client Directly

Open browser console on the app and run:

```javascript
// Check if KS is stored
console.log(localStorage.getItem('kaltura_ks'));

// Test API call
const client = window.kalturaClient;
// This won't work as client isn't exposed, but you can test via UI
```

### Test Edge Cases

1. **Very Long Description** (1024 characters):
   - Copy 1024 characters into description
   - Should be accepted
   - Try 1025 characters
   - Should show validation error

2. **Special Characters in Name**:
   - Try: `Test & Profile <special>`
   - Should be accepted

3. **System Name Edge Cases**:
   - Empty string (should work - optional field)
   - Single character (should work)
   - 128 characters (should work)
   - 129 characters (should fail)

4. **Concurrent Operations**:
   - Open two browser tabs
   - Create profile in one tab
   - Refresh list in other tab
   - Should see new profile

### Test Error Handling

1. **Invalid Credentials**:
   - Logout
   - Try login with wrong credentials
   - Should show error message

2. **Network Error**:
   - Open DevTools → Network tab
   - Set throttling to "Offline"
   - Try creating a profile
   - Should show error message

3. **Invalid Profile ID**:
   - Navigate to `/profiles/999999999`
   - Should show error message

---

## 📊 Expected Results Summary

| Test | Expected Result |
|------|----------------|
| Login with valid credentials | ✅ Success, redirect to profiles |
| Login with invalid credentials | ❌ Error message displayed |
| View profiles list | ✅ Table with data or empty state |
| Create profile with valid data | ✅ Profile created, success message |
| Create profile with invalid data | ❌ Validation errors shown |
| Edit profile | ✅ Changes saved |
| Delete default profile | ❌ Button disabled |
| Delete non-default profile | ✅ Profile deleted |
| Set as default | ✅ Profile becomes default |
| Navigation | ✅ All links work |
| Logout | ✅ Redirect to login |

---

## 🐛 Common Issues & Solutions

### Issue: "npm install" fails
**Solution**:
```bash
# Clear npm cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Issue: Port 3000 already in use
**Solution**:
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
# Or use different port
npm run dev -- --port 3001
```

### Issue: Login fails with valid credentials
**Solution**:
1. Check browser console for errors
2. Verify VITE_API_URL is correct (https://www.kaltura.com)
3. Try generating KS manually using API console
4. Check partner has access control permissions

### Issue: "Module not found" errors
**Solution**:
```bash
# Install missing dependencies
npm install
# Or specific package
npm install react-router-dom
```

### Issue: Tailwind styles not loading
**Solution**:
```bash
# Restart dev server
# Make sure tailwind.config.js exists
npm run dev
```

### Issue: TypeScript errors
**Solution**:
```bash
# Run type check
npm run type-check
# Check tsconfig.json is present
```

---

## 🚀 Quick Smoke Test (2 minutes)

```bash
# 1. Install and start
npm install && npm run dev

# 2. Test in browser:
# - Login (http://localhost:3000)
# - Create one profile
# - Edit it
# - View details
# - Delete it
# - Logout

# ✅ If all work, app is ready!
```

---

## 📸 Screenshots to Verify

Take screenshots of:
1. ✅ Login page
2. ✅ Profiles list (with data)
3. ✅ Create profile form
4. ✅ Profile detail page
5. ✅ Edit profile form
6. ✅ Validation errors
7. ✅ Success messages

---

## 🔗 Testing Resources

- **Browser DevTools**: F12 (Chrome/Firefox/Edge)
- **React DevTools**: [Chrome Extension](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi)
- **Network Tab**: Monitor API calls
- **Console Tab**: Check for errors
- **Application Tab**: View localStorage

---

## ✅ Test Checklist

```
User Authentication:
☐ Login with valid credentials works
☐ Login with invalid credentials shows error
☐ Logout works
☐ Protected routes redirect to login

Profile List:
☐ List displays correctly
☐ Pagination works (if applicable)
☐ Loading state shows
☐ Empty state shows (if no profiles)

Create Profile:
☐ Form displays correctly
☐ Name validation works (1-128 chars)
☐ System name validation works (max 128 chars)
☐ Description validation works (max 1024 chars)
☐ System name uniqueness check works
☐ Create success redirects to detail page

Edit Profile:
☐ Form pre-populates with existing data
☐ Validation works same as create
☐ Save button disabled when no changes
☐ Changes save correctly
☐ Cancel discards changes

View Profile:
☐ All data displays correctly
☐ Dates format correctly
☐ Default badge shows for default profiles

Delete Profile:
☐ Cannot delete default profile
☐ Confirmation dialog appears
☐ Delete removes profile from list

Set Default:
☐ Warning shows when checking "Set as Default"
☐ Profile becomes default after save
☐ Previous default is unset

UI/UX:
☐ Responsive design works on mobile
☐ Loading spinners show during API calls
☐ Error messages are user-friendly
☐ Success messages appear
☐ Navigation works correctly
☐ No console errors
```

---

## 🎓 Manual Testing Script

Copy this and follow along:

```
1. Open http://localhost:3000
2. Enter Partner ID: [your_partner_id]
3. Enter Admin Secret: [your_admin_secret]
4. Click "Sign in" → ✅ Should redirect to profiles list

5. Click "Create New Profile"
6. Enter Name: "Test Profile 001"
7. Enter System Name: "test_profile_001"
8. Enter Description: "This is a test profile"
9. Click "Create Profile" → ✅ Should show success and redirect

10. Find "Test Profile 001" in list
11. Click "View" → ✅ Should show profile details

12. Click "Edit Profile"
13. Change Description to "Updated description"
14. Click "Update Profile" → ✅ Should save changes

15. Go back to list
16. Click "Delete" on "Test Profile 001"
17. Confirm deletion → ✅ Profile should disappear

18. Click "Logout" → ✅ Should return to login page

✅ All tests passed? Application is working correctly!
```

---

## 💡 Pro Tips

1. **Use Browser DevTools**: Keep console open to catch errors early
2. **Test in Incognito**: Ensures clean state without cached data
3. **Try Different Browsers**: Test in Chrome, Firefox, Safari
4. **Mobile Testing**: Use Chrome DevTools device emulation
5. **Network Throttling**: Test with slow 3G to see loading states

---

Need help? Check browser console (F12) for detailed error messages!
