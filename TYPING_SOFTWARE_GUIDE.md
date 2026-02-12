# Typing Practice Software - Complete Guide

## Overview
Complete typing practice software with multi-student support, multiple test types, and comprehensive scoring system.

## Key Features

### 1. Student Identification System
- **Modal on Login**: After successful login, a modal appears asking for student name
- **Optional Field**: Can be left empty, defaults to "User"
- **Student Display**: Current student name displayed prominently on main screen
- **Change Student Button**: Allows switching between students without logout

### 2. Header & Branding
**Left Side:**
- CNC Infotech logo
- "Hello, [Logged-in User Name]"
- Subtext: "Network Partner – CNC Infotech Skill Development Pvt. Ltd."

**Right Side:**
- Logout button

### 3. Left Sidebar - Practice Tests

#### TIMED TEST
**Word Typing Test**
- Duration Options: 1, 2, 3, 5, 10, 15, 30 minutes
- Dropdown selector for duration
- 200 random English words
- Timer stops automatically at selected duration
- Real-time scoring

#### BEGINNER PRACTICE
All beginner modes are non-timed (unlimited time) focused on accuracy:

1. **Home Row Practice** 🏠
   - Content: `asdf jkl;` repeated patterns
   - Focus: Basic finger positioning

2. **Sentence Spacing Practice** 📝
   - Content: "the quick brown fox jumps over the lazy dog" repeated
   - Focus: Word spacing and common sentences

3. **Vertical Finger Reach Practice** ↕️
   - Content: `frf jtj fgf jhj` patterns
   - Focus: Vertical finger movement

4. **Top Row Practice** 🔼
   - Content: `qwerty uiop` patterns
   - Focus: Top keyboard row

5. **Bottom Row Practice** 🔽
   - Content: `zxcv bnm` patterns
   - Focus: Bottom keyboard row

### 4. Typing Test Behavior
- **Space submits word**
- **Correct word**: Green background
- **Incorrect word**: Red border highlight (text remains gray)
- **Live incorrect highlighting**: Current word shows red border while typing incorrectly
- **Two-row viewport**: Fixed height showing 2 rows, smooth CSS transform scrolling
- **No manual scrolling**: Automatic row-by-row shifting

### 5. Student Scorecard

Displayed after each test completion with:

**Greeting:**
```
🎉 Congratulations, [Student Name]!
This is your score
```

**Metrics:**
- Words Per Minute (WPM)
- Accuracy Percentage
- Correct Words Count
- Wrong Words Count
- Time Taken

**Rating System:**
- Out of 10
- Minimum rating: 4/10 (always motivational)
- Based on WPM + Accuracy

**Rating Logic:**
```
WPM Contribution (max 5 points):
- ≥60 WPM → 5 points
- ≥40 WPM → 4 points
- ≥30 WPM → 3 points
- ≥20 WPM → 2 points
- <20 WPM → 1 point

Accuracy Contribution (max 5 points):
- ≥95% → 5 points
- ≥85% → 4 points
- ≥75% → 3 points
- ≥60% → 2 points
- <60% → 1 point

Final Rating = WPM points + Accuracy points
Minimum enforced: 4/10
```

**Feedback Messages:**
- 9-10/10: "Outstanding performance! You're a typing master!"
- 7-8/10: "Excellent work! Keep up the great practice!"
- 6/10: "Good job! You're making steady progress!"
- 4-5/10: "Great effort! Keep practicing to improve your skills!"

**Action Buttons:**
- Retry Test
- Change Student

### 6. Background Design
- Full-page background image (`/app/frontend/public/background.jpg`)
- Semi-transparent white overlay (90% opacity with backdrop blur)
- Ensures text contrast and readability
- Professional training institute vibe

## User Credentials

### Regular Users (Institute Owners)
| Login ID | Password | User Name |
|----------|----------|-----------|
| 900726 | kd@123 | Kshitij Dhameja |
| 901444 | md@123 | Manish Dhameja |
| 902444 | kmd@123 | Kala Manish |
| 909444 | nps@123 | Naresh Singh |

### Admin
- Login ID: `admink`
- Password: `kadmin`

## Usage Flow

### For Institute Owners:

1. **Login** with credentials (e.g., 900726/kd@123)
2. **Student Modal** appears - enter student name or leave empty
3. **Select Test Type** from sidebar:
   - Word Typing Test (with duration selection)
   - Any Beginner Practice mode
4. **Start Typing** - timer starts on first keystroke
5. **Complete Test** - view scorecard with rating
6. **Options:**
   - Retry Test (same student)
   - Change Student (new student sits down)

### Changing Duration:
1. Select "Word Typing Test" from sidebar
2. Use dropdown to change duration (1-30 minutes)
3. Current test resets automatically

### Switching Between Students:
1. Click "Change Student" button
2. Modal appears for new student name
3. Test resets, ready for new student

## Technical Details

### File Structure
```
/app/frontend/src/
├── pages/
│   ├── Login.js          # Login page with branding
│   ├── UserDashboard.js  # Main typing interface
│   └── AdminDashboard.js # User management
├── components/
│   ├── StudentModal.js   # Student identification modal
│   ├── Sidebar.js        # Test selection sidebar
│   └── ui/               # Shadcn UI components
└── data/
    └── practiceContent.js # Beginner practice content

/app/frontend/public/
├── cnc-logo.jpg         # Company logo
└── background.jpg       # Background image
```

