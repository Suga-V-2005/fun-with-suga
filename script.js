/* =========================================
   FUN WITH SUGA - MAIN GAME LOGIC
   ========================================= */

// =========================================
// 1. GLOBAL VARIABLES & STATE MANAGEMENT
// =========================================

// Game state variables
let currentUsername = '';
let currentRoomCode = '';
let currentPlayerId = '';
let isDrawing = false;
let currentTool = 'brush';
let currentColor = '#FF00FF';
let brushSize = 5;

// Canvas and drawing
let canvas = null;
let ctx = null;
let isCanvasInitialized = false;
let lastX = 0;
let lastY = 0;

// Game state
let gameState = {
    isPlaying: false,
    currentDrawer: null,
    currentWord: '',
    players: {},
    scores: {},
    timer: 60,
    timerRunning: false,
    messages: [],
    hasGuessed: false,
    totalRounds: 3
};

// Random words for drawing
const WORD_LIST = [
    'apple', 'cat', 'dog', 'house', 'tree', 'sun', 'star', 'moon', 'cloud',
    'fish', 'bird', 'flower', 'car', 'boat', 'bicycle', 'book', 'pencil',
    'phone', 'camera', 'computer', 'pizza', 'cake', 'ice cream', 'coffee',
    'guitar', 'piano', 'drum', 'clock', 'key', 'door', 'window', 'chair',
    'table', 'bed', 'shoe', 'hat', 'glasses', 'watch', 'ring', 'crown',
    'sword', 'shield', 'castle', 'bridge', 'lighthouse', 'rocket', 'airplane',
    'train', 'helicopter', 'alien', 'robot', 'dinosaur', 'dragon', 'snowman',
    'pumpkin', 'watermelon', 'strawberry', 'lemon', 'elephant', 'penguin',
    'butterfly', 'spider', 'snail', 'whale', 'turtle', 'lion', 'tiger'
];

// =========================================
// 2. INITIALIZATION
// =========================================

// Initialize the app when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎮 Fun with Suga - Initializing...');
    
    // Initialize canvas
    canvas = document.getElementById('drawingCanvas');
    ctx = canvas.getContext('2d');
    
    // Set canvas size
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Setup canvas event listeners for drawing
    setupCanvasListeners();
    
    // Setup brush size slider listener
    document.getElementById('brushSize').addEventListener('input', function(e) {
        brushSize = this.value;
        document.getElementById('sizeDisplay').textContent = brushSize;
    });
    
    // Setup character count for username
    const usernameInput = document.getElementById('usernameInput');
    usernameInput.addEventListener('input', function() {
        document.getElementById('charCount').textContent = this.value.length;
    });

    // Allow Enter key to join the fixed room
    usernameInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            enterRoom();
        }
    });

    loadStoredSession();
    console.log('✅ Game initialized!');
});

// Resize canvas to fit container
function resizeCanvas() {
    const wrapper = document.querySelector('.canvas-wrapper');
    if (wrapper && canvas) {
        canvas.width = wrapper.clientWidth;
        canvas.height = wrapper.clientHeight;
        // Redraw after resize
        if (currentRoomCode) {
            syncCanvasFromDatabase();
        }
    }
}

// =========================================
// 3. PAGE NAVIGATION
// =========================================

// Show landing page
function showLandingPage() {
    hideAllPages();
    document.getElementById('landingPage').classList.add('active');
    
    const storedUsername = localStorage.getItem('sugaUsername') || '';
    document.getElementById('usernameInput').value = storedUsername;
    document.getElementById('charCount').textContent = storedUsername.length;
}

// Enter the fixed room
function enterRoom() {
    const username = document.getElementById('usernameInput').value.trim();
    
    if (!username) {
        showError('Please enter your name!');
        return;
    }
    
    currentUsername = username;
    joinFixedRoom();
}

// Show game page
function showGamePage() {
    hideAllPages();
    document.getElementById('gamePage').classList.add('active');
    
    document.getElementById('displayRoomCode').textContent = ROOM_CODE;
    document.getElementById('chatMessages').innerHTML = '';
    document.getElementById('scoreboardList').innerHTML = '';
    updateGameDisplay();
    
    // Initialize game listeners
    startListeningToRoom();
}

