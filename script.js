class GameManager {
    constructor() {
        this.currentGame = null;
        this.gameMode = null;
        this.wordCount = 10;
        this.currentLanguage = 'en';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.showModeSelection();
    }

    setupEventListeners() {
        // Mode selection
        document.getElementById('wordle-mode').addEventListener('click', () => {
            this.gameMode = 'wordle';
            this.showWordleSetup();
        });

        document.getElementById('hangman-mode').addEventListener('click', () => {
            this.gameMode = 'hangman';
            this.showHangmanSetup();
        });

        // Back to modes buttons
        const backToModesElements = ['back-to-modes', 'back-to-modes-wordle', 'back-to-modes-from-game'];
        backToModesElements.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('click', () => {
                    this.showModeSelection();
                });
            }
        });

        // Generate inputs button
        const generateInputsBtn = document.getElementById('generate-inputs');
        if (generateInputsBtn) {
            generateInputsBtn.addEventListener('click', () => {
                this.generateWordInputs();
            });
        }

        // Language toggle button
        const languageToggleBtn = document.getElementById('language-toggle');
        if (languageToggleBtn) {
            languageToggleBtn.addEventListener('click', () => {
                this.toggleLanguage();
            });
        }

        // Game buttons (these will be attached dynamically when sections are shown)
        this.attachDynamicEventListeners();
    }

    attachDynamicEventListeners() {
        // Wordle game buttons
        const startGameBtn = document.getElementById('start-game');
        if (startGameBtn) {
            startGameBtn.addEventListener('click', () => {
                this.startWordleGame();
            });
        }

        const resetGameBtn = document.getElementById('reset-game');
        if (resetGameBtn) {
            resetGameBtn.addEventListener('click', () => {
                if (this.currentGame) this.currentGame.resetGame();
            });
        }

        const newWordsBtn = document.getElementById('new-words');
        if (newWordsBtn) {
            newWordsBtn.addEventListener('click', () => {
                this.showWordleSetup();
            });
        }

        // Hangman game buttons
        const startHangmanBtn = document.getElementById('start-hangman');
        if (startHangmanBtn) {
            startHangmanBtn.addEventListener('click', () => {
                this.startHangmanGame();
            });
        }

        const newHangmanWordBtn = document.getElementById('new-hangman-word');
        if (newHangmanWordBtn) {
            newHangmanWordBtn.addEventListener('click', () => {
                this.showHangmanSetup();
            });
        }

        const showWordBtn = document.getElementById('show-word');
        if (showWordBtn) {
            showWordBtn.addEventListener('click', () => {
                if (this.currentGame) this.currentGame.showWord();
            });
        }
    }

    toggleLanguage() {
        this.currentLanguage = this.currentLanguage === 'en' ? 'af' : 'en';
        this.updateLanguageDisplay();
    }

    updateStaticLabels() {
        // Update the static word input labels that don't have data attributes
        const staticLabels = document.querySelectorAll('label[for^="word"]:not([data-en]), label[for^="desc"]:not([data-en])');
        
        staticLabels.forEach(label => {
            const forAttr = label.getAttribute('for');
            if (forAttr.startsWith('word')) {
                const wordNum = forAttr.replace('word', '');
                const text = this.currentLanguage === 'en' ? `Word ${wordNum}:` : `Woord ${wordNum}:`;
                label.textContent = text;
            } else if (forAttr.startsWith('desc')) {
                const descNum = forAttr.replace('desc', '');
                const text = this.currentLanguage === 'en' ? `Description ${descNum}:` : `Beskrywing ${descNum}:`;
                label.textContent = text;
            }
        });
    }

    updateLanguageDisplay() {
        const elements = document.querySelectorAll('[data-en][data-af]');
        const toggleBtn = document.getElementById('language-toggle');
        
        elements.forEach(element => {
            const text = this.currentLanguage === 'en' 
                ? element.getAttribute('data-en')
                : element.getAttribute('data-af');
            element.textContent = text;
        });

        // Update toggle button
        if (this.currentLanguage === 'en') {
            toggleBtn.textContent = '🇿🇦 Afrikaans';
        } else {
            toggleBtn.textContent = '🇬🇧 English';
        }

        // Update input placeholders
        this.updatePlaceholders();
        
        // Update dynamically generated content
        this.updateDynamicLabels();
        
        // Update static labels
        this.updateStaticLabels();
        
        // Update game status messages
        this.updateGameStatusMessages();
    }

    updateDynamicLabels() {
        // Update dynamically generated word input labels
        const wordLabels = document.querySelectorAll('label[for^="word"]');
        const descLabels = document.querySelectorAll('label[for^="desc"]');
        
        wordLabels.forEach((label, index) => {
            if (label.getAttribute('for').startsWith('word')) {
                const wordNum = label.getAttribute('for').replace('word', '');
                const text = this.currentLanguage === 'en' ? `Word ${wordNum}:` : `Woord ${wordNum}:`;
                label.textContent = text;
            }
        });
        
        descLabels.forEach((label, index) => {
            if (label.getAttribute('for').startsWith('desc')) {
                const descNum = label.getAttribute('for').replace('desc', '');
                const text = this.currentLanguage === 'en' ? `Description ${descNum}:` : `Beskrywing ${descNum}:`;
                label.textContent = text;
            }
        });
    }

    updateGameStatusMessages() {
        // Update hangman game status if visible
        const hangmanWordDisplay = document.getElementById('hangman-word-display');
        if (hangmanWordDisplay && hangmanWordDisplay.textContent === 'Game not started yet...') {
            hangmanWordDisplay.textContent = this.currentLanguage === 'en' 
                ? 'Game not started yet...' 
                : 'Spel nog nie begin nie...';
        }
        
        // Update hint display prefix
        const hintDisplay = document.getElementById('hangman-hint-display');
        if (hintDisplay && hintDisplay.textContent.startsWith('Hint:') || hintDisplay.textContent.startsWith('Leidraad:')) {
            const hintText = hintDisplay.textContent.replace(/^(Hint:|Leidraad:)\s*/, '');
            if (hintText) {
                const prefix = this.currentLanguage === 'en' ? 'Hint:' : 'Leidraad:';
                hintDisplay.textContent = `${prefix} ${hintText}`;
            }
        }
    }

    updatePlaceholders() {
        const wordInputs = document.querySelectorAll('input[id^="word"]');
        const descInputs = document.querySelectorAll('input[id^="desc"]');
        const hangmanWordInput = document.getElementById('hangman-word');
        const hangmanHintInput = document.getElementById('hangman-hint');
        const letterGuessInput = document.getElementById('letter-guess');
        const wordAmountInput = document.getElementById('word-amount');

        if (this.currentLanguage === 'af') {
            wordInputs.forEach(input => input.placeholder = 'Voer woord in');
            descInputs.forEach(input => input.placeholder = 'Voer beskrywing in (opsioneel)');
            if (hangmanWordInput) hangmanWordInput.placeholder = 'Voer woord in om te raai';
            if (hangmanHintInput) hangmanHintInput.placeholder = 'Voer leidraad vir die woord in';
            if (letterGuessInput) letterGuessInput.placeholder = 'Voer letter in';
            if (wordAmountInput) wordAmountInput.placeholder = 'Voer aantal woorde in';
        } else {
            wordInputs.forEach(input => input.placeholder = 'Enter word');
            descInputs.forEach(input => input.placeholder = 'Enter description (optional)');
            if (hangmanWordInput) hangmanWordInput.placeholder = 'Enter word to guess';
            if (hangmanHintInput) hangmanHintInput.placeholder = 'Enter a hint for the word';
            if (letterGuessInput) letterGuessInput.placeholder = 'Enter letter';
            if (wordAmountInput) wordAmountInput.placeholder = 'Enter number of words';
        }
    }

    showModeSelection() {
        this.hideAllSections();
        document.getElementById('mode-selection').classList.remove('hidden');
    }

    showWordleSetup() {
        this.hideAllSections();
        document.getElementById('setup-section').classList.remove('hidden');
        this.populateWordleSetup();
        this.clearWordleInputs();
        this.attachDynamicEventListeners();
    }

    showHangmanSetup() {
        this.hideAllSections();
        document.getElementById('hangman-setup-section').classList.remove('hidden');
        this.clearHangmanInputs();
        this.attachDynamicEventListeners();
    }

    hideAllSections() {
        const sections = ['mode-selection', 'setup-section', 'hangman-setup-section', 'game-section', 'hangman-game-section'];
        sections.forEach(id => {
            document.getElementById(id).classList.add('hidden');
        });
    }

    populateWordleSetup() {
        const setupSection = document.getElementById('setup-section');
        const setupTitle = this.currentLanguage === 'en' ? 'Setup Your Words' : 'Stel Jou Woorde Op';
        const backToModesText = this.currentLanguage === 'en' ? 'Back to Game Modes' : 'Terug na Spel Modus';
        const wordAmountLabel = this.currentLanguage === 'en' ? 'Number of words (1-30):' : 'Aantal woorde (1-30):';
        const wordAmountPlaceholder = this.currentLanguage === 'en' ? 'Enter number of words' : 'Voer aantal woorde in';
        const generateText = this.currentLanguage === 'en' ? 'Enter amount of words' : 'Voer aantal woorde in';
        const enterWordsText = this.currentLanguage === 'en' ? 'Enter your words below:' : 'Voer jou woorde hieronder in:';
        const startGameText = this.currentLanguage === 'en' ? 'Start Game' : 'Begin Spel';
        
        setupSection.innerHTML = `
            <h2 data-en="Setup Your Words" data-af="Stel Jou Woorde Op">${setupTitle}</h2>
            <div class="wordle-controls">
                <button id="back-to-modes-wordle" class="btn secondary" data-en="Back to Game Modes" data-af="Terug na Spel Modus">${backToModesText}</button>
            </div>
            <div class="word-amount-section">
                <label for="word-amount" data-en="Number of words (1-30):" data-af="Aantal woorde (1-30):">${wordAmountLabel}</label>
                <input type="number" id="word-amount" min="1" max="30" value="${this.wordCount}" placeholder="${wordAmountPlaceholder}">
                <button id="generate-inputs" class="btn secondary" data-en="Enter amount of words" data-af="Voer aantal woorde in">${generateText}</button>
            </div>
            <p data-en="Enter your words below:" data-af="Voer jou woorde hieronder in:">${enterWordsText}</p>
            <div class="words-input" id="words-input-container">
                ${this.generateWordInputsHTML()}
            </div>
            <button id="start-game" class="btn" data-en="Start Game" data-af="Begin Spel">${startGameText}</button>
        `;

        // Re-attach event listeners
        document.getElementById('start-game').addEventListener('click', () => {
            this.startWordleGame();
        });

        document.getElementById('back-to-modes-wordle').addEventListener('click', () => {
            this.showModeSelection();
        });

        document.getElementById('generate-inputs').addEventListener('click', () => {
            this.generateWordInputs();
        });

        // Update language display for new elements
        this.updateLanguageDisplay();
    }

    generateWordInputsHTML() {
        const wordLabel = this.currentLanguage === 'en' ? 'Word' : 'Woord';
        const descLabel = this.currentLanguage === 'en' ? 'Description' : 'Beskrywing';
        const wordPlaceholder = this.currentLanguage === 'en' ? 'Enter word' : 'Voer woord in';
        const descPlaceholder = this.currentLanguage === 'en' ? 'Enter description (optional)' : 'Voer beskrywing in (opsioneel)';

        return Array.from({length: this.wordCount}, (_, i) => `
            <div class="input-group">
                <div class="input-row">
                    <label for="word${i+1}">${wordLabel} ${i+1}:</label>
                    <input type="text" id="word${i+1}" maxlength="15" placeholder="${wordPlaceholder}">
                </div>
                <div class="input-row">
                    <label for="desc${i+1}">${descLabel} ${i+1}:</label>
                    <input type="text" id="desc${i+1}" maxlength="50" placeholder="${descPlaceholder}">
                </div>
            </div>
        `).join('');
    }

    generateWordInputs() {
        const wordAmountInput = document.getElementById('word-amount');
        const newWordCount = parseInt(wordAmountInput.value);
        
        if (newWordCount < 1 || newWordCount > 30) {
            alert('Please enter a number between 1 and 30.');
            wordAmountInput.value = this.wordCount;
            return;
        }
        
        this.wordCount = newWordCount;
        
        // Update the words input container
        const container = document.getElementById('words-input-container');
        container.innerHTML = this.generateWordInputsHTML();
    }

    startWordleGame() {
        this.currentGame = new WordleGame();
        this.currentGame.collectWords();
    }

    startHangmanGame() {
        this.currentGame = new HangmanGame();
        this.currentGame.collectWord();
    }

    clearWordleInputs() {
        for (let i = 1; i <= this.wordCount; i++) {
            const wordInput = document.getElementById(`word${i}`);
            const descInput = document.getElementById(`desc${i}`);
            if (wordInput) wordInput.value = '';
            if (descInput) descInput.value = '';
        }
    }

    clearHangmanInputs() {
        document.getElementById('hangman-word').value = '';
        document.getElementById('hangman-hint').value = '';
    }
}

