# 🎨 Fun with Suga - Multiplayer Drawing & Guessing Game

A real-time multiplayer drawing and guessing game built with vanilla HTML, CSS, JavaScript, and Firebase. Perfect for playing with friends online!

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Platform](https://img.shields.io/badge/platform-Web-green.svg)
![Players](https://img.shields.io/badge/players-2--5-orange.svg)

## 🎮 Features

✨ **Core Gameplay**
- Real-time drawing canvas with brush and eraser tools
- Live multiplayer drawing synchronization
- Chat system with guess detection
- Automatic word randomization
- 60-second timer per round
- Real-time scoreboard with rankings

🎨 **Visual Design**
- Modern playful UI with neon gradients
- Dark mode theme
- Smooth animations and transitions
- Responsive mobile design
- Cute gaming vibe
- Floating animated background shapes

🚀 **Multiplayer Features**
- 2-5 players per room
- Unique room codes for easy joining
- Real-time player list
- Automatic turn rotation
- Live score updates
- Player status indicators

💾 **Technology**
- Vanilla JavaScript (no frameworks)
- HTML5 Canvas for drawing
- Firebase Realtime Database
- GitHub Pages compatible
- No backend server required
- Works offline-first

## 📋 Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Firebase account (free tier works great!)
- Internet connection for multiplayer

## 🚀 Quick Start

### 1. Clone or Download This Project

```bash
git clone <repository-url>
cd fun-with-suga
```

### 2. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"**
3. Enter project name: "fun-with-suga"
4. Disable Google Analytics (optional)
5. Click **"Create project"**

### 3. Get Firebase Credentials

1. In your Firebase project, go to **Settings** (⚙️ icon)
2. Click **"Project settings"**
3. Scroll to **"Your apps"** section
4. Click **"</>"** (Create web app)
5. Enter app name: "Fun with Suga"
6. Copy the entire config object

### 4. Setup Realtime Database

1. In Firebase Console, go to **"Realtime Database"**
2. Click **"Create Database"**
3. Choose location closest to you
4. Start in **"Test mode"** (for development)
5. Click **"Enable"**

### 5. Configure the Project

1. Open `firebase-config.js` in the project
2. Find the `firebaseConfig` object
3. Replace with YOUR Firebase credentials:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    databaseURL: "https://YOUR_PROJECT-default-rtdb.firebaseio.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### 6. Update Firebase Security Rules

1. In Firebase Console, go to **"Realtime Database"** → **"Rules"**
2. Replace with these rules:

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
        },
        "messages": {
          "$messageId": {
            ".validate": "newData.hasChildren(['message', 'timestamp'])"
          }
        }
      }
    }
  }
}
```

3. Click **"Publish"**

### 7. Run Locally (Optional)

Use a simple HTTP server:

```bash
# Python 3
python -m http.server 8000

# Node.js with http-server
npx http-server

# Or use VS Code Live Server extension
```

Then visit: `http://localhost:8000`

## 🌐 Deploy to GitHub Pages

### Option 1: Using GitHub Pages (Recommended)

1. Create a GitHub repository named `fun-with-suga`
2. Push your code:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/fun-with-suga.git
git push -u origin main
```

3. Go to repository **Settings** → **Pages**
4. Select **"Deploy from a branch"**
5. Branch: `main` → Folder: `/ (root)`
6. Click **"Save"**

Your site will be live at: `https://YOUR_USERNAME.github.io/fun-with-suga`

### Option 2: Deploy to Any Static Host

- **Vercel**: Connect GitHub repo, automatic deployment
- **Netlify**: Drag-and-drop or connect GitHub
- **Firebase Hosting**: 
  ```bash
  npm install -g firebase-tools
  firebase login
  firebase init hosting
  firebase deploy
  ```

## 🎮 How to Play

1. **Enter Your Name**: On the landing page, enter a creative username
2. **Create or Join Room**:
   - **Create Room**: Get a unique code to share with friends
   - **Join Room**: Enter a code shared by your friend
3. **Wait for Players**: Maximum 5 players per room
4. **Start Game**: Room creator clicks "Start Game" (needs 2+ players)
5. **Take Turns**:
   - One player draws (sees the word to draw)
   - Others guess in the chat
   - Type your guess and press Enter
6. **Score Points**:
   - Correct guesser: +10 points
   - Correct drawer: +5 points
