window.addEventListener('DOMContentLoaded', () => {
    const splashScreen = document.getElementById('splash-screen');
    const homeScreen = document.getElementById('home-screen');
    const rankingScreen = document.getElementById('ranking-screen');
    const gameScreen = document.getElementById('game-screen');
    const loadingProgress = document.getElementById('loading-progress');
    const btnEnter = document.getElementById('btn-enter');

    const navItems = document.querySelectorAll('.nav-item');
    const podiumArea = document.getElementById('podium-area');
    const rankingCardsList = document.getElementById('ranking-cards-list');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const btnRankBack = document.getElementById('btn-rank-back');
    const btnClearRanking = document.getElementById('btn-clear-ranking');

    const themeCards = document.querySelectorAll('.theme-card');
    const prevThemeBtn = document.getElementById('prev-theme');
    const nextThemeBtn = document.getElementById('next-theme');
    const btnPlay = document.getElementById('btn-play');
    const btnBack = document.getElementById('btn-back');
    const btnRestart = document.getElementById('btn-restart');
    const currentThemeLabel = document.getElementById('current-theme-label');
    const timerDisplay = document.getElementById('timer-display');
    const movesDisplay = document.getElementById('moves-display');
    const pairsDisplay = document.getElementById('pairs-display');
    const cardsGrid = document.getElementById('cards-grid');

    const winModal = document.getElementById('win-modal');
    const winTheme = document.getElementById('win-theme');
    const winTime = document.getElementById('win-time');
    const winMoves = document.getElementById('win-moves');
    const btnPlayAgain = document.getElementById('btn-play-again');
    const btnSeeRanking = document.getElementById('btn-see-ranking');

    let selectedTheme = 'POP';
    let currentTab = 'semanal';
    let flippedCards = [];
    let matchedPairs = 0;
    let moves = 0;
    let timerInterval = null;
    let secondsElapsed = 0;
    let lockBoard = false;

    const themeKeys = ['ROCK', 'POP', 'ELETRÔNICA', 'CLÁSSICO'];

    const defaultPlayers = [
        { id: 'user', name: 'Melissa Victoria', pontos: 600, flag: '🇧🇷', avatar: 'IMG/menina 2.jpg', isUser: true },
        { id: 'p2', name: 'JOÃO SANTOS', pontos: 480, flag: '🇪🇸', avatar: 'IMG/menino.jpg' },
        { id: 'p3', name: 'MARIANA SILVA', pontos: 390, flag: '🇺🇸', avatar: 'IMG/menina 1.jpg' },
        { id: 'p4', name: 'JOÃO FERNANDEZ', pontos: 310, flag: '🇪🇸', avatar: 'IMG/menino 1.jpg' },
        { id: 'p5', name: 'MARIA CAREY', pontos: 220, flag: '🇺🇸', avatar: 'IMG/disco.png' }
    ];

    const themesData = {
        'POP': [
            { icon: '🪩', label: 'Disco' },
            { icon: '🎤', label: 'Vocal' },
            { icon: '🎧', label: 'Headphone' },
            { icon: '⭐', label: 'Pop Star' },
            { icon: '💿', label: 'Álbum' },
            { icon: '🕶️', label: 'Estilo' }
        ],
        'ROCK': [
            { icon: '🎸', label: 'Guitarra' },
            { icon: '🥁', label: 'Bateria' },
            { icon: '🤘', label: 'Rock Star' },
            { icon: '🔥', label: 'Fogo' },
            { icon: '💀', label: 'Caveira' },
            { icon: '⚡', label: 'Raio' }
        ],
        'ELETRÔNICA': [
            { icon: '🎛️', label: 'Mixer' },
            { icon: '🎚️', label: 'Beats' },
            { icon: '⚡', label: 'Bass' },
            { icon: '🔊', label: 'Sound' },
            { icon: '🎹', label: 'Synth' },
            { icon: '🌃', label: 'Festival' }
        ],
        'CLÁSSICO': [
            { icon: '🎹', label: 'Piano' },
            { icon: '🎻', label: 'Violino' },
            { icon: '🎼', label: 'Partitura' },
            { icon: '🎺', label: 'Trompete' },
            { icon: '🎷', label: 'Saxofone' },
            { icon: '🏛️', label: 'Teatro' }
        ]
    };

    function switchScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const target = document.getElementById(screenId);
        if (target) target.classList.add('active');

        navItems.forEach(item => {
            if (item.dataset.target === screenId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        if (screenId === 'ranking-screen') {
            renderRanking();
        }
    }

    let progress = 0;
    const loadingInterval = setInterval(() => {
        progress += 5;
        if (loadingProgress) loadingProgress.style.width = progress + '%';
        if (progress >= 100) {
            clearInterval(loadingInterval);
            if (btnEnter) btnEnter.classList.remove('hidden');
        }
    }, 50);

    if (btnEnter) {
        btnEnter.addEventListener('click', () => switchScreen('home-screen'));
    }

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            switchScreen(item.dataset.target);
        });
    });

    if (btnRankBack) {
        btnRankBack.addEventListener('click', () => switchScreen('home-screen'));
    }

    if (btnClearRanking) {
        btnClearRanking.addEventListener('click', () => {
            localStorage.removeItem('userBestScore');
            renderRanking();
        });
    }

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentTab = btn.dataset.tab;
            renderRanking();
        });
    });

    function updateThemeSelection(newTheme) {
        selectedTheme = newTheme;
        let activeIndex = themeKeys.indexOf(selectedTheme);

        themeCards.forEach((card, idx) => {
            card.classList.remove('selected', 'side-left', 'side-right');
            
            if (card.dataset.theme === selectedTheme) {
                card.classList.add('selected');
            } else if (idx === activeIndex - 1) {
                card.classList.add('side-left');
            } else if (idx === activeIndex + 1) {
                card.classList.add('side-right');
            }
        });

        const container = document.getElementById('themes-list');
        if (container) {
            let centerIndex = 1.5;
            let offset = (activeIndex - centerIndex) * 152;
            container.style.transform = `translateX(${-offset}px)`;
        }
    }

    if (prevThemeBtn) {
        prevThemeBtn.addEventListener('click', () => {
            let currentIndex = themeKeys.indexOf(selectedTheme);
            let newIndex = (currentIndex - 1 + themeKeys.length) % themeKeys.length;
            updateThemeSelection(themeKeys[newIndex]);
        });
    }

    if (nextThemeBtn) {
        nextThemeBtn.addEventListener('click', () => {
            let currentIndex = themeKeys.indexOf(selectedTheme);
            let newIndex = (currentIndex + 1) % themeKeys.length;
            updateThemeSelection(themeKeys[newIndex]);
        });
    }

    themeCards.forEach(card => {
        card.addEventListener('click', () => {
            updateThemeSelection(card.dataset.theme);
        });
    });

    updateThemeSelection('POP');

    if (btnPlay) {
        btnPlay.addEventListener('click', () => {
            switchScreen('game-screen');
            iniciarJogo();
        });
    }

    if (btnBack) {
        btnBack.addEventListener('click', () => {
            pararTempo();
            switchScreen('home-screen');
        });
    }

    if (btnRestart) btnRestart.addEventListener('click', iniciarJogo);
    if (btnPlayAgain) {
        btnPlayAgain.addEventListener('click', () => {
            winModal.classList.add('hidden');
            iniciarJogo();
        });
    }
    if (btnSeeRanking) {
        btnSeeRanking.addEventListener('click', () => {
            winModal.classList.add('hidden');
            switchScreen('ranking-screen');
        });
    }

    function iniciarJogo() {
        pararTempo();
        flippedCards = [];
        matchedPairs = 0;
        moves = 0;
        secondsElapsed = 0;
        lockBoard = false;

        currentThemeLabel.textContent = selectedTheme;
        movesDisplay.textContent = '0';
        pairsDisplay.textContent = `0/${themesData[selectedTheme].length}`;
        timerDisplay.textContent = '00:00';

        cardsGrid.innerHTML = '';
        const itensTema = themesData[selectedTheme];
        const baralho = [...itensTema, ...itensTema].sort(() => Math.random() - 0.5);

        baralho.forEach(item => {
            const card = document.createElement('div');
            card.classList.add('memory-card');
            card.dataset.label = item.label;

            card.innerHTML = `
                <div class="card-face card-back">
                    <svg class="card-star" viewBox="0 0 100 100">
                        <path d="M50 5 C55 35, 65 45, 95 50 C65 55, 55 65, 50 95 C45 65, 35 55, 5 50 C35 45, 45 35, 50 5 Z"/>
                    </svg>
                </div>
                <div class="card-face card-front">
                    <span class="card-front-emoji">${item.icon}</span>
                    <span class="card-front-label">${item.label}</span>
                </div>
            `;

            card.addEventListener('click', () => virarCarta(card));
            cardsGrid.appendChild(card);
        });

        iniciarTempo();
    }

    function virarCarta(card) {
        if (lockBoard) return;
        if (card.classList.contains('flipped') || card.classList.contains('matched')) return;

        card.classList.add('flipped');
        flippedCards.push(card);

        if (flippedCards.length === 2) {
            moves++;
            movesDisplay.textContent = moves;
            verificarPar();
        }
    }

    function verificarPar() {
        const [c1, c2] = flippedCards;
        const match = c1.dataset.label === c2.dataset.label;

        if (match) {
            c1.classList.add('matched');
            c2.classList.add('matched');
            matchedPairs++;
            pairsDisplay.textContent = `${matchedPairs}/${themesData[selectedTheme].length}`;
            flippedCards = [];

            if (matchedPairs === themesData[selectedTheme].length) {
                finalizarJogo();
            }
        } else {
            lockBoard = true;
            setTimeout(() => {
                c1.classList.remove('flipped');
                c2.classList.remove('flipped');
                flippedCards = [];
                lockBoard = false;
            }, 800);
        }
    }

    function iniciarTempo() {
        timerInterval = setInterval(() => {
            secondsElapsed++;
            const mins = String(Math.floor(secondsElapsed / 60)).padStart(2, '0');
            const secs = String(secondsElapsed % 60).padStart(2, '0');
            timerDisplay.textContent = `${mins}:${secs}`;
        }, 1000);
    }

    function pararTempo() {
        clearInterval(timerInterval);
    }

    function finalizarJogo() {
        pararTempo();
        atualizarPontuacaoUsuario(secondsElapsed, moves);

        setTimeout(() => {
            winTheme.textContent = selectedTheme;
            winTime.textContent = timerDisplay.textContent;
            winMoves.textContent = moves;
            winModal.classList.remove('hidden');
        }, 400);
    }

    function atualizarPontuacaoUsuario(seconds, totalMoves) {
        const novosPontos = Math.max(250, 1000 - (seconds * 4) - (totalMoves * 8));
        const bestSaved = Number(localStorage.getItem('userBestScore')) || 600;
        if (novosPontos > bestSaved) {
            localStorage.setItem('userBestScore', Math.round(novosPontos));
        }
    }

    function renderRanking() {
        const userScore = Number(localStorage.getItem('userBestScore')) || 600;
        const multiplier = currentTab === 'geral' ? 3 : 1;

        const players = defaultPlayers.map(p => {
            const basePts = p.isUser ? userScore : p.pontos;
            return {
                ...p,
                pontos: basePts * multiplier
            };
        });

        players.sort((a, b) => b.pontos - a.pontos);

        podiumArea.innerHTML = '';
        rankingCardsList.innerHTML = '';

        const order = [
            { item: players[1], pos: 2, className: 'second' },
            { item: players[0], pos: 1, className: 'first' },
            { item: players[2], pos: 3, className: 'third' }
        ];

        order.forEach(obj => {
            const col = document.createElement('div');
            col.className = `podium-column ${obj.className}`;

            col.innerHTML = `
                <div class="podium-avatar-wrapper">
                    <img src="${obj.item.avatar}" alt="${obj.item.name}" class="podium-avatar">
                    <span class="podium-username">${obj.item.name}</span>
                </div>
                <span class="podium-number">${obj.pos}</span>
            `;

            podiumArea.appendChild(col);
        });

        players.forEach((player, index) => {
            const card = document.createElement('div');
            card.className = 'rank-card-white';

            card.innerHTML = `
                <div class="rank-card-left">
                    <div class="avatar-flag-box">
                        <img src="${player.avatar}" alt="${player.name}" class="rank-card-avatar">
                        <span class="country-badge">${player.flag}</span>
                    </div>
                    <div class="rank-card-info">
                        <h4>${player.name.toUpperCase()}</h4>
                        <span>${player.pontos} Pontos</span>
                    </div>
                </div>
                <div class="rank-card-right">
                    <strong>#${index + 1}</strong>
                </div>
            `;

            rankingCardsList.appendChild(card);
        });
    }
});