class WordleGame {
    constructor() {
        this.words = [];
        this.descriptions = [];
        this.revealedLetters = 0;
        this.totalLetters = 0;
    }

    collectWords() {
        this.words = [];
        this.descriptions = [];
        let allWordsFilled = true;

        for (let i = 1; i <= gameManager.wordCount; i++) {
            const wordInput = document.getElementById(`word${i}`);
            const descInput = document.getElementById(`desc${i}`);
            
            if (!wordInput) continue; // Skip if input doesn't exist
            
            const word = wordInput.value.trim().toUpperCase();
            const description = descInput ? descInput.value.trim() : '';
            
            if (word === '') {
                allWordsFilled = false;
                wordInput.style.borderColor = '#e74c3c';
                wordInput.focus();
                break;
            } else {
                wordInput.style.borderColor = '#ddd';
                if (descInput) descInput.style.borderColor = '#ddd';
                this.words.push(word);
                this.descriptions.push(description);
            }
        }

        if (allWordsFilled) {
            this.startGame();
        } else {
            alert(`Please fill in all ${gameManager.wordCount} words before starting the game.`);
        }
    }

    startGame() {
        this.calculateTotalLetters();
        this.revealedLetters = 0;
        this.showGameSection();
        this.generateWordsGrid();
        this.updateScore();
    }

