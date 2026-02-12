# IMPORTANT: Hindi Font Installation Required

## Problem
When you select Hindi language, you see English characters like "vkSj dh ds" instead of proper Hindi text.

## Solution
You need to install **Krutidev 010** or **Devlys 010** font on your computer.

## Step-by-Step Installation

### Windows Users

1. **Download Font**:
   - Go to: https://www.fontspace.com/krutidev-010-font-f8892
   - Or search "Krutidev 010 font download" on Google
   - Click "Download" button

2. **Extract ZIP File**:
   - Open Downloads folder
   - Right-click on the downloaded ZIP file
   - Click "Extract All"

3. **Install Font**:
   - Open the extracted folder
   - Find `Krutidev010.ttf` file
   - Right-click on it
   - Click "Install" or "Install for all users"

4. **Restart Browser**:
   - Close your browser completely
   - Open it again
   - Login to typing software
   - Select Hindi language
   - Text should now appear in Hindi!

### Alternative Method (Windows)

1. Download font file
2. Open `C:\Windows\Fonts` folder
3. Drag and drop the `.ttf` file into this folder
4. Restart browser

### Mac Users

1. Download font file
2. Double-click the `.ttf` file
3. Click "Install Font" button
4. Restart browser

### Linux Users

1. Download font file
2. Copy to `~/.fonts/` folder:
   ```bash
   cp Krutidev010.ttf ~/.fonts/
   fc-cache -f -v
   ```
3. Restart browser

## Verification

After installing font:

1. Open typing software
2. Login
3. Select "Hindi" from language dropdown
4. You should see proper Hindi characters: और, की, के, में
5. NOT English: vkSj, dh, ds, esa

## Alternative Fonts (if Krutidev doesn't work)

Try these fonts in order:
1. **Krutidev 010** (Recommended)
2. **Devlys 010**
3. **Kruti Dev 010**

All work with the same encoding.

## For System Administrators

If deploying on multiple computers:

### Windows Group Policy
```
1. Place font file in network share
2. Create Group Policy to install font
3. Deploy to all computers
```

### Script Installation (Windows)
```batch
@echo off
copy Krutidev010.ttf C:\Windows\Fonts\
reg add "HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts" /v "Krutidev 010 (TrueType)" /t REG_SZ /d "Krutidev010.ttf" /f
```

### Script Installation (Linux)
```bash
#!/bin/bash
mkdir -p ~/.fonts
cp Krutidev010.ttf ~/.fonts/
fc-cache -f -v
```

## Why This Happens?

**Devlys/Krutidev Encoding**:
- Special font encoding used in India for Hindi typing
- Characters are mapped differently than Unicode
- "vkSj" displays as "और" when font is installed
- Without font, you see raw encoding

**Not a Bug**: This is how Devlys typing works in government offices, typing institutes, and exams.

## Troubleshooting

### Still seeing English characters?

1. **Font not installed properly**:
   - Check `C:\Windows\Fonts` folder
   - Search for "Krutidev"
   - If not found, reinstall

2. **Browser cache**:
   - Press `Ctrl + Shift + Delete`
   - Clear cache
   - Restart browser

3. **Wrong font file**:
   - Ensure file is `Krutidev010.ttf`
   - Not `Krutidev011.ttf` or other versions

4. **Permissions issue**:
   - Install as Administrator
   - Right-click → "Run as administrator"

### Font looks weird/broken?

1. Download from official source
2. Ensure TrueType (.ttf) format
3. Not OpenType (.otf)

## Download Links

**Safe Download Sources**:
- https://www.fontspace.com/krutidev-010-font-f8892
- https://www.fontpalace.com/font-download/Kruti+Dev+010/
- https://www.fonts2u.com/krutidev-010.font

**File Size**: ~50-100 KB (If larger, wrong file)
**File Format**: .ttf (TrueType Font)

## For Institute Admins

**Pre-installation on Training Computers**:

1. Install Krutidev 010 on all computers
2. Create system-wide installation
3. Test before student sessions
4. Keep font file backup on network

**Student Instructions Sheet**:
```
1. Open typing software
2. Login with your ID
3. Select Hindi from dropdown
4. If you see English, inform instructor
5. Computer needs font installation
```

## Important Notes

⚠️ **Font Must Be Installed on Client Computer**:
- Web fonts don't work for Devlys encoding
- Browser must have local font installed
- Cannot be loaded from internet

✅ **One-Time Installation**:
- Install once per computer
- Works forever
- All browsers will use it

🔒 **Safe to Install**:
- Standard font file
- Used by government offices
- No security risk

## Technical Explanation

**Why Web Fonts Don't Work**:
```
Normal Web Font:
Browser downloads font → Displays Unicode text

Devlys Font:
Text is already in Devlys encoding → 
Needs local font to decode →
Cannot work with web font
```

**Character Mapping Example**:
```
Without Font: v k S j
With Font:    और
(Same bytes, different rendering)
```

This is legacy encoding from pre-Unicode era, still used in:
- Government typing tests
- Stenography exams  
- Court typing
- Office documentation

---

**Summary**: Install Krutidev 010 font on your computer, restart browser, Hindi will work perfectly!