// Go back to landing page
function backToLanding() {
    if (currentRoomCode) {
        leaveRoom();
    }
    
    resetGameState();
    
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    showLandingPage();
}

// Hide all pages
function hideAllPages() {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
}

// =========================================
// 4. ROOM SYSTEM - FIXED PRIVATE ROOM
// =========================================

async function joinFixedRoom(isAuto = false) {
    try {
        showLoading(true);

        currentRoomCode = ROOM_CODE;

        if (!currentUsername) {
            currentUsername = localStorage.getItem('sugaUsername') || '';
        }

        if (!currentUsername) {
            showLoading(false);
            if (!isAuto) {
                showError('Please enter your name!');
            }
            return;
        }

        currentPlayerId = localStorage.getItem('sugaPlayerId') || 'player_' + Date.now();
        localStorage.setItem('sugaUsername', currentUsername);
        localStorage.setItem('sugaPlayerId', currentPlayerId);

        const snapshot = await dbRefs.getRoomRef().once('value');
        const roomExists = snapshot.exists();
        const roomData = snapshot.val() || {};
        const existingPlayer = roomData.players && roomData.players[currentPlayerId] ? roomData.players[currentPlayerId] : null;
        const playerExists = Boolean(existingPlayer);

        if (!roomExists) {
            await dbRefs.getRoomRef().set({
                gameState: {
                    isPlaying: false,
                    currentDrawer: null,
                    currentWord: ''
                },
                maxPlayers: 5,
                createdAt: Date.now(),
                scores: {},
                players: {}
            });
        }

        const playerData = {
            name: currentUsername,
            id: currentPlayerId,
            score: existingPlayer?.score || 0,
            hasGuessed: existingPlayer?.hasGuessed || false,
            joinedAt: Date.now()
        };

        await dbRefs.getPlayerRef(currentPlayerId).set(playerData);

        if (!playerExists) {
            await addSystemMessage(currentUsername + ' joined the room!');
        }

        const scoresSnapshot = await dbRefs.getScoresRef().once('value');
        if (!scoresSnapshot.exists()) {
            await dbRefs.getScoresRef().set({});
        }

        showLoading(false);
        showGamePage();
        console.log('✅ Joined fixed room:', ROOM_CODE);
    } catch (error) {
        showLoading(false);
        console.error('❌ Error joining room:', error);
        if (!isAuto) {
            showError('Failed to join the room. Please try again.');
        }
    }
}

function loadStoredSession() {
    const storedUsername = localStorage.getItem('sugaUsername');
    if (storedUsername) {
        currentUsername = storedUsername;
        currentPlayerId = localStorage.getItem('sugaPlayerId') || '';
        joinFixedRoom(true);
    }
}

// Leave room and cleanup
function leaveRoom() {
    try {
        if (currentRoomCode && currentPlayerId) {
            // Remove player from room
            dbRefs.getPlayerRef(currentPlayerId).remove().catch(err => {
                console.error('Error removing player:', err);
            });
            
            // Remove all listeners
            dbRefs.getRoomRef().off();
            dbRefs.getPlayersRef().off();
            dbRefs.getMessagesRef().off();
        }
    } catch (error) {
        console.error('Error leaving room:', error);
    }
}

// =========================================
// 5. LISTEN TO ROOM UPDATES
// =========================================