7. **View Scoreboard**: See live rankings on the right panel

## 🎨 Customization

### Change Colors

Edit `style.css`:

```css
:root {
    --neon-blue: #00d4ff;      /* Change blue */
    --neon-pink: #ff006e;      /* Change pink */
    --neon-purple: #a800ff;    /* Change purple */
    --neon-green: #39ff14;     /* Change green */
}
```

### Add More Words

Edit `script.js` - `WORD_LIST` array:

```javascript
const WORD_LIST = [
    'apple', 'cat', 'dog', 'house',
    'YOUR_WORD_1', 'YOUR_WORD_2'
    // Add more words here
];
```

### Adjust Game Settings

In `script.js`:

```javascript
gameState = {
    totalRounds: 3,  // Change number of rounds
    timer: 60        // Change seconds per round
};
```

## 🐛 Troubleshooting

### "Firebase configuration error"
- ✅ Check that `firebaseConfig.js` has valid credentials
- ✅ Verify Firebase project exists
- ✅ Ensure Realtime Database is created

### "Room not found"
- ✅ Make sure room code is typed correctly (case-insensitive)
- ✅ Check that creator hasn't closed the room
- ✅ Room may have expired after 24 hours

### "Unable to join - username taken"
- ✅ Choose a different username
- ✅ Username already exists in that room

### "Drawing not syncing"
- ✅ Check internet connection
- ✅ Verify Firebase rules are published
- ✅ Try refreshing the page

### "No sound effects"
- ✅ Browser may block audio - check console
- ✅ Enable audio in browser settings
- ✅ Mobile devices may require user interaction first

### Drawing canvas is blank
- ✅ Check browser's developer console for errors
- ✅ Verify canvas size (check window size)
- ✅ Try resizing browser window

## 📁 File Structure

```
fun-with-suga/
├── index.html              # Main HTML page
├── style.css              # All styling (neon theme)
├── script.js              # Game logic & mechanics
├── firebase-config.js     # Firebase setup
├── README.md              # This file
└── assets/
    ├── sounds/           # Sound effects (optional)
    └── images/           # Custom images (optional)
```

## 🔐 Security Notes

### Development (Test Mode)
- Current setup allows anyone to read/write
- Perfect for testing and learning
- **DO NOT** use in production!

### Production (When Ready)
Update Firebase Rules:

```json
{
  "rules": {
    "rooms": {
      "$roomCode": {
        ".read": "root.child('rooms').child($roomCode).exists()",
        ".write": "root.child('rooms').child($roomCode).exists()"
      }
    }
  }
}
```

## 🛠️ Maintenance

### Clean Old Rooms
Firebase keeps inactive rooms indefinitely. Manually delete old rooms in Firebase Console or set up a cleanup function.

### Monitor Usage
- Check Firebase Console for real-time activity
- Monitor storage usage (free tier: 1GB)
- Track concurrent connections

## 💡 Future Enhancement Ideas

- [ ] Different game modes (speed drawing, team games)
- [ ] Difficulty levels (easy/medium/hard words)
- [ ] Sound volume control
- [ ] User profiles and statistics
- [ ] Leaderboard system
- [ ] Power-ups and special abilities
- [ ] Drawing themes
- [ ] Hint system
- [ ] Replay recordings
- [ ] Mobile app version

## 🤝 Contributing

Found a bug or want to improve? 

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📝 License

This project is open source and available under the MIT License - see LICENSE file for details.

## 🎓 Educational Use

This project is great for learning:
- ✅ Vanilla JavaScript fundamentals
- ✅ HTML5 Canvas drawing
- ✅ Real-time database integration
- ✅ Multiplayer game mechanics
- ✅ Responsive web design
- ✅ Modern CSS animations

## 🙏 Credits

- **Inspiration**: Games like Skribbl.io, Pictionary
- **Design**: Modern neon gaming aesthetic
- **Technology**: Firebase, Vanilla JS, HTML5
- **Icons & Emoji**: Unicode emoji

## 📧 Support

Having issues? Check:
1. This README troubleshooting section
2. Firebase Console logs
3. Browser console errors (F12)
4. Firebase security rules are published
5. Firebase credentials are correct

## 🎉 Enjoy!

Have fun playing with friends! Share your room code and start drawing!

---

**Made with ❤️ for multiplayer gaming fun**

*Last updated: May 2026*
