# TypingTest Pro - Private Typing Test Website

A secure, private typing test platform with strict access control, similar to 10FastFingers but with reduced features and Excel-based user management.

## Features

### User Features
- **Secure Login**: Landing page is login page - no access without authentication
- **200-Word English Typing Test**: 
  - Words displayed in a scrollable box
  - Real-time word validation (green for correct, red for wrong)
  - Timer starts on first keystroke
  - Press SPACE to submit each word
  - Results display: WPM, Accuracy, Correct/Wrong word counts
- **Clean UI**: Blue and white color scheme matching 10FastFingers

### Admin Features
- **User Management Portal**: Admin dashboard with full CRUD operations
  - View all users
  - Add new users
  - Reset user passwords
  - Delete/revoke user access
- **Secure Admin Access**: Separate admin login credentials

## System Architecture

### Backend
- **Framework**: FastAPI (Python)
- **Authentication**: JWT tokens with bcrypt password hashing
- **Database**: Excel file (`Login_Details.xlsx`) with 3 columns:
  - Login ID (numeric)
  - Password (text, hashed when added via admin)
  - User Name (full name)
- **API Prefix**: All endpoints use `/api` prefix

### Frontend
- **Framework**: React with React Router
- **UI Library**: Shadcn UI components with Tailwind CSS
- **Route Protection**: Protected routes requiring authentication
- **State Management**: React hooks (useState, useEffect)

## User Credentials

### Regular Users (from Excel file)
| Login ID | Password | User Name |
|----------|----------|-----------|
| 900726 | kd@123 | Kshitij Dhameja |
| 901444 | md@123 | Manish Dhameja |
| 902444 | kmd@123 | Kala Manish |
| 909444 | nps@123 | Naresh Singh |

### Admin Credentials (hardcoded)
- **Login ID**: admink
- **Password**: kadmin

## Running Locally

### Prerequisites
- Python 3.8+
- Node.js 16+
- Yarn package manager

### Backend Setup
```bash
cd /app/backend
pip install -r requirements.txt
# Backend runs on http://0.0.0.0:8001 (managed by supervisor)
```

### Frontend Setup
```bash
cd /app/frontend
yarn install
# Frontend runs on http://localhost:3000 (managed by supervisor)
```

### Starting Services
```bash
# Both services are managed by supervisor
sudo supervisorctl status
sudo supervisorctl restart backend
sudo supervisorctl restart frontend
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User/Admin login
- `GET /api/auth/verify` - Verify JWT token

### Typing Test
- `GET /api/words` - Get 200 random words (requires auth)
- `POST /api/test/submit` - Submit test results (requires auth)

### Admin Operations
- `GET /api/admin/users` - List all users (admin only)
- `POST /api/admin/users` - Add new user (admin only)
- `PUT /api/admin/users/{login_id}/reset-password` - Reset password (admin only)
- `DELETE /api/admin/users/{login_id}` - Delete user (admin only)

## Admin Operations Guide

### Add New User
1. Login as admin (admink/kadmin)
2. Click "Add New User" button
3. Fill in:
   - Login ID (e.g., 910000)
   - Password (will be hashed automatically)
   - User Name (full name)
4. Click "Add User"
5. User is added to Excel file with hashed password

### Reset User Password
1. Login as admin
2. Find user in the table
3. Click "Reset Password" button
4. Enter new password
5. Click "Reset Password" to confirm
6. Excel file is updated with new hashed password

### Delete User
1. Login as admin
2. Find user in the table
3. Click "Delete" button
4. Confirm deletion in popup
5. User is removed from Excel file

## Excel File Management

### File Location
`/app/Login_Details.xlsx`

### File Structure
```
Column A: Login (numeric ID)
Column B: Password (plain text or bcrypt hash)
Column C: User (full name)
```

### Important Notes
- **Backup**: Always backup the Excel file before manual edits
- **Password Format**: 
  - Plain text passwords work for backward compatibility
  - New passwords added via admin are bcrypt hashed (start with `$2b$`)
- **Concurrent Access**: Excel file is read/written on each operation
- **File Lock**: Only one admin operation at a time to prevent conflicts

### Manual Excel Updates
If you need to manually edit the Excel file:
1. Stop the backend service: `sudo supervisorctl stop backend`
2. Open `/app/Login_Details.xlsx` in Excel/LibreOffice
3. Add/Edit users (passwords will be plain text until admin resets them)
4. Save and close the file
5. Restart backend: `sudo supervisorctl start backend`

## Security Features

1. **Password Hashing**: bcrypt with salt
2. **JWT Tokens**: 8-hour expiration (480 minutes)
3. **Route Protection**: Frontend and backend validation
4. **Admin Authorization**: Separate role-based access control
5. **CORS Protection**: Configured origins only

## Testing

### Test User Login
```bash
curl -X POST "http://localhost:8001/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"login_id":"900726","password":"kd@123"}'
```

### Test Admin Login
```bash
curl -X POST "http://localhost:8001/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"login_id":"admink","password":"kadmin"}'
```

### Test Protected Endpoint
```bash
TOKEN="<your-jwt-token>"
curl -X GET "http://localhost:8001/api/words" \
  -H "Authorization: Bearer $TOKEN"
