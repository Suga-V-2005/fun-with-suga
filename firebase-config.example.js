/* =========================================
   FIREBASE CONFIG - SETUP INSTRUCTIONS
   ========================================= */

// 📝 SETUP GUIDE:
// 1. Go to https://console.firebase.google.com/
// 2. Create a new project called "fun-with-suga"
// 3. Go to Project Settings (⚙️ icon)
// 4. Scroll down to "Your apps" and click "</>" to add a web app
// 5. Copy the firebaseConfig object from the provided snippet
// 6. Replace the values below with YOUR credentials
// 7. Save the file

// ⚠️ WARNING: 
// - Keep this file PRIVATE
// - Never commit this to GitHub with real credentials
// - For production, use environment variables

// 🔑 YOUR FIREBASE CONFIG (Replace these values):
const firebaseConfig = {
    apiKey: "AIzaSyDxxxxxxxxxxxxxxxxxxxxxxxxx",           // Your API Key
    authDomain: "fun-with-suga-12345.firebaseapp.com",  // Your Auth Domain
    databaseURL: "https://fun-with-suga-12345-default-rtdb.firebaseio.com",  // Your Database URL
    projectId: "fun-with-suga-12345",                    // Your Project ID
    storageBucket: "fun-with-suga-12345.appspot.com",   // Your Storage Bucket
    messagingSenderId: "123456789012",                   // Your Messaging Sender ID
    appId: "1:123456789012:web:abc123def456"            // Your App ID
};

// 📚 WHERE TO FIND EACH VALUE:
/*
apiKey: Firebase Console > Project Settings > Web API Key
authDomain: <PROJECT_ID>.firebaseapp.com
databaseURL: https://<PROJECT_ID>-default-rtdb.firebaseio.com
projectId: Your Firebase Project ID
storageBucket: <PROJECT_ID>.appspot.com
messagingSenderId: Firebase Console > Project Settings > Cloud Messaging (Sender ID)
appId: Firebase Console > Project Settings > App ID
*/

// Initialize Firebase
try {
    firebase.initializeApp(firebaseConfig);
    console.log('✅ Firebase initialized successfully!');
    console.log('📚 Project:', firebaseConfig.projectId);
} catch (error) {
    console.error('❌ Firebase initialization error:', error);
    alert('❌ Firebase configuration error!\n\nPlease check:\n1. firebase-config.js has valid credentials\n2. All values are filled in correctly\n3. Firebase project exists\n4. Realtime Database is created');
}

// Get Realtime Database reference
const database = firebase.database();
console.log('✅ Database reference created');

// =========================================
// DATABASE STRUCTURE
// =========================================
/*
rooms/
  {roomCode}/
    gameState: { isPlaying, currentDrawer, currentWord }
    players/
      {playerId}: { name, id, score, hasGuessed, joinedAt }
    messages/
      {messageId}: { playerName, message, type, timestamp }
    drawing/
      {strokeId}: { fromX, fromY, toX, toY, color, size, tool, timestamp }
    scores/
      {playerId}: points (number)
    timer/
      { remaining, running }
*/

// =========================================
// FIREBASE SECURITY RULES (Test Mode)
// =========================================
/*
{
  "rules": {
    "rooms": {
      "$roomCode": {
        ".read": true,
        ".write": true
      }
    }
  }
}

⚠️ This is for development only!
For production, restrict access appropriately.
*/
