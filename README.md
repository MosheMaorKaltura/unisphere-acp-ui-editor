# Kaltura Access Control Profile UI

A modern React application for managing Kaltura Access Control Profiles. This UI provides a complete interface for creating, viewing, updating, and deleting access control profiles with comprehensive form validation.

## Features

### Profile Management
- ✅ **Create** new access control profiles with validation
- ✅ **View** profile details and metadata
- ✅ **Update** existing profiles
- ✅ **Delete** profiles (with protection for default profiles)
- ✅ **List** all profiles with pagination
- ✅ **Set default** profile for partner

### Validation
- Name: 1-128 characters (required)
- System Name: max 128 characters (optional, unique)
- Description: max 1024 characters (optional)
- Prevents deletion of default profiles
- Real-time form validation with error messages

### Technical Features
- Built with **React 18** and **TypeScript**
- **React Hook Form** for form management
- **Zod** for schema validation
- **TanStack Query** (React Query) for API state management
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Vite** for fast development

## Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn
- Kaltura Partner ID and Admin Secret

### Installation

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your Kaltura credentials
# VITE_API_URL=https://www.kaltura.com
# VITE_PARTNER_ID=your_partner_id
# VITE_ADMIN_SECRET=your_admin_secret
```

### Development

```bash
# Start development server
npm run dev

# Open browser to http://localhost:3000
```

### Build

```bash
# Type check
npm run type-check

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── api/                    # API client and Kaltura integration
│   └── kaltura.client.ts   # Kaltura API client
├── components/             # React components
│   ├── forms/             # Form components
│   │   └── AccessControlProfileForm.tsx
│   ├── layout/            # Layout components
│   │   └── Layout.tsx
│   └── ui/                # Reusable UI components
│       ├── Button.tsx
│       ├── FormInput.tsx
│       ├── FormTextarea.tsx
│       └── FormCheckbox.tsx
├── contexts/              # React contexts
│   └── AuthContext.tsx    # Authentication context
├── hooks/                 # Custom React hooks
│   └── useAccessControlProfiles.ts
├── pages/                 # Page components
│   ├── LoginPage.tsx
│   ├── ProfileListPage.tsx
│   ├── ProfileCreatePage.tsx
│   ├── ProfileEditPage.tsx
│   └── ProfileDetailPage.tsx
├── schemas/               # Zod validation schemas
│   └── accessControlProfile.schema.ts
├── types/                 # TypeScript type definitions
│   └── accessControl.ts
├── App.tsx               # Main app component
├── main.tsx              # Entry point
└── index.css             # Global styles
```

## API Integration

The application integrates with the Kaltura API v3:

- **Session Management**: Generates admin Kaltura Session (KS)
- **Access Control Profile Service**: Full CRUD operations
- **Error Handling**: Graceful handling of API errors with user feedback

### Supported Operations

```typescript
// List profiles
kalturaClient.listProfiles(filter?, pager?)

// Get single profile
kalturaClient.getProfile(id)

// Add profile
kalturaClient.addProfile(profile)

// Update profile
kalturaClient.updateProfile(id, profile)

// Delete profile
kalturaClient.deleteProfile(id)

// Check system name uniqueness
kalturaClient.isSystemNameUnique(systemName, excludeId?)
```

## User Stories

### Implemented
- ✅ Create new access control profiles
- ✅ View profile details with metadata
- ✅ Update existing profiles
- ✅ Delete non-default profiles
- ✅ Set profile as default
- ✅ Configure system names with uniqueness validation
- ✅ Comprehensive form validation

### Planned (Rules Management)
- ⏳ Configure access control rules (Country, IP, Site, User Agent, Schedule)
- ⏳ Add rule actions (Block, Preview, Limit Flavors, etc.)
- ⏳ Rule conditions with AND/OR logic
- ⏳ Context-based rules (PLAY, DOWNLOAD, etc.)

## Form Validation

All forms include comprehensive validation:

| Field | Validation |
|-------|-----------|
| Name | Required, 1-128 characters |
| System Name | Optional, max 128 characters, unique |
| Description | Optional, max 1024 characters |
| Is Default | Boolean flag with warning |

## Security

- Admin secret stored securely in environment variables
- Kaltura Session (KS) used for all API calls
- Session stored in localStorage (24-hour expiry)
- No credentials transmitted to third parties

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

Copyright © Kaltura Inc. All rights reserved.

## Support

For issues and questions:
- GitHub Issues: [Create an issue](https://github.com/kaltura/access-control-ui/issues)
- Kaltura Developer Portal: https://developer.kaltura.com

## Roadmap

### Phase 1 (Current) ✅
- Basic profile CRUD operations
- Form validation
- Authentication
- Responsive UI

### Phase 2 (Next)
- Full rules management UI
- Condition builder
- Action configuration
- Rule templates

### Phase 3 (Future)
- Bulk operations
- Profile cloning
- Import/Export profiles
- Audit log
- Advanced search/filtering