// Start listening to room and game updates
function startListeningToRoom() {
    if (!currentRoomCode) return;
    
    // Listen to game state changes
    dbRefs.getGameStateRef().on('value', (snapshot) => {
        const state = snapshot.val();
        if (state) {
            gameState.isPlaying = state.isPlaying || false;
            gameState.currentDrawer = state.currentDrawer || null;
            gameState.currentWord = state.currentWord || '';
            updateGameDisplay();
        }
    });
    
    // Listen to timer
    dbRefs.getTimerRef().on('value', (snapshot) => {
        const timerData = snapshot.val();
        if (timerData) {
            gameState.timer = timerData.remaining || 60;
            gameState.timerRunning = timerData.running || false;
        }
    });
    
    // Listen to messages
    dbRefs.getMessagesRef().on('child_added', (snapshot) => {
        const message = snapshot.val();
        if (message) {
            displayMessage(message);
        }
    });
    
    // Listen to scores
    dbRefs.getScoresRef().on('value', (snapshot) => {
        const scores = snapshot.val();
        if (scores) {
            gameState.scores = scores;
            updateScoreboard();
        }
    });
    
    // Listen to players
    startListeningToPlayers();
    
    // Listen to drawing data
    dbRefs.getDrawingRef().on('child_added', (snapshot) => {
        const stroke = snapshot.val();
        if (stroke) {
            drawStroke(stroke);
        }
    });
}

// Listen to player updates
function startListeningToPlayers() {
    if (!currentRoomCode) return;
    
    dbRefs.getPlayersRef().on('value', (snapshot) => {
        const players = snapshot.val() || {};
        gameState.players = players;
        
        // Update players list in game page
        if (document.getElementById('gamePage').classList.contains('active')) {
            updateGamePlayersList(players);
        }
    });
}

// Update players list in create room modal
function updatePlayersList(players) {
    const listElement = document.getElementById('playersList');
    listElement.innerHTML = '';
    
    for (let playerId in players) {
        const player = players[playerId];
        const playerItem = document.createElement('div');
        playerItem.className = 'player-item';
        playerItem.innerHTML = `
            <div class="player-avatar">${player.name.charAt(0).toUpperCase()}</div>
            <div class="player-name">${player.name}</div>
            <div class="player-status">Waiting...</div>
        `;
        listElement.appendChild(playerItem);
    }
}

// Update players list in game page
function updateGamePlayersList(players) {
    const listElement = document.getElementById('gamePlayersList');
    listElement.innerHTML = '';
    
    for (let playerId in players) {
        const player = players[playerId];
        const isCurrentDrawer = playerId === gameState.currentDrawer;
        const playerItem = document.createElement('div');
        playerItem.className = 'game-player-item';
        
        let badgeHTML = '';
        if (isCurrentDrawer) {
            badgeHTML = '<span class="game-player-badge">🎨 Drawing</span>';
        }
        if (player.hasGuessed && gameState.isPlaying && isCurrentDrawer === false) {
            badgeHTML = '<span class="game-player-badge">✓ Guessed</span>';
        }
        
        playerItem.innerHTML = `
            <div>${player.name}</div>
            ${badgeHTML}
        `;
        listElement.appendChild(playerItem);
    }
}

// =========================================
// 6. CANVAS DRAWING FUNCTIONALITY
// =========================================

// Setup canvas event listeners
function setupCanvasListeners() {
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);
    
    // Touch support for mobile
    canvas.addEventListener('touchstart', handleTouchStart);
    canvas.addEventListener('touchmove', handleTouchMove);
    canvas.addEventListener('touchend', stopDrawing);
}

// Get mouse position relative to canvas
function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: (e.clientX || e.touches[0].clientX) - rect.left,
        y: (e.clientY || e.touches[0].clientY) - rect.top
    };
}

// Start drawing
function startDrawing(e) {
    if (!gameState.isPlaying || gameState.currentDrawer !== currentPlayerId) {
        return;
    }
    
    isDrawing = true;
    const pos = getMousePos(e);
    lastX = pos.x;
    lastY = pos.y;
}

// Handle touch start
function handleTouchStart(e) {
    e.preventDefault();
    if (!gameState.isPlaying || gameState.currentDrawer !== currentPlayerId) {
        return;
    }
    
    isDrawing = true;
    const pos = getMousePos(e);
    lastX = pos.x;
    lastY = pos.y;
}

// Draw on canvas
function draw(e) {
    if (!isDrawing) return;
    
    const pos = getMousePos(e);
    
    // Draw locally
    drawLine(lastX, lastY, pos.x, pos.y);
    
    // Send to Firebase
    sendStrokeToFirebase(lastX, lastY, pos.x, pos.y);
    
    lastX = pos.x;
    lastY = pos.y;
}

