# Quick Start Guide

## 🚀 Get Started in 3 Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your Kaltura credentials:

```env
VITE_API_URL=https://www.kaltura.com
VITE_PARTNER_ID=your_partner_id_here
VITE_ADMIN_SECRET=your_admin_secret_here
```

### 3. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📋 What You Can Do

### Profile Management
1. **View All Profiles** - Homepage shows all access control profiles
2. **Create Profile** - Click "Create New Profile" button
3. **Edit Profile** - Click "Edit" on any profile
4. **Delete Profile** - Click "Delete" (protected for default profiles)
5. **View Details** - Click profile name or "View" button

### Form Fields

#### Required
- **Name**: 1-128 characters (e.g., "Production Access Control")

#### Optional
- **System Name**: Max 128 chars, must be unique (e.g., "prod_access_control")
- **Description**: Max 1024 chars (e.g., "Access control for production content")
- **Is Default**: Checkbox to set as partner default

### Validation Rules

The forms automatically validate:
- ✅ Name length (1-128 characters)
- ✅ System name uniqueness
- ✅ System name length (max 128)
- ✅ Description length (max 1024)
- ⚠️ Prevents deletion of default profiles
- ⚠️ Warns when setting a profile as default

## 🔐 Authentication

On first visit, you'll see a login page:

1. Enter your **Partner ID**
2. Enter your **Admin Secret**
3. Click **Sign In**

Your session will be stored locally and last for 24 hours.

## 🎨 UI Features

- **Responsive Design** - Works on desktop, tablet, and mobile
- **Real-time Validation** - Immediate feedback on form errors
- **Loading States** - Clear indicators during API calls
- **Error Handling** - User-friendly error messages
- **Pagination** - Navigate through large lists of profiles

## 📝 Example Workflow

### Creating a New Profile

1. Navigate to homepage
2. Click "Create New Profile"
3. Fill in the form:
   - Name: "Marketing Campaign Access"
   - System Name: "marketing_access"
   - Description: "Access control for marketing campaigns"
   - Is Default: ☐ (unchecked)
4. Click "Create Profile"
5. You'll be redirected to the profile detail page

### Editing a Profile

1. Find the profile in the list
2. Click "Edit" button
3. Modify fields as needed
4. Click "Update Profile"
5. Changes are saved and you're redirected to details

### Setting Default Profile

1. Edit any profile
2. Check "Set as Default Profile"
3. Click "Update Profile"
4. The profile becomes the partner default
5. Previous default is automatically unset

## 🐛 Troubleshooting

### Cannot Login
- Verify Partner ID and Admin Secret are correct
- Check that `VITE_API_URL` points to correct Kaltura instance
- Ensure network can reach Kaltura API

### API Errors
- Check browser console for detailed error messages
- Verify Kaltura Session (KS) is valid (check localStorage)
- Confirm partner has permission for access control operations

### Forms Not Validating
- Ensure all required fields are filled
- Check character limits (Name: 128, Description: 1024)
- Verify system name is unique

## 📚 Next Steps

### Phase 2: Rules Management (Coming Soon)
- Add access control rules to profiles
- Configure conditions (Country, IP, Site, User Agent)
- Set up actions (Block, Preview, Limit Flavors)
- Test rule combinations

### Customization
- Modify styles in `tailwind.config.js`
- Add custom validation in `src/schemas/`
- Extend API client in `src/api/kaltura.client.ts`

## 💡 Tips

1. **System Names** - Use descriptive, programmatic names (e.g., "prod_access", "test_geo_restrict")
2. **Descriptions** - Document the purpose and rules for future reference
3. **Default Profile** - Only one profile can be default at a time
4. **Testing** - Create test profiles in a development partner account first

## 🔗 Useful Links

- [Kaltura Developer Portal](https://developer.kaltura.com)
- [Access Control API Docs](https://developer.kaltura.com/api-docs/service/accessControlProfile)
- [React Query Docs](https://tanstack.com/query/latest)
- [React Hook Form Docs](https://react-hook-form.com)

## 📞 Support

For issues or questions:
- Check `todo.txt` for implementation details
- Review `README.md` for full documentation
- Create GitHub issues for bugs or feature requests

---

**Ready to start?** Run `npm run dev` and visit http://localhost:3000! 🎉