    calculateTotalLetters() {
        this.totalLetters = this.words.reduce((total, word) => total + word.length, 0);
    }

    showGameSection() {
        document.getElementById('setup-section').classList.add('hidden');
        document.getElementById('game-section').classList.remove('hidden');
    }

    generateWordsGrid() {
        const wordsGrid = document.getElementById('words-grid');
        wordsGrid.innerHTML = '';

        this.words.forEach((word, wordIndex) => {
            const wordRow = document.createElement('div');
            wordRow.className = 'word-row';

            const wordHeader = document.createElement('div');
            wordHeader.className = 'word-header';

            const wordNumber = document.createElement('div');
            wordNumber.className = 'word-number';
            wordNumber.textContent = `${wordIndex + 1}.`;

            wordHeader.appendChild(wordNumber);

            if (this.descriptions[wordIndex] && this.descriptions[wordIndex].trim() !== '') {
                const wordDescription = document.createElement('div');
                wordDescription.className = 'word-description';
                wordDescription.textContent = this.descriptions[wordIndex];
                wordRow.appendChild(wordHeader);
                wordRow.appendChild(wordDescription);
            } else {
                wordRow.appendChild(wordHeader);
            }

            const wordBlocksContainer = document.createElement('div');
            wordBlocksContainer.className = 'word-blocks-container';

            const wordBlocks = document.createElement('div');
            wordBlocks.className = 'word-blocks';

            for (let letterIndex = 0; letterIndex < word.length; letterIndex++) {
                const letterBlock = document.createElement('div');
                letterBlock.className = 'letter-block';
                letterBlock.dataset.wordIndex = wordIndex;
                letterBlock.dataset.letterIndex = letterIndex;
                letterBlock.dataset.letter = word[letterIndex];

                letterBlock.addEventListener('click', (e) => {
                    this.revealLetter(e.target);
                });

                wordBlocks.appendChild(letterBlock);
            }

            wordBlocksContainer.appendChild(wordBlocks);
            wordRow.appendChild(wordBlocksContainer);
            wordsGrid.appendChild(wordRow);
        });
    }