// Handle touch move
function handleTouchMove(e) {
    e.preventDefault();
    if (!isDrawing) return;
    
    const pos = getMousePos(e);
    
    // Draw locally
    drawLine(lastX, lastY, pos.x, pos.y);
    
    // Send to Firebase
    sendStrokeToFirebase(lastX, lastY, pos.x, pos.y);
    
    lastX = pos.x;
    lastY = pos.y;
}

// Stop drawing
function stopDrawing() {
    isDrawing = false;
}

// Draw line on canvas
function drawLine(fromX, fromY, toX, toY) {
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    
    if (currentTool === 'eraser') {
        ctx.clearRect(toX - brushSize/2, toY - brushSize/2, brushSize, brushSize);
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0,0,0,1)';
        ctx.fillRect(toX - brushSize/2, toY - brushSize/2, brushSize, brushSize);
        ctx.globalCompositeOperation = 'source-over';
    } else {
        ctx.strokeStyle = currentColor;
        ctx.lineWidth = brushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
    }
    
    ctx.closePath();
}

// Send stroke to Firebase
function sendStrokeToFirebase(fromX, fromY, toX, toY) {
    if (!currentRoomCode) return;
    
    const stroke = {
        fromX: fromX,
        fromY: fromY,
        toX: toX,
        toY: toY,
        color: currentColor,
        size: brushSize,
        tool: currentTool,
        timestamp: Date.now()
    };
    
    // Add stroke to Firebase
    dbRefs.getDrawingRef().push(stroke).catch(err => {
        console.error('Error sending stroke:', err);
    });
}

// Draw stroke from Firebase
function drawStroke(stroke) {
    if (stroke.tool === 'eraser') {
        ctx.clearRect(stroke.toX - stroke.size/2, stroke.toY - stroke.size/2, stroke.size, stroke.size);
    } else {
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.size;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(stroke.fromX, stroke.fromY);
        ctx.lineTo(stroke.toX, stroke.toY);
        ctx.stroke();
        ctx.closePath();
    }
}

// Clear canvas
function clearCanvas() {
    if (gameState.currentDrawer !== currentPlayerId) {
        showError('Only the drawer can clear the canvas!');
        return;
    }
    
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Clear in Firebase
    dbRefs.getDrawingRef().remove().catch(err => {
        console.error('Error clearing canvas:', err);
    });
}

// Sync canvas from database (for new players joining)
function syncCanvasFromDatabase() {
    if (!currentRoomCode) return;
    
    dbRefs.getDrawingRef().once('value', (snapshot) => {
        const strokes = snapshot.val() || {};
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        for (let strokeId in strokes) {
            drawStroke(strokes[strokeId]);
        }
    });
}

// Change drawing color
function changeDrawColor(color) {
    currentColor = color;
    document.getElementById('colorPicker').value = color;
}

// Select tool (brush or eraser)
function selectTool(tool) {
    currentTool = tool;
    
    // Update button states
    document.getElementById('brushBtn').classList.remove('active');
    document.getElementById('eraserBtn').classList.remove('active');
    
    if (tool === 'brush') {
        document.getElementById('brushBtn').classList.add('active');
    } else if (tool === 'eraser') {
        document.getElementById('eraserBtn').classList.add('active');
    }
}

// =========================================
// 7. GAME LOGIC & STATE MANAGEMENT
// =========================================

// Start game
async function startGame() {
    try {
        if (Object.keys(gameState.players).length < 2) {
            showError('Need at least 2 players to start!');
            return;
        }
        
        // Update game state
        await dbRefs.getGameStateRef().set({
            isPlaying: true,
            currentDrawer: null,
            currentWord: ''
        });
        
        // Start first round
        startRound();
        
    } catch (error) {
        console.error('Error starting game:', error);
        showError('Failed to start game');
    }
}

