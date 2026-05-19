/* =========================================
   FIREBASE CONFIGURATION - CONFIGURED ✅
   Ready to use with Fun with Suga!
   ========================================= */

// Firebase Project: "fun-with-suga"
// Status: ✅ Active and Ready

const firebaseConfig = {
    // ✅ FIREBASE CREDENTIALS - FUN WITH SUGA
    // If your Realtime Database is not created yet, create it in Firebase Console.
    apiKey: "AIzaSyCWqwIdb28Fuffp4gXfxz8YJ5K6qVcUNc0",
    authDomain: "fun-with-suga.firebaseapp.com",
    databaseURL: "https://fun-with-suga-default-rtdb.firebaseio.com",
    projectId: "fun-with-suga",
    storageBucket: "fun-with-suga.firebasestorage.app",
    messagingSenderId: "1037522268175",
    appId: "1:1037522268175:web:809b054a463c2b6c13f37a",
    measurementId: "G-M3F4HGZX2D"
};

// Initialize Firebase
try {
    firebase.initializeApp(firebaseConfig);
    console.log('✅ Firebase initialized successfully!');
} catch (error) {
    console.error('❌ Firebase initialization error:', error);
    alert('Firebase configuration error! Please check the setup guide in README.md');
}

// Get reference to Realtime Database
const database = firebase.database();

// Fixed private room code for all multiplayer sessions
const ROOM_CODE = 'LOVE';
const ROOM_PATH = 'rooms/' + ROOM_CODE;

// Quick database connection check
database.ref('/').once('value').catch((error) => {
    console.error('❌ Firebase Realtime Database connection failed:', error);
    alert('Firebase Realtime Database is not configured or the URL is invalid.\nPlease update `databaseURL` in firebase-config.js and enable Realtime Database.');
});

// =========================================
// FIREBASE DATABASE REFERENCES
// =========================================

// This function helps manage references to different parts of the database
const dbRefs = {
    // Get reference to all rooms
    getRoomsRef: () => database.ref('rooms'),
    
    // Get reference to the fixed private room
    getRoomRef: () => database.ref(ROOM_PATH),
    
    // Get reference to players in the fixed room
    getPlayersRef: () => database.ref(ROOM_PATH + '/players'),
    
    // Get reference to a specific player in the fixed room
    getPlayerRef: (playerId) => database.ref(ROOM_PATH + '/players/' + playerId),
    
    // Get reference to chat messages in the fixed room
    getMessagesRef: () => database.ref(ROOM_PATH + '/messages'),
    
    // Get reference to drawing data in the fixed room
    getDrawingRef: () => database.ref(ROOM_PATH + '/drawing'),
    
    // Get reference to the current word being drawn in the fixed room
    getCurrentWordRef: () => database.ref(ROOM_PATH + '/currentWord'),
    
    // Get reference to scores in the fixed room
    getScoresRef: () => database.ref(ROOM_PATH + '/scores'),
    
    // Get reference to game timer in the fixed room
    getTimerRef: () => database.ref(ROOM_PATH + '/timer'),
    
    // Get reference to game state in the fixed room
    getGameStateRef: () => database.ref(ROOM_PATH + '/gameState')
};

// =========================================
// DATABASE STRUCTURE EXAMPLE
// =========================================
/*
rooms/
  {roomCode}/
    gameState: "waiting|playing|finished"
    currentDrawer: "{playerId}"
    currentWord: "{word}"
    maxPlayers: 5
    createdAt: timestamp
    scores/
      {playerId}: points
    timer:
      remaining: 60
      running: true
    players/
      {playerId}:
        name: "Username"
        socketId: "{socketId}"
        score: 0
        hasGuessed: false
        joinedAt: timestamp
    messages/
      {messageId}:
        playerId: "{playerId}"
        playerName: "Username"
        message: "text"
        type: "guess|system|chat"
        timestamp: timestamp
    drawing/
      strokes/
        {strokeId}:
          points: [{x, y}, ...]
          color: "#FF00FF"
          size: 5
          tool: "brush|eraser"
*/

// ✅ Firebase is now ready to use!