### Key Components

**StudentModal.js**
- Modal dialog for student identification
- Optional input field
- Default value: "User"

**Sidebar.js**
- Test type selection
- Duration selector for word test
- Visual indicators for selected test

**practiceContent.js**
- Defines all beginner practice content
- Specifies if practice is timed or not
- Contains repetitive patterns for muscle memory

### State Management
```javascript
// Student
const [studentName, setStudentName] = useState("");
const [showStudentModal, setShowStudentModal] = useState(true);

// Test Configuration
const [selectedTest, setSelectedTest] = useState("word-test");
const [maxDuration, setMaxDuration] = useState(60);

// Test Progress
const [words, setWords] = useState([]);
const [currentWordIndex, setCurrentWordIndex] = useState(0);
const [correctWords, setCorrectWords] = useState(0);
const [wrongWords, setWrongWords] = useState(0);
const [timer, setTimer] = useState(0);
const [isActive, setIsActive] = useState(false);
const [isFinished, setIsFinished] = useState(false);

// Results
const [wpm, setWpm] = useState(0);
const [accuracy, setAccuracy] = useState(0);
const [rating, setRating] = useState(0);
```

## Customization Guide

### Adding New Beginner Practice Modes

1. **Edit `/app/frontend/src/data/practiceContent.js`:**
```javascript
export const practiceContent = {
  // ... existing content ...
  
  "my-new-practice": {
    name: "My New Practice",
    description: "Practice description",
    content: "word1 word2 word3 repeated pattern here",
    isTimed: false  // false for practice, true for timed
  }
};
```

2. **Edit `/app/frontend/src/components/Sidebar.js`:**
```javascript
const tests = [
  // ... existing tests ...
  { id: "my-new-practice", name: "My New Practice", icon: "🎯", beginner: true },
];
```

### Changing Duration Options

Edit `/app/frontend/src/components/Sidebar.js`:
```javascript
const durations = [
  { value: 60, label: "1 minute" },
  { value: 120, label: "2 minutes" },
  // Add more options here
  { value: 3600, label: "60 minutes" },
];
```

### Customizing Rating Logic

Edit rating calculation in `/app/frontend/src/pages/UserDashboard.js`:
```javascript
const calculateRating = (wpmScore, accuracyScore) => {
  // Modify this function to change rating logic
  // Current: WPM (5pts) + Accuracy (5pts) = 10pts total
  // Minimum: 4/10
};
```

### Changing Feedback Messages

Edit in `/app/frontend/src/pages/UserDashboard.js`:
```javascript
const getFeedbackMessage = () => {
  if (rating >= 9) return "Your custom message here!";
  // ... modify messages ...
};
```

### Updating Background Image

Replace `/app/frontend/public/background.jpg` with your image.

Recommended specifications:
- Resolution: 1920x1080 or higher
- Format: JPG, PNG
- Size: < 500KB (optimized)
- Style: Calm, professional, muted colors

## API Endpoints

### Authentication
- `POST /api/auth/login` - User/Admin login
- `GET /api/auth/verify` - Token verification

### Word Test
- `GET /api/words` - Get 200 random words for typing test

### Admin (Not changed)
- `GET /api/admin/users` - List users
- `POST /api/admin/users` - Add user
- `PUT /api/admin/users/{id}/reset-password` - Reset password
- `DELETE /api/admin/users/{id}` - Delete user

## Security Notes

- Student names are **NOT stored permanently**
- Student names exist only in session state
- No tracking or leaderboards
- Privacy-focused design
- All authentication through secure login system

## Testing Checklist

- [ ] Student modal appears on login
- [ ] Student name can be entered or left empty
- [ ] Default "User" appears when empty
- [ ] Logo displays correctly
- [ ] Header shows user name and company branding
- [ ] Sidebar shows all test types
- [ ] Duration selector works for Word Test
- [ ] Beginner practices load correct content
- [ ] Typing test starts on first keystroke
- [ ] Timer stops at selected duration
- [ ] Words turn green (correct) or red border (wrong)
- [ ] 2-row viewport scrolls smoothly
- [ ] Scorecard displays after test
- [ ] Rating is between 4-10
- [ ] Feedback message is encouraging
- [ ] Change Student button works
- [ ] Retry Test works
- [ ] Background image displays

## Troubleshooting

### Student Modal Not Appearing
- Check localStorage is cleared
- Verify `showStudentModal` state
- Check console for errors

### Wrong Words in Practice Mode
- Verify `selectedTest` matches `practiceContent` keys
- Check practice content in `/app/frontend/src/data/practiceContent.js`

### Duration Not Changing
- Ensure you're in "Word Typing Test" mode
- Other modes are non-timed by design

### Logo Not Displaying
- Check file exists: `/app/frontend/public/cnc-logo.jpg`
- Verify file permissions
- Check browser console for 404 errors

### Background Not Showing
- Check file exists: `/app/frontend/public/background.jpg`
- Verify CSS background properties
- Check if overlay is too opaque

## Future Enhancements (Not Implemented)

- Leaderboards (intentionally excluded)
- Student history tracking (privacy concern)
- Certificates generation
- Progress reports
- Sound effects
- Keyboard layout visualization
- Hand position guide
- Advanced analytics

---

**Built for CNC Infotech Skill Development Pvt. Ltd.**

**Version:** 2.0 - Complete Typing Practice Software