// Start a new round
async function startRound() {
    try {
        showLoading(true);
        
        // Select random drawer
        const playerIds = Object.keys(gameState.players);
        const randomDrawer = playerIds[Math.floor(Math.random() * playerIds.length)];
        
        // Select random word
        const randomWord = WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)];
        
        // Clear canvas
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await dbRefs.getDrawingRef().remove();
        
        // Reset guessed flags
        for (let playerId in gameState.players) {
            await dbRefs.getPlayerRef(playerId).update({
                hasGuessed: false
            });
        }
        
        // Update game state
        await dbRefs.getGameStateRef().set({
            isPlaying: true,
            currentDrawer: randomDrawer,
            currentWord: randomWord
        });
        
        // Add system message
        const drawerName = gameState.players[randomDrawer]?.name || 'Someone';
        await addSystemMessage(drawerName + ' is drawing! You have 60 seconds to guess!');
        
        // Start timer
        startGameTimer(60);
        
        showLoading(false);
        
    } catch (error) {
        showLoading(false);
        console.error('Error starting round:', error);
    }
}

// Start game timer
function startGameTimer(seconds) {
    gameState.timer = seconds;
    gameState.timerRunning = true;
    
    // Update Firebase timer
    updateFirebaseTimer();
    
    const timerInterval = setInterval(() => {
        gameState.timer--;
        document.getElementById('timerCount').textContent = gameState.timer;
        
        if (gameState.timer <= 0) {
            clearInterval(timerInterval);
            gameState.timerRunning = false;
            onRoundEnd();
        }
    }, 1000);
}

// Update timer in Firebase
function updateFirebaseTimer() {
    if (!currentRoomCode) return;
    
    dbRefs.getTimerRef().set({
        remaining: gameState.timer,
        running: gameState.timerRunning
    }).catch(err => {
        console.error('Error updating timer:', err);
    });
}

// End round
async function onRoundEnd() {
    try {
        gameState.timerRunning = false;
        
        // Show round result
        const word = gameState.currentWord;
        const drawerName = gameState.players[gameState.currentDrawer]?.name || 'Someone';
        
        showRoundResult({
            word: word,
            drawer: drawerName,
            word_revealed: true
        });
        
        // Wait 3 seconds then start next round
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Start next round
        startRound();
        
    } catch (error) {
        console.error('Error ending round:', error);
    }
}

// =========================================
// 8. CHAT & MESSAGING
// =========================================

// Send guess/message
async function sendGuess() {
    const input = document.getElementById('guessInput');
    const guess = input.value.trim();
    
    if (!guess) return;
    
    try {
        const message = {
            playerId: currentPlayerId,
            playerName: currentUsername,
            message: guess,
            type: 'guess',
            timestamp: Date.now()
        };
        
        // Add message to Firebase
        await dbRefs.getMessagesRef().push(message);
        
        // Clear input
        input.value = '';
        
        // Check if guess is correct
        if (guess.toLowerCase() === gameState.currentWord.toLowerCase() && gameState.currentDrawer !== currentPlayerId) {
            // Mark player as guessed
            await dbRefs.getPlayerRef(currentPlayerId).update({
                hasGuessed: true
            });
            
            // Add points to guesser
            let score = gameState.scores[currentPlayerId] || 0;
            score += 10;
            await dbRefs.getScoresRef().update({
                [currentPlayerId]: score
            });
            
            // Add points to drawer
            let drawerScore = gameState.scores[gameState.currentDrawer] || 0;
            drawerScore += 5;
            await dbRefs.getScoresRef().update({
                [gameState.currentDrawer]: drawerScore
            });
            
            // Add correct answer message
            await addSystemMessage('✅ ' + currentUsername + ' guessed correctly! The word was "' + gameState.currentWord + '"');
            
            // Play sound
            playSound('correct');
            
            // Show confetti
            createConfetti();
        }
        
    } catch (error) {
        console.error('Error sending guess:', error);
    }
}

// Handle Enter key in chat
function handleChatKeypress(e) {
    if (e.key === 'Enter') {
        sendGuess();
    }
}

// Add system message to chat
async function addSystemMessage(text) {
    const message = {
        playerName: '🎮 SYSTEM',
        message: text,
        type: 'system',
        timestamp: Date.now()
    };
    
    try {
        await dbRefs.getMessagesRef().push(message);
    } catch (error) {
        console.error('Error adding system message:', error);
    }
}

