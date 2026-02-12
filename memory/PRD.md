# Typing Practice Application - PRD

## Overview
A comprehensive typing practice application for institutes, featuring multi-user authentication, typing tests, and administrative controls.

## Core Features

### 1. Authentication System
- Excel-based user authentication (Login_Details.xlsx)
- Admin login (admink/kadmin)
- JWT token-based sessions
- Password hashing with bcrypt

### 2. Typing Tests
- **Word Typing Test**: Random 200 words from English word list
- **Beginner Practice Tests**:
  - Home Row Practice (asdf jkl;)
  - Sentence Spacing
  - Vertical Finger Reach
  - Top Row Practice
  - Bottom Row Practice
- Selectable durations: 1, 2, 3, 5, 10, 15 minutes, or No Timer
- Real-time feedback (correct/incorrect word highlighting)
- Auto-scrolling 2-row viewport

### 3. Multi-Language Support
- English and Hindi (Devlys 010 font encoding)
- Language selector in header
- Separate content for each language

### 4. Student Flow
- Student name modal on login
- Student name displayed on dashboard
- Personalized scorecard with rating (4-10 scale)

### 5. Admin Panel Features
- **User Management**: Add, delete users, reset passwords
- **Practice Content Manager**: Customize practice text per test and language
- **Bonus Button Settings**: Control button text, URL, enable/disable (for Hindi mode)
- **Login Logs**: View login activity with search, date filters, pagination, CSV export

### 6. Certificate Generation (NEW - Feb 2026)
- Generate Certificate button in sidebar
- Password verification (password = username)
- Custom fonts: Great Vibes (student name), Gotham Bold (institute), Gotham Medium (date)
- Download options: PDF, JPG, PNG
- High-resolution export

### 7. Login Activity Tracking (NEW - Feb 2026)
- Tracks: Login ID, Name, Login time, Logout time, Duration
- Session duration in HH:MM:SS format
- Activity heartbeat every 30 seconds
- Auto-calculate duration on browser close (using last activity)
- Admin UI with search, filters, pagination, CSV export

### 8. Bonus Button (NEW - Feb 2026)
- Shows only when Hindi language is selected
- Admin-controlled: text, URL, enable/disable
- Default: "🎁 Click Here for Bonus" → google.com
- Attractive gradient styling

## Technical Stack

### Frontend
- React 18
- Tailwind CSS
- shadcn/ui components
- axios for API calls
- html2canvas + jspdf for certificate generation

### Backend
- FastAPI
- Python 3
- openpyxl for Excel handling
- bcrypt for password hashing
- JWT for authentication

### Data Storage
- Login_Details.xlsx - User credentials
- user_trials.json - Trial/payment status (currently unused)
- custom_practice_content.json - Custom practice text
- login_logs.json - Login activity logs
- admin_settings.json - Admin configurable settings

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/heartbeat` - Activity tracking
- `GET /api/auth/verify` - Token verification
- `GET /api/auth/trial-status` - Trial status (legacy)

### Typing Tests
- `GET /api/words` - Get random word list
- `GET /api/practice-content/{language}/{test_id}` - Get practice content

### Admin
- `GET /api/admin/users` - List users
- `POST /api/admin/users` - Add user
- `DELETE /api/admin/users/{login_id}` - Delete user
- `PUT /api/admin/users/{login_id}/reset-password` - Reset password
- `GET /api/admin/practice-content` - Get all custom content
- `PUT /api/admin/practice-content` - Update practice content
- `POST /api/admin/practice-content/reset-all` - Reset all to defaults
- `GET /api/admin/login-logs` - Get login logs (with filters/pagination)
- `GET /api/admin/login-logs/export` - Export logs as CSV
- `GET /api/settings/bonus-button` - Get bonus button settings
- `PUT /api/admin/settings/bonus-button` - Update bonus button settings

## Test Credentials
- **Admin**: login_id: `admink`, password: `kadmin`
- **User**: login_id: `900726`, password: `kd@123`, username: `Kshitij Dhameja`

## What's Implemented ✅
- [x] Core typing test application
- [x] Multi-user authentication
- [x] Admin panel with user management
- [x] Practice content customization
- [x] Multi-language support (EN/Hindi)
- [x] Student identification flow
- [x] Scorecard with rating
- [x] Certificate generation with verification
- [x] Login activity logging
- [x] Bonus button for Hindi mode

## Known Limitations
- Hindi font (Devlys 010) requires local installation
- Trial/Payment system exists but not fully functional
- No real-time sync between admin changes and user sessions

## Future Enhancements (Backlog)
- [ ] Admin toggle for Hindi language per user
- [ ] Student progress tracking/analytics
- [ ] Typing speed leaderboard
- [ ] More practice test types
