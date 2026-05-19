# 🔥 Firebase Setup Guide - Fun with Suga

Step-by-step guide to set up Firebase for your game!

## 🎯 5-Minute Quick Setup

### Step 1: Go to Firebase Console
1. Visit: https://console.firebase.google.com/
2. Sign in with your Google account (create if needed)

### Step 2: Create a Project
1. Click **"Add project"** or **"Create project"**
2. Enter project name: `fun-with-suga`
3. Enable: **"Google Analytics"** (optional)
4. Click **"Create project"**
5. Wait 30 seconds for creation...
6. Click **"Continue"** when ready

### Step 3: Add Firebase to Web
1. Click the **"</>"** (Web) icon
2. Enter app name: `Fun with Suga`
3. Check **"Also set up Firebase Hosting"** (optional)
4. Click **"Register app"**

### Step 4: Copy Your Config
You'll see the Firebase config object:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyDxxxxxxxxxxxxxxxxx",
  authDomain: "fun-with-suga-xxxx.firebaseapp.com",
  databaseURL: "https://fun-with-suga-xxxx-default-rtdb.firebaseio.com",
  projectId: "fun-with-suga-xxxx",
  storageBucket: "fun-with-suga-xxxx.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abc123def456"
};
```

**Copy the entire `firebaseConfig` object!**

### Step 5: Paste into Your Project
1. Open `firebase-config.js` in your project
2. Find this line:
```javascript
const firebaseConfig = {
```
3. Replace the entire config object with your copied config
4. **Save the file**

### Step 6: Create Realtime Database
1. In Firebase Console, go to **"Realtime Database"** (left menu)
2. Click **"Create Database"**
3. Select location: Choose closest to you
4. Start mode: **"Test mode"** (for development)
5. Click **"Enable"**

### Step 7: Update Security Rules
1. In Realtime Database, click **"Rules"** tab
2. Delete all existing code
3. Paste these rules:

```json
{
  "rules": {
    "rooms": {
      "$roomCode": {
        ".read": true,
        ".write": true,
        "players": {
          "$playerId": {
            ".validate": "newData.hasChildren(['name', 'id', 'score', 'hasGuessed', 'joinedAt'])"
          }
        }
      }
    }
  }
}
```

4. Click **"Publish"**

### Step 8: Test Your Setup
1. Open `index.html` in your browser (or run local server)
2. Check browser console (F12 → Console)
3. You should see: ✅ **Firebase initialized successfully!**

🎉 **Setup Complete!** Your game is ready to use!

---

## 📋 Where to Find Each Config Value

If you need to find your config values again:

1. Go to Firebase Console
2. Click your project name
3. Click ⚙️ **"Project Settings"**
4. Scroll to **"Your apps"**
5. Find Web App section
6. Your config is displayed there

### Finding Database URL:
1. Go to **"Realtime Database"**
2. Database URL is at the top

---

## ⚠️ Common Setup Issues

### "Firebase configuration error" when loading game

**Problem**: Firebase config is missing or incorrect

**Solution**:
1. Open browser console (F12)
2. Check error message
3. Verify all 7 values in `firebase-config.js`
4. Copy config again from Firebase Console
5. Refresh page

### "Cannot create/join rooms"

**Problem**: Realtime Database not created

**Solution**:
1. Go to Firebase Console → Realtime Database
2. If empty, click "Create Database"
3. Select "Test mode"
4. Enable

### "Permission denied" errors

**Problem**: Security rules not published

**Solution**:
1. Go to Realtime Database → Rules
2. Make sure you clicked "Publish"
3. Wait 30 seconds
4. Refresh game

### Database shows "null"

**Problem**: Database is empty (normal!)

**Solution**:
- This is fine! Data appears when you create first room
- Create a room and invite someone

---

## 🔒 Firebase Limits (Free Tier)

- **Storage**: 1 GB total
- **Downloads**: 100 MB/day
- **Uploads**: 1 GB/day
- **Concurrent connections**: Unlimited
- **Cost**: Free!

**Perfect for**: Small to medium games with friends

---

## 🚀 Next Steps

1. ✅ Firebase setup complete
2. Test locally: `python -m http.server 8000`
3. Create first room
4. Invite a friend
5. Start playing!
6. Deploy to GitHub Pages (see DEPLOYMENT.md)

---

## 📚 Firebase Documentation

- [Firebase Console](https://console.firebase.google.com/)
- [Realtime Database Docs](https://firebase.google.com/docs/database)
- [SDK Reference](https://firebase.google.com/docs/reference/js)
- [Help & Support](https://firebase.google.com/support)

---

## 💡 Pro Tips

### Backup Your Config
Keep your Firebase config somewhere safe (printed or in notes)

### Monitor Usage
Regularly check Firebase Console for usage metrics

### Clean Old Data
Firebase doesn't auto-delete old rooms. You can manually delete from console if needed.

### Keep Secrets Secret
- ❌ Never share your full config on GitHub
- ✅ Add to `.gitignore`
- ✅ Use environment variables for sensitive keys

---

## 🆘 Still Having Issues?

1. Check browser console (F12 → Console tab)
2. Look for error messages
3. Copy the error
4. Google the error message
5. Check Firebase status page: https://status.firebase.google.com/

Remember: Error messages are helpful! They tell you what's wrong. 🔍

---

**Firebase is now ready!** 🎉

Next: Deploy to GitHub Pages or test locally

See DEPLOYMENT.md for deployment instructions