// Display message in chat
function displayMessage(message) {
    const messagesContainer = document.getElementById('chatMessages');
    
    const messageElement = document.createElement('div');
    messageElement.className = 'message';
    
    if (message.type === 'system') {
        messageElement.classList.add('system');
        messageElement.innerHTML = `<span class="message-text">${message.message}</span>`;
    } else if (message.type === 'guess') {
        messageElement.classList.add('guess');
        messageElement.innerHTML = `<span class="message-player">${message.playerName}:</span> <span class="message-text">${message.message}</span>`;
    } else {
        messageElement.innerHTML = `<span class="message-player">${message.playerName}:</span> <span class="message-text">${message.message}</span>`;
    }
    
    messagesContainer.appendChild(messageElement);
    
    // Auto scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// =========================================
// 9. SCOREBOARD & PLAYER STATS
// =========================================

// Update scoreboard display
function updateScoreboard() {
    const scoreboardList = document.getElementById('scoreboardList');
    scoreboardList.innerHTML = '';
    
    // Sort scores
    const sortedScores = Object.entries(gameState.scores)
        .sort(([,a], [,b]) => b - a);
    
    sortedScores.forEach(([playerId, score], index) => {
        const player = gameState.players[playerId];
        if (player) {
            const scoreItem = document.createElement('div');
            scoreItem.className = 'score-item';
            
            if (index === 0) {
                scoreItem.classList.add('leader');
                scoreItem.innerHTML = `
                    <span class="score-name">👑 ${player.name}</span>
                    <span class="score-points">${score} pts</span>
                `;
            } else {
                scoreItem.innerHTML = `
                    <span class="score-name">${index + 1}. ${player.name}</span>
                    <span class="score-points">${score} pts</span>
                `;
            }
            
            scoreboardList.appendChild(scoreItem);
        }
    });
}

// =========================================
// 10. UI UPDATES & DISPLAY
// =========================================

// Update game display based on current state
function updateGameDisplay() {
    // Update drawing player name
    if (gameState.currentDrawer && gameState.players[gameState.currentDrawer]) {
        const drawerName = gameState.players[gameState.currentDrawer].name;
        document.getElementById('drawingPlayer').textContent = drawerName;
    }
    
    // Show/hide drawing tools
    const toolsSection = document.querySelector('.tools-section');
    if (gameState.currentDrawer === currentPlayerId && gameState.isPlaying) {
        toolsSection.classList.add('active');
    } else {
        toolsSection.classList.remove('active');
    }
}

// Show/hide loading screen
function showLoading(show) {
    const loadingScreen = document.getElementById('loadingScreen');
    if (show) {
        loadingScreen.classList.add('active');
    } else {
        loadingScreen.classList.remove('active');
    }
}

// Show error message
function showError(message) {
    const errorMsg = document.getElementById('errorMessage');
    errorMsg.textContent = message;
    errorMsg.classList.add('active');
    
    setTimeout(() => {
        errorMsg.classList.remove('active');
    }, 3000);
}

// Show status message
function showStatusMessage(message, type) {
    const statusElement = document.getElementById('joinStatus');
    if (statusElement) {
        statusElement.textContent = message;
        statusElement.className = 'status-message ' + type;
        
        if (type === 'error') {
            setTimeout(() => {
                statusElement.textContent = '';
                statusElement.className = 'status-message';
            }, 3000);
        }
    } else {
        showError(message);
    }
}

// Copy room code utility for debugging or future use
function copyRoomCode() {
    navigator.clipboard.writeText(ROOM_CODE).then(() => {
        showError('Room code copied! 📋');
    }).catch(err => {
        console.error('Error copying room code:', err);
        showError('Unable to copy room code.');
    });
}

// =========================================
// 11. ROUND RESULT & WINNER DISPLAY
// =========================================

// Show round result modal
function showRoundResult(data) {
    const modal = document.getElementById('roundResultModal');
    const content = document.getElementById('resultContent');
    
    const html = `
        <p style="font-size: 1.3rem; margin: var(--spacing-lg) 0;">
            The word was: <strong style="color: var(--neon-pink);">"${data.word}"</strong>
        </p>
    `;
    
    content.innerHTML = html;
    modal.classList.add('active');
}

// Close round result modal
function closeRoundResult() {
    const modal = document.getElementById('roundResultModal');
    modal.classList.remove('active');
}

// Show game over and winner
function showGameWinner() {
    const modal = document.getElementById('winnerModal');
    const content = document.getElementById('winnerContent');
    
    // Get top 3 players
    const sortedScores = Object.entries(gameState.scores)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3);
    
    let html = '<div style="text-align: center;">';
    
    sortedScores.forEach(([playerId, score], index) => {
        const player = gameState.players[playerId];
        const medals = ['🥇', '🥈', '🥉'];
        
        html += `
            <div style="margin: var(--spacing-md) 0; font-size: 1.2rem;">
                <span>${medals[index] || (index + 1)}</span>
                <span style="color: var(--neon-pink); font-weight: 700;">${player.name}</span>
                <span style="color: var(--neon-blue);">${score} points</span>
            </div>
        `;
    });
    
    html += '</div>';
    content.innerHTML = html;
    modal.classList.add('active');
    
    // Play victory sound
    playSound('victory');
    
    // Create confetti
    createConfetti();
}