```

## Deployment Considerations

### Limitations
1. **Excel as Database**: Not suitable for high concurrency
   - Consider migrating to PostgreSQL/MongoDB for production
2. **File Locking**: Manual file access requires service restart
3. **No Backup**: Implement automated Excel file backups
4. **No Audit Trail**: No logging of admin operations

### Production Recommendations
1. Replace Excel with proper database (MongoDB/PostgreSQL)
2. Add audit logging for admin operations
3. Implement rate limiting on login endpoint
4. Add password complexity requirements
5. Enable HTTPS/SSL certificates
6. Set up automated backups
7. Add email notifications for password resets

## Troubleshooting

### Backend Issues
```bash
# Check backend logs
tail -f /var/log/supervisor/backend.err.log

# Restart backend
sudo supervisorctl restart backend

# Check if backend is running
curl http://localhost:8001/api/
```

### Frontend Issues
```bash
# Check if frontend is running
curl http://localhost:3000

# Restart frontend
sudo supervisorctl restart frontend
```

### Excel File Issues
```bash
# Check file permissions
ls -la /app/Login_Details.xlsx

# Verify file structure
python3 << EOF
import openpyxl
wb = openpyxl.load_workbook('/app/Login_Details.xlsx')
sheet = wb.active
for row in sheet.iter_rows(max_row=5, values_only=True):
    print(row)
wb.close()
EOF
```

## Technical Stack

### Backend
- FastAPI 0.110.1
- Python JWT 2.10.1
- Bcrypt 4.1.3
- Openpyxl 3.1.5
- Uvicorn 0.25.0

### Frontend
- React 19.0.0
- React Router DOM 7.5.1
- Axios 1.8.4
- Shadcn UI Components
- Tailwind CSS 3.4.17
- Lucide React (icons)

## Color Scheme (10FastFingers Style)

- **Primary Blue**: #2563eb (buttons, headers)
- **Light Blue**: #dbeafe to #bfdbfe (background gradient)
- **Success Green**: #16a34a (correct words)
- **Error Red**: #dc2626 (wrong words)
- **White**: #ffffff (cards, containers)
- **Gray**: #6b7280 (text, secondary elements)

## File Structure

```
/app/
├── backend/
│   ├── server.py           # Main FastAPI application
│   ├── requirements.txt    # Python dependencies
│   └── .env               # Environment variables
├── frontend/
│   ├── src/
│   │   ├── App.js         # Main app with routing
│   │   ├── pages/
│   │   │   ├── Login.js           # Login page
│   │   │   ├── UserDashboard.js   # Typing test interface
│   │   │   └── AdminDashboard.js  # Admin panel
│   │   └── components/ui/  # Shadcn UI components
│   ├── package.json       # Node dependencies
│   └── .env              # Frontend environment variables
└── Login_Details.xlsx     # User database (Excel)
```

## Support

For issues or questions:
1. Check logs in `/var/log/supervisor/`
2. Verify Excel file structure
3. Test API endpoints with curl
4. Check browser console for frontend errors

---

**Built with Emergent AI** - Private Access Only