    revealLetter(letterBlock) {
        if (letterBlock.classList.contains('revealed')) {
            return;
        }

        letterBlock.classList.add('revealing');
        
        setTimeout(() => {
            letterBlock.textContent = letterBlock.dataset.letter;
            letterBlock.classList.add('revealed');
            letterBlock.classList.remove('revealing');
            
            this.revealedLetters++;
            this.updateScore();
            
            if (this.revealedLetters === this.totalLetters) {
                setTimeout(() => {
                    this.showCompletionMessage();
                }, 500);
            }
        }, 300);
    }

    resetGame() {
        this.revealedLetters = 0;
        this.generateWordsGrid();
        this.updateScore();
    }

    updateScore() {
        document.getElementById('revealed-count').textContent = this.revealedLetters;
        document.getElementById('total-count').textContent = this.totalLetters;
    }

    showCompletionMessage() {
        const message = `🎉 Congratulations! You've revealed all ${this.totalLetters} letters!`;
        alert(message);
    }
}

class HangmanGame {
    constructor() {
        this.word = '';
        this.hint = '';
        this.guessedLetters = [];
        this.wrongGuesses = 0;
        this.maxWrongGuesses = 7;
        this.bodyParts = ['hat', 'head', 'body', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'];
        this.gameStarted = false;
        this.gameOver = false;
    }

    collectWord() {
        const wordInput = document.getElementById('hangman-word');
        const hintInput = document.getElementById('hangman-hint');
        
        this.word = wordInput.value.trim().toUpperCase();
        this.hint = hintInput.value.trim();

        if (this.word === '') {
            wordInput.style.borderColor = '#e74c3c';
            wordInput.focus();
            alert('Please enter a word for the hangman game.');
            return;
        }

        if (!/^[A-Z]+$/.test(this.word)) {
            wordInput.style.borderColor = '#e74c3c';
            wordInput.focus();
            alert('Please enter a word with only letters.');
            return;
        }

        wordInput.style.borderColor = '#ddd';
        hintInput.style.borderColor = '#ddd';
        this.startGame();
    }

    startGame() {
        this.resetGame();
        this.gameStarted = true;
        this.showGameSection();
        this.setupGameEventListeners();
        this.updateDisplay();
    }

    resetGame() {
        this.guessedLetters = [];
        this.wrongGuesses = 0;
        this.gameStarted = false;
        this.gameOver = false;
        
        // Hide all body parts
        this.bodyParts.forEach(part => {
            const element = document.getElementById(part);
            if (element) {
                element.style.display = 'none';
                element.classList.remove('body-part-appear', 'falling');
            }
        });

        // Hide hole and shadow
        const hole = document.getElementById('hole');
        const holeShadow = document.getElementById('hole-shadow');
        if (hole) {
            hole.style.display = 'none';
            hole.classList.remove('hole-appear');
        }
        if (holeShadow) {
            holeShadow.style.display = 'none';
            holeShadow.classList.remove('hole-appear');
        }
    }

    showGameSection() {
        document.getElementById('hangman-setup-section').classList.add('hidden');
        document.getElementById('hangman-game-section').classList.remove('hidden');
    }

    setupGameEventListeners() {
        const submitGuess = document.getElementById('submit-guess');
        const letterGuess = document.getElementById('letter-guess');

        // Remove existing listeners
        submitGuess.replaceWith(submitGuess.cloneNode(true));
        letterGuess.replaceWith(letterGuess.cloneNode(true));

        // Add new listeners
        document.getElementById('submit-guess').addEventListener('click', () => {
            if (this.gameStarted && !this.gameOver) {
                this.makeGuess();
            }
        });

        document.getElementById('letter-guess').addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && this.gameStarted && !this.gameOver) {
                this.makeGuess();
            }
        });

        document.getElementById('letter-guess').addEventListener('input', (e) => {
            e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
        });
    }

    makeGuess() {
        if (!this.gameStarted || this.gameOver) return;

        const letterInput = document.getElementById('letter-guess');
        const letter = letterInput.value.toUpperCase();

        if (!letter || letter.length !== 1) {
            alert('Please enter a single letter.');
            return;
        }

        if (this.guessedLetters.includes(letter)) {
            alert('You already guessed that letter.');
            letterInput.value = '';
            return;
        }

        this.guessedLetters.push(letter);
        letterInput.value = '';

        if (this.word.includes(letter)) {
            this.updateDisplay();
            this.checkWin();
        } else {
            this.wrongGuesses++;
            this.addBodyPart();
            this.updateDisplay();
            this.checkLose();
        }
    }

    addBodyPart() {
        if (this.wrongGuesses <= this.bodyParts.length) {
            const partIndex = this.wrongGuesses - 1;
            const part = document.getElementById(this.bodyParts[partIndex]);
            if (part) {
                part.style.display = 'block';
                part.classList.add('body-part-appear');
            }
        }
    }

    updateDisplay() {
        // Update hint
        const hintDisplay = document.getElementById('hangman-hint-display');
        hintDisplay.textContent = this.hint ? `Hint: ${this.hint}` : '';

        // Update word display
        const wordDisplay = document.getElementById('hangman-word-display');
        if (!this.gameStarted) {
            wordDisplay.textContent = 'Game not started yet...';
        } else {
            let displayWord = '';
            for (let letter of this.word) {
                if (this.guessedLetters.includes(letter)) {
                    displayWord += letter + ' ';
                } else {
                    displayWord += '_ ';
                }
            }
            wordDisplay.textContent = displayWord.trim();
        }

        // Update stats
        document.getElementById('wrong-count').textContent = this.wrongGuesses;
        document.getElementById('guessed-letters').textContent = this.guessedLetters.join(', ');
    }

    checkWin() {
        if (!this.gameStarted || this.gameOver) return;

        const allLettersGuessed = this.word.split('').every(letter => 
            this.guessedLetters.includes(letter)
        );

        if (allLettersGuessed) {
            this.gameOver = true;
            setTimeout(() => {
                if (this.gameStarted && this.gameOver) {
                    const winMessage = gameManager.currentLanguage === 'en' 
                        ? '🎉 You Win!\nCongratulations! You saved the stick figure!\nThe word was: ' + this.word
                        : '🎉 Jy Wen!\nGeluk! Jy het die stokkieman gered!\nDie woord was: ' + this.word;
                    alert(winMessage);
                }
            }, 500);
        }
    }

    checkLose() {
        if (!this.gameStarted || this.gameOver) return;

        if (this.wrongGuesses >= this.maxWrongGuesses) {
            this.gameOver = true;
            // Only animate falling if we actually have a game running with body parts
            const visibleParts = this.bodyParts.filter(part => {
                const element = document.getElementById(part);
                return element && element.style.display !== 'none';
            });
            
            if (visibleParts.length > 0) {
                this.animateFalling();
            } else {
                // Fallback if no body parts are visible (shouldn't happen in normal gameplay)
                setTimeout(() => {
                    if (this.gameStarted && this.gameOver) {
                        alert('💀 You Lose!\nToo many wrong guesses!\nThe word was: ' + this.word);
                    }
                }, 500);
            }
        }
    }

    animateFalling() {
        // Only animate if game is actually started and we have body parts visible
        if (!this.gameStarted) return;
        
        // Check if we actually have body parts to animate
        const visibleParts = this.bodyParts.filter(part => {
            const element = document.getElementById(part);
            return element && element.style.display !== 'none';
        });
        
        if (visibleParts.length === 0) return;

        // Show hole with animation
        const hole = document.getElementById('hole');
        const holeShadow = document.getElementById('hole-shadow');
        if (hole) {
            hole.style.display = 'block';
            hole.classList.add('hole-appear');
        }
        if (holeShadow) {
            holeShadow.style.display = 'block';
            holeShadow.classList.add('hole-appear');
        }

        // Small delay before starting the falling animation
        setTimeout(() => {
            // Animate all visible body parts falling
            visibleParts.forEach(part => {
                const element = document.getElementById(part);
                if (element) {
                    element.classList.add('falling');
                }
            });
        }, 500);

        // Show lose alert after animation completes (3 seconds total)
        setTimeout(() => {
            if (this.gameStarted && this.gameOver) {
                const loseMessage = gameManager.currentLanguage === 'en'
                    ? '💀 You Lose!\nThe stick figure fell into the hole!\nThe word was: ' + this.word
                    : '💀 Jy Verloor!\nDie stokkieman het in die gat geval!\nDie woord was: ' + this.word;
                alert(loseMessage);
            }
        }, 3000);
    }

    showWord() {
        if (!this.gameStarted) {
            alert('Please start the game first!');
            return;
        }
        alert(`The word is: ${this.word}`);
    }
}

// Initialize the game manager
let gameManager;

document.addEventListener('DOMContentLoaded', () => {
    gameManager = new GameManager();
});