// =========================================
// 12. ANIMATIONS & EFFECTS
// =========================================

// Create confetti animation
function createConfetti() {
    const container = document.getElementById('confetti');
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.animationDelay = Math.random() * 0.5 + 's';
        confetti.style.animationDuration = (2 + Math.random() * 1) + 's';
        
        container.appendChild(confetti);
        
        // Remove confetti after animation
        setTimeout(() => {
            confetti.remove();
        }, 3500);
    }
}

// =========================================
// 13. SOUND EFFECTS (Using Web Audio API)
// =========================================

// Play sound effect
function playSound(soundType) {
    try {
        // Create audio context
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        switch(soundType) {
            case 'click':
                playBeep(audioContext, 200, 0.1);
                break;
            case 'correct':
                playCorrectSound(audioContext);
                break;
            case 'victory':
                playVictorySound(audioContext);
                break;
            case 'countdown':
                playBeep(audioContext, 800, 0.05);
                break;
        }
    } catch (error) {
        console.log('Sound not available:', error);
    }
}

// Play simple beep
function playBeep(audioContext, frequency, duration) {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    
    gain.gain.setValueAtTime(0.3, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

// Play correct guess sound
function playCorrectSound(audioContext) {
    const frequencies = [523.25, 659.25, 783.99]; // C, E, G
    
    frequencies.forEach((freq, i) => {
        setTimeout(() => {
            playBeep(audioContext, freq, 0.15);
        }, i * 150);
    });
}

// Play victory sound
function playVictorySound(audioContext) {
    const frequencies = [523.25, 659.25, 783.99, 1046.50]; // C, E, G, C (high)
    
    frequencies.forEach((freq, i) => {
        setTimeout(() => {
            playBeep(audioContext, freq, 0.3);
        }, i * 200);
    });
}

// =========================================
// 14. UTILITY FUNCTIONS
// =========================================

// Reset game state
function resetGameState() {
    gameState = {
        isPlaying: false,
        currentDrawer: null,
        currentWord: '',
        players: {},
        scores: {},
        timer: 60,
        timerRunning: false,
        messages: [],
        hasGuessed: false,
        totalRounds: 3
    };
    
    currentRoomCode = '';
    currentPlayerId = '';
    currentUsername = '';
    isDrawing = false;
}

// =========================================
// 15. DEBUG MODE (Optional)
// =========================================

// Uncomment to enable debug mode
// window.DEBUG = {
//     gameState: gameState,
//     currentUsername: currentUsername,
//     currentRoomCode: currentRoomCode,
//     currentPlayerId: currentPlayerId,
//     playSound: playSound,
//     addSystemMessage: addSystemMessage
// };

console.log('✅ Fun with Suga - Game script loaded!');
