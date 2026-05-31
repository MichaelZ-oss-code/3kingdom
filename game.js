class Game {
    constructor() {
        this.cards = this.createCards();
        this.playerHand = [];
        this.enemyHand = [];
        this.playerCharacters = [];
        this.enemyCharacters = [];
        this.graveyard = [];
        this.playerEnergy = 5;
        this.enemyEnergy = 3;
        this.maxEnergy = 5;
        this.currentTurn = 'player';
        this.gamePhase = 'summon';
        this.selectedCard = null;
        this.selectedCharacter = null;
        this.gameOver = false;
        this.selectedEditCard = null;
        this.resources = { gold: 0, wood: 0, iron: 0 };
        this.enemyResources = { gold: 0, wood: 0, iron: 0 };
        this.playerScore = 0;
        this.enemyScore = 0;
        this.currentChallenge = null;
        this.challengeActive = false;
        this.turnCount = 1;
        this.battleLog = [];
        this.audioContext = null;
        this.soundEnabled = true;
        this.initSound();
        this.initGame();
    }

    initSound() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            this.soundEnabled = false;
        }
    }

    playSound(type) {
        if (!this.soundEnabled || !this.audioContext) return;
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
        const ctx = this.audioContext;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        const now = ctx.currentTime;
        switch(type) {
            case 'summon':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(523, now);
                osc.frequency.setValueAtTime(659, now + 0.1);
                osc.frequency.setValueAtTime(784, now + 0.2);
                gain.gain.setValueAtTime(0.3, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
                osc.start(now);
                osc.stop(now + 0.3);
                break;
            case 'attack':
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(200, now);
                osc.frequency.exponentialRampToValueAtTime(80, now + 0.15);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
                osc.start(now);
                osc.stop(now + 0.15);
                break;
            case 'win':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(523, now);
                osc.frequency.setValueAtTime(659, now + 0.15);
                osc.frequency.setValueAtTime(784, now + 0.3);
                osc.frequency.setValueAtTime(1047, now + 0.45);
                gain.gain.setValueAtTime(0.3, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
                osc.start(now);
                osc.stop(now + 0.6);
                break;
            case 'lose':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(392, now);
                osc.frequency.setValueAtTime(330, now + 0.2);
                osc.frequency.setValueAtTime(262, now + 0.4);
                gain.gain.setValueAtTime(0.3, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
                osc.start(now);
                osc.stop(now + 0.6);
                break;
            case 'draw':
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(440, now);
                osc.frequency.setValueAtTime(550, now + 0.08);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
                osc.start(now);
                osc.stop(now + 0.15);
                break;
            case 'click':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(800, now);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
                osc.start(now);
                osc.stop(now + 0.05);
                break;
            case 'duel':
                osc.type = 'square';
                osc.frequency.setValueAtTime(150, now);
                osc.frequency.setValueAtTime(200, now + 0.1);
                osc.frequency.setValueAtTime(150, now + 0.2);
                osc.frequency.setValueAtTime(200, now + 0.3);
                gain.gain.setValueAtTime(0.15, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
                osc.start(now);
                osc.stop(now + 0.4);
                break;
            case 'resource':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(880, now);
                osc.frequency.setValueAtTime(1100, now + 0.1);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
                osc.start(now);
                osc.stop(now + 0.2);
                break;
        }
    }

    createCards() {
        return [
            { id: 1, name: '刘备', attack: 3, health: 4, cost: 2, skill: '仁德', skillDesc: '召唤时恢复1点能量', skillType: 'summon', strength: 40, leadership: 72, intelligence: 80, politics: 95, charisma: 98, soldiers: 80 },
            { id: 2, name: '关羽', attack: 5, health: 3, cost: 3, skill: '武圣', skillDesc: '攻击后获得1点护甲', skillType: 'attack', strength: 98, leadership: 88, intelligence: 62, politics: 45, charisma: 85, soldiers: 120 },
            { id: 3, name: '张飞', attack: 4, health: 4, cost: 3, skill: '咆哮', skillDesc: '可连续攻击两次', skillType: 'attack', strength: 97, leadership: 65, intelligence: 30, politics: 20, charisma: 45, soldiers: 150 },
            { id: 4, name: '赵云', attack: 4, health: 5, cost: 4, skill: '龙胆', skillDesc: '受到伤害时反弹1点', skillType: 'defend', strength: 95, leadership: 82, intelligence: 70, politics: 55, charisma: 80, soldiers: 100 },
            { id: 5, name: '诸葛亮', attack: 2, health: 3, cost: 3, skill: '空城', skillDesc: '免疫首次伤害', skillType: 'defend', strength: 20, leadership: 75, intelligence: 100, politics: 95, charisma: 88, soldiers: 30 },
            { id: 6, name: '曹操', attack: 4, health: 4, cost: 4, skill: '奸雄', skillDesc: '击杀敌人后抽1张牌', skillType: 'kill', strength: 75, leadership: 95, intelligence: 92, politics: 90, charisma: 85, soldiers: 200 },
            { id: 7, name: '夏侯惇', attack: 3, health: 5, cost: 3, skill: '刚烈', skillDesc: '受伤时反击', skillType: 'defend', strength: 92, leadership: 85, intelligence: 55, politics: 50, charisma: 65, soldiers: 110 },
            { id: 8, name: '张辽', attack: 3, health: 4, cost: 2, skill: '突袭', skillDesc: '召唤时偷牌', skillType: 'summon', strength: 90, leadership: 92, intelligence: 78, politics: 60, charisma: 75, soldiers: 90 },
            { id: 9, name: '孙权', attack: 3, health: 5, cost: 3, skill: '制衡', skillDesc: '回合结束换牌', skillType: 'end', strength: 60, leadership: 90, intelligence: 75, politics: 88, charisma: 92, soldiers: 130 },
            { id: 10, name: '周瑜', attack: 4, health: 3, cost: 4, skill: '英姿', skillDesc: '回合开始多抽', skillType: 'start', strength: 65, leadership: 88, intelligence: 90, politics: 75, charisma: 85, soldiers: 85 },
            { id: 11, name: '陆逊', attack: 3, health: 4, cost: 3, skill: '连营', skillDesc: '失去手牌时抽牌', skillType: 'draw', strength: 70, leadership: 85, intelligence: 92, politics: 78, charisma: 72, soldiers: 95 },
            { id: 12, name: '吕布', attack: 6, health: 4, cost: 5, skill: '无双', skillDesc: '攻击伤害+1', skillType: 'attack', strength: 100, leadership: 75, intelligence: 35, politics: 25, charisma: 70, soldiers: 180 },
            { id: 13, name: '貂蝉', attack: 2, health: 3, cost: 2, skill: '离间', skillDesc: '使敌人互攻', skillType: 'skill', strength: 15, leadership: 45, intelligence: 75, politics: 65, charisma: 100, soldiers: 20 },
            { id: 14, name: '马超', attack: 4, health: 3, cost: 3, skill: '铁骑', skillDesc: '无视护甲', skillType: 'attack', strength: 97, leadership: 90, intelligence: 40, politics: 30, charisma: 78, soldiers: 140 },
            { id: 15, name: '黄忠', attack: 5, health: 3, cost: 4, skill: '烈弓', skillDesc: '对高血量敌人伤害+2', skillType: 'attack', strength: 95, leadership: 80, intelligence: 55, politics: 40, charisma: 60, soldiers: 100 }
        ];
    }

    initGame() {
        this.shuffleDeck();
        this.dealInitialCards();
        this.render();
        this.bindEvents();
        this.showMessage('游戏开始！第1回合开始，请召唤武将');
    }

    summonInitialCharacters() {
        if (this.playerHand.length > 0 && this.playerCharacters.length === 0) {
            const card = this.playerHand.pop();
            this.playerCharacters.push({ ...card, armor: 0, owner: 'player' });
        }
        if (this.enemyHand.length > 0 && this.enemyCharacters.length === 0) {
            const card = this.enemyHand.pop();
            this.enemyCharacters.push({ ...card, armor: 0, owner: 'enemy' });
        }
    }

    shuffleDeck() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }

    dealInitialCards() {
        for (let i = 0; i < 4; i++) {
            this.playerHand.push(this.drawCard());
            this.enemyHand.push(this.drawCard());
        }
    }

    drawCard() {
        if (this.cards.length === 0) {
            this.cards = this.createCards();
            this.shuffleDeck();
        }
        return this.cards.pop();
    }

    render() {
        this.renderPlayerHand();
        this.renderEnemyHand();
        this.renderPlayerCharacters();
        this.renderEnemyCharacters();
        this.updateTurnIndicator();
        this.updateEnergyDisplay();
        this.updateResourcesDisplay();
        this.updateChallengeDisplay();
    }

    renderPlayerHand() {
        const handArea = document.getElementById('player-hand');
        handArea.innerHTML = '';
        this.playerHand.forEach((card, index) => {
            const cardElement = document.createElement('div');
            cardElement.className = `hand-card ${card.cost <= this.playerEnergy ? 'can-summon' : ''}`;
            cardElement.dataset.index = index;
            cardElement.innerHTML = `<div class="stat-cost">${card.cost}</div><div class="character-name">${card.name}</div><div class="character-stats"><span class="stat-attack">⚔${card.attack}</span><span class="stat-health">❤${card.health}</span></div>`;
            cardElement.addEventListener('click', () => this.selectCard(index));
            handArea.appendChild(cardElement);
        });
    }

    renderEnemyHand() {
        const handArea = document.getElementById('enemy-hand');
        handArea.innerHTML = '';
        for (let i = 0; i < this.enemyHand.length; i++) {
            const cardPlaceholder = document.createElement('div');
            cardPlaceholder.className = 'card-placeholder';
            cardPlaceholder.textContent = '?';
            handArea.appendChild(cardPlaceholder);
        }
    }

    renderPlayerCharacters() {
        const slots = document.getElementById('player-characters');
        slots.innerHTML = '';
        this.playerCharacters.forEach((char, index) => {
            const charElement = document.createElement('div');
            charElement.className = `character-card player-character ${this.selectedCharacter === index ? 'selected' : ''}`;
            charElement.dataset.index = index;
            charElement.innerHTML = `<div class="stat-cost">${char.cost}</div><div class="character-name">${char.name}</div><div class="character-stats"><span class="stat-attack">⚔${char.attack}</span><span class="stat-health">❤${char.health}</span></div>${char.armor > 0 ? `<div class="stat-armor">🛡${char.armor}</div>` : ''}`;
            charElement.addEventListener('click', () => this.selectCharacterForChallenge(index));
            slots.appendChild(charElement);
        });
    }

    renderEnemyCharacters() {
        const slots = document.getElementById('enemy-characters');
        slots.innerHTML = '';
        this.enemyCharacters.forEach((char, index) => {
            const charElement = document.createElement('div');
            charElement.className = 'character-card enemy-character';
            charElement.innerHTML = `<div class="stat-cost">${char.cost}</div><div class="character-name">${char.name}</div><div class="character-stats"><span class="stat-attack">⚔${char.attack}</span><span class="stat-health">❤${char.health}</span></div>${char.armor > 0 ? `<div class="stat-armor">🛡${char.armor}</div>` : ''}`;
            slots.appendChild(charElement);
        });
    }

    updateTurnIndicator() {
        document.getElementById('round-indicator').textContent = `第${this.turnCount}回合`;
        document.getElementById('turn-indicator').textContent = `回合: ${this.currentTurn === 'player' ? '玩家' : '敌方'}`;
        document.getElementById('phase-indicator').textContent = `阶段: ${this.getPhaseText()}`;
    }

    getPhaseText() {
        const phases = { 'challenge': '挑战', 'summon': '召唤', 'main': '主阶段', 'end': '结束' };
        return phases[this.gamePhase] || '准备';
    }

    updateEnergyDisplay() {
        document.querySelector('.player-energy span').textContent = `⚡${this.playerEnergy}/${this.maxEnergy}`;
        document.querySelector('.enemy-energy span').textContent = `⚡${this.enemyEnergy}/${this.maxEnergy}`;
    }

    updateResourcesDisplay() {
        document.getElementById('gold-count').textContent = this.resources.gold;
        document.getElementById('wood-count').textContent = this.resources.wood;
        document.getElementById('iron-count').textContent = this.resources.iron;
        document.getElementById('enemy-gold-top').textContent = this.enemyResources.gold;
        document.getElementById('enemy-wood-top').textContent = this.enemyResources.wood;
        document.getElementById('enemy-iron-top').textContent = this.enemyResources.iron;
    }

    updateScoreDisplay() {
        document.getElementById('player-score').textContent = this.playerScore;
        document.getElementById('enemy-score').textContent = this.enemyScore;
    }

    generateChallenge() {
        const types = ['strength', 'intelligence', 'politics'];
        const type = types[Math.floor(Math.random() * types.length)];
        const challengeTexts = {
            strength: { name: '⚔️ 武力挑战', desc: '敌军来犯，以武力定胜负！', hint: '武力值越高越有利' },
            intelligence: { name: '🧠 智力挑战', desc: '敌军挑衅，比拼智谋！', hint: '智力值越高越有利' },
            politics: { name: '👑 政治挑战', desc: '外交博弈，争夺资源！', hint: '政治+魅力越高越有利' }
        };
        this.currentChallenge = type;
        this.challengeActive = true;
        this.updateChallengeDisplay();
    }

    updateChallengeDisplay() {
        const typeEl = document.getElementById('challenge-type');
        const descEl = document.getElementById('challenge-desc');
        const hintEl = document.getElementById('challenge-hint');
        const challengeTexts = {
            strength: { name: '⚔️ 武力挑战', desc: '敌军来犯，以武力定胜负！', hint: '💡 武力值越高越有利，士兵也有加成' },
            intelligence: { name: '🧠 智力挑战', desc: '敌军挑衅，比拼智谋！', hint: '💡 智力值越高越有利' },
            politics: { name: '👑 政治挑战', desc: '外交博弈，争夺资源！', hint: '💡 政治+魅力越高，奖励越丰厚' }
        };
        const info = challengeTexts[this.currentChallenge] || challengeTexts.strength;
        typeEl.textContent = info.name;
        typeEl.className = `challenge-type ${this.currentChallenge}`;
        descEl.textContent = info.desc;
        hintEl.textContent = info.hint;
    }

    selectCharacterForChallenge(index) {
        console.log('[DEBUG] selectCharacterForChallenge called, index=', index, 'challengeActive=', this.challengeActive, 'currentTurn=', this.currentTurn);
        if (!this.challengeActive || this.currentTurn !== 'player') return;
        this.selectedCharacter = index;
        this.render();
        console.log('[DEBUG] resolving challenge for charIndex=', index);
        this.resolveChallenge(index);
    }

    resolveChallenge(charIndex) {
        const playerChar = this.playerCharacters[charIndex];
        if (!playerChar) return;
        console.log('[DEBUG] resolveChallenge start for', playerChar);
        const enemyChar = this.enemyCharacters[Math.floor(Math.random() * this.enemyCharacters.length)] || this.generateTempEnemy();
        
        let playerPower, enemyPower, result, resultText, damage, resourceChange = null;

        switch(this.currentChallenge) {
            case 'strength':
                playerPower = playerChar.strength + playerChar.soldiers * 0.3 + playerChar.attack * 5;
                enemyPower = enemyChar.strength + enemyChar.soldiers * 0.3 + enemyChar.attack * 5;
                const strengthDiff = Math.abs(playerPower - enemyPower);
                const duelChance = Math.min(0.35, strengthDiff * 0.003);
                
                if (Math.random() < duelChance) {
                    if (playerChar.strength > enemyChar.strength) {
                        result = 'win';
                        resultText = `单挑获胜！${playerChar.name} 击败 ${enemyChar.name}！`;
                        this.killEnemy(enemyChar);
                        this.playSound('duel');
                    } else {
                        result = 'loss';
                        resultText = `单挑失败！${playerChar.name} 被击败！`;
                        this.killCharacter(charIndex, 'player');
                        this.playSound('lose');
                    }
                } else if (playerPower > enemyPower) {
                    result = 'win';
                    damage = Math.floor((playerPower - enemyPower) / 15) + 1;
                    enemyChar.health -= damage;
                    resultText = `武力胜利！${playerChar.name} 造成 ${damage} 伤害`;
                    this.playSound('attack');
                    if (enemyChar.health <= 0) this.killEnemy(enemyChar);
                } else if (playerPower < enemyPower) {
                    result = 'loss';
                    damage = Math.floor((enemyPower - playerPower) / 15) + 1;
                    playerChar.health -= damage;
                    resultText = `武力不足！${playerChar.name} 受到 ${damage} 伤害`;
                    this.playSound('attack');
                    if (playerChar.health <= 0) this.killCharacter(charIndex, 'player');
                } else {
                    result = 'draw';
                    resultText = '势均力敌！';
                }
                break;

            case 'intelligence':
                playerPower = playerChar.intelligence + playerChar.leadership * 0.5;
                enemyPower = enemyChar.intelligence + enemyChar.leadership * 0.5;
                const intelligenceWinChance = Math.min(Math.max((playerPower - enemyPower + 30) / 100, 0), 1);
                
                if (Math.random() < intelligenceWinChance) {
                    result = 'win';
                    damage = Math.floor((playerChar.intelligence - enemyChar.intelligence * 0.6) / 8) + 2;
                    enemyChar.health -= Math.max(1, damage);
                    resultText = `智胜！${playerChar.name} 造成 ${Math.max(1, damage)} 伤害`;
                    this.playSound('attack');
                    if (enemyChar.health <= 0) this.killEnemy(enemyChar);
                } else {
                    result = 'loss';
                    damage = Math.floor((enemyChar.intelligence - playerChar.intelligence * 0.6) / 10) + 1;
                    playerChar.health -= Math.max(1, damage);
                    resultText = `智低！${playerChar.name} 受到 ${Math.max(1, damage)} 伤害`;
                    this.playSound('attack');
                    if (playerChar.health <= 0) this.killCharacter(charIndex, 'player');
                }
                break;

            case 'politics':
                playerPower = playerChar.politics + playerChar.charisma;
                enemyPower = enemyChar.politics + enemyChar.charisma;
                const politicsWinChance = Math.min(Math.max(0.4 + (playerPower - enemyPower) / 200, 0), 1);
                
                if (Math.random() < politicsWinChance) {
                    result = 'win';
                    const goldGain = Math.floor(Math.random() * 6) + 4;
                    const woodGain = Math.floor(Math.random() * 4) + 2;
                    const ironGain = Math.floor(Math.random() * 3) + 1;
                    this.resources.gold += goldGain;
                    this.resources.wood += woodGain;
                    this.resources.iron += ironGain;
                    resourceChange = { type: 'gain', gold: goldGain, wood: woodGain, iron: ironGain };
                    damage = Math.floor((playerChar.charisma - enemyChar.politics * 0.4) / 18) + 1;
                    enemyChar.health -= Math.max(1, damage);
                    resultText = `政治胜利！获得 💰${goldGain} 🪵${woodGain} ⚙️${ironGain}`;
                    this.playSound('resource');
                    if (enemyChar.health <= 0) this.killEnemy(enemyChar);
                } else {
                    result = 'loss';
                    const goldLoss = Math.min(this.resources.gold, Math.floor(Math.random() * 4) + 2);
                    this.resources.gold = Math.max(0, this.resources.gold - goldLoss);
                    resourceChange = { type: 'loss', gold: goldLoss };
                    damage = Math.floor((enemyChar.charisma - playerChar.politics * 0.4) / 18) + 1;
                    playerChar.health -= Math.max(1, damage);
                    resultText = `政治失败！损失 💰${goldLoss}，${playerChar.name} 受到 ${Math.max(1, damage)} 伤害`;
                    this.playSound('resource');
                    if (playerChar.health <= 0) this.killCharacter(charIndex, 'player');
                }
                break;
        }

        console.log('[DEBUG] challenge result', result, resultText);
        this.showChallengeResult(result, resultText, playerChar, enemyChar);
        if (result === 'win') this.playerScore++;
        else if (result === 'loss') this.enemyScore++;
        this.updateScoreDisplay();
        this.challengeActive = false;
        this.selectedCharacter = null;
        this.gamePhase = 'summon';
        this.render();
        
        // 挑战结束后自动进入下一阶段
        setTimeout(() => {
            document.getElementById('result-overlay').style.display = 'none';
            this.endRound();
        }, 1500);
    }

    generateTempEnemy() {
        const template = this.cards[Math.floor(Math.random() * this.cards.length)];
        return { ...template, health: template.attack + 2, armor: 0 };
    }

    killEnemy(target) {
        if (this.enemyCharacters.length > 0) {
            let char;
            if (target) {
                const index = this.enemyCharacters.indexOf(target);
                if (index >= 0) {
                    char = this.enemyCharacters.splice(index, 1)[0];
                }
            }
            if (!char) {
                char = this.enemyCharacters.pop();
            }
            if (char) {
                this.graveyard.push(char);
                document.getElementById('graveyard').innerHTML = `<span>墓地: ${this.graveyard.length}</span>`;
            }
        }
    }

    showChallengeResult(result, text, playerChar, enemyChar) {
        const overlay = document.getElementById('result-overlay');
        const title = document.getElementById('result-title');
        const resultText = document.getElementById('result-text');
        
        title.textContent = result === 'win' ? '🎉 挑战胜利！' : result === 'loss' ? '😢 挑战失败' : '🤝 平局';
        title.style.color = result === 'win' ? '#4ade80' : result === 'loss' ? '#ef4444' : '#ffd700';
        resultText.innerHTML = `<div class="${result === 'win' ? 'result-win' : result === 'loss' ? 'result-loss' : ''}">${text}</div>`;
        
        overlay.style.display = 'flex';
    }

    selectCard(index) {
        if (this.currentTurn !== 'player' || this.gamePhase !== 'summon') {
            this.showMessage('等待召唤阶段...');
            return;
        }
        const card = this.playerHand[index];
        if (this.playerCharacters.length >= 3) {
            this.showMessage('战场已满！');
            return;
        }
        if (card.cost > this.playerEnergy) {
            this.showMessage('能量不足，无法召唤！');
            return;
        }
        this.playerEnergy -= card.cost;
        this.playerHand.splice(index, 1);
        const character = { ...card, armor: 0, owner: 'player' };
        this.playerCharacters.push(character);
        this.triggerSkill(character, 'summon');
        this.playSound('summon');
        this.showMessage(`召唤 ${character.name}！`);
        this.render();
    }

    selectCharacter(index, owner) {}

    triggerSkill(character, triggerType) {
        if (character.skillType !== triggerType) return;
        switch(character.skill) {
            case '仁德':
                if (character.owner === 'player') {
                    this.playerEnergy = Math.min(this.playerEnergy + 1, this.maxEnergy);
                    this.showMessage(`${character.name} 仁德+1能量`);
                }
                break;
            case '突袭':
                if (this.enemyHand.length > 0 && character.owner === 'player') {
                    const stolenCard = this.enemyHand.splice(Math.floor(Math.random() * this.enemyHand.length), 1)[0];
                    this.playerHand.push(stolenCard);
                    this.showMessage(`${character.name} 突袭偷牌`);
                }
                break;
        }
    }

    killCharacter(index, owner) {
        let character;
        if (owner === 'player') {
            character = this.playerCharacters.splice(index, 1)[0];
        } else {
            character = this.enemyCharacters.splice(index, 1)[0];
        }
        this.graveyard.push(character);
        document.getElementById('graveyard').innerHTML = `<span>墓地: ${this.graveyard.length}</span>`;
        this.showMessage(`${character.name} 被击败！`);
    }

    endTurn() {
        if (this.currentTurn !== 'player') return;
        this.currentTurn = 'enemy';
        this.gamePhase = 'battle';
        this.enemyEnergy = this.maxEnergy;
        document.getElementById('end-turn-btn').disabled = true;
        document.getElementById('draw-btn').disabled = true;
        this.showMessage('敌方正在部署...');
        this.enemyAutoSummon();
        this.render();
    }

    enemyAutoSummon() {
        let remainingEnergy = this.enemyEnergy;
        let hasSummoned = false;

        for (let i = 0; i < this.enemyHand.length && this.enemyCharacters.length < 3;) {
            const card = this.enemyHand[i];
            if (card.cost <= remainingEnergy) {
                remainingEnergy -= card.cost;
                this.enemyCharacters.push({ ...card, armor: 0, owner: 'enemy' });
                this.enemyHand.splice(i, 1);
                hasSummoned = true;
            } else {
                i++;
            }
        }

        this.enemyEnergy = remainingEnergy;
        if (!hasSummoned && this.enemyCharacters.length === 0 && this.enemyHand.length > 0) {
            this.showMessage('敌方暂时无法召唤武将');
        }

        setTimeout(() => this.startAutoBattle(), 800);
        this.render();
    }

    startAutoBattle() {
        if (this.playerCharacters.length === 0) {
            this.challengeActive = false;
            this.showMessage('当前无法发起挑战，回合直接结束');
            setTimeout(() => this.endRound(), 1000);
            return;
        }
        if (this.enemyCharacters.length === 0) {
            this.showMessage('敌方未召唤武将，仍可进行挑战');
        }
        this.currentTurn = 'player';
        this.gamePhase = 'challenge';
        this.challengeActive = true;
        this.generateChallenge();
        this.showMessage(`挑战类型: ${this.currentChallenge}`);
        this.render();
    }


    endRound() {
        this.showMessage('回合结束');
        this.graveyard.push(...this.playerCharacters, ...this.enemyCharacters);
        this.playerCharacters = [];
        this.enemyCharacters = [];
        document.getElementById('graveyard').innerHTML = `<span>墓地: ${this.graveyard.length}</span>`;
        this.checkGameOver();
        if (!this.gameOver) {
            setTimeout(() => this.startPlayerTurn(), 1000);
        }
    }

    startPlayerTurn() {
        this.turnCount++;
        this.currentTurn = 'player';
        this.gamePhase = 'summon';
        this.challengeActive = false;
        this.selectedCharacter = null;
        this.playerEnergy = this.maxEnergy;
        document.getElementById('end-turn-btn').disabled = false;
        document.getElementById('draw-btn').disabled = false;
        if (this.playerHand.length < 7) this.playerHand.push(this.drawCard());
        if (this.enemyHand.length < 7) this.enemyHand.push(this.drawCard());
        this.showMessage(`第${this.turnCount}回合开始！请召唤武将`);
        this.checkGameOver();
        this.render();
    }

    checkGameOver() {
        if (this.enemyCharacters.length === 0 && this.enemyHand.length === 0) {
            this.gameOver = true;
            this.playSound('win');
            this.showMessage('🎉 胜利！');
            document.getElementById('end-turn-btn').disabled = true;
        } else if (this.playerCharacters.length === 0 && this.playerHand.length === 0) {
            this.gameOver = true;
            this.playSound('lose');
            this.showMessage('💀 失败！');
            document.getElementById('end-turn-btn').disabled = true;
        }
    }

    drawCardBtn() {
        if (this.currentTurn !== 'player' || this.playerHand.length >= 7) {
            this.showMessage('无法抽牌！');
            return;
        }
        this.playerHand.push(this.drawCard());
        this.playSound('draw');
        this.showMessage('抽牌成功！');
        this.render();
    }

    skipChallenge() {
        this.challengeActive = false;
        this.enemyScore++;
        this.updateScoreDisplay();
        this.showMessage('😢 跳过挑战，敌方获得本轮胜利！');
        this.playSound('lose');
        this.graveyard.push(...this.playerCharacters, ...this.enemyCharacters);
        this.playerCharacters = [];
        this.enemyCharacters = [];
        document.getElementById('graveyard').innerHTML = `<span>墓地: ${this.graveyard.length}</span>`;
        this.render();
        setTimeout(() => this.startPlayerTurn(), 1000);
    }

    showMessage(message) {
        const messageBox = document.getElementById('message-box');
        messageBox.textContent = message;
        messageBox.style.display = 'block';
        setTimeout(() => { messageBox.style.display = 'none'; }, 1500);
        this.battleLog.unshift(`[第${this.turnCount}回合] ${message}`);
        if (this.battleLog.length > 50) this.battleLog.pop();
    }

    openBattleLog() {
        const modal = document.getElementById('battle-log-modal');
        const content = document.getElementById('battle-log-content');
        content.innerHTML = '';
        if (this.battleLog.length === 0) {
            content.innerHTML = '<div style="color: #666; text-align: center;">暂无战斗记录</div>';
        } else {
            this.battleLog.forEach((log, index) => {
                const logElement = document.createElement('div');
                logElement.textContent = log;
                logElement.style.color = index === 0 ? '#4ade80' : '#ccc';
                content.appendChild(logElement);
            });
        }
        modal.style.display = 'block';
    }

    closeBattleLog() {
        document.getElementById('battle-log-modal').style.display = 'none';
    }

    openEditor() {
        const modal = document.getElementById('editor-modal');
        const grid = document.getElementById('editor-grid');
        grid.innerHTML = '';
        this.cards.forEach((card, index) => {
            const cardElement = document.createElement('div');
            cardElement.className = 'editor-card';
            cardElement.dataset.index = index;
            cardElement.innerHTML = `<h4>${card.name}</h4><div class="stats-grid"><div class="stat-row"><span class="stat-label">武力</span><span class="stat-value attr-strength">${card.strength}</span></div><div class="stat-row"><span class="stat-label">统帅</span><span class="stat-value attr-leadership">${card.leadership}</span></div><div class="stat-row"><span class="stat-label">智力</span><span class="stat-value attr-intelligence">${card.intelligence}</span></div><div class="stat-row"><span class="stat-label">政治</span><span class="stat-value attr-politics">${card.politics}</span></div><div class="stat-row"><span class="stat-label">魅力</span><span class="stat-value attr-charisma">${card.charisma}</span></div><div class="stat-row"><span class="stat-label">士兵</span><span class="stat-value">${card.soldiers}</span></div></div>`;
            cardElement.addEventListener('click', () => this.selectCardForEdit(index));
            grid.appendChild(cardElement);
        });
        modal.style.display = 'block';
    }

    selectCardForEdit(index) {
        this.selectedEditCard = index;
        document.querySelectorAll('.editor-card').forEach((card, i) => card.classList.toggle('selected', i === index));
        const card = this.cards[index];
        document.getElementById('edit-form-title').textContent = `编辑 ${card.name}`;
        document.getElementById('edit-strength').value = card.strength;
        document.getElementById('edit-leadership').value = card.leadership;
        document.getElementById('edit-intelligence').value = card.intelligence;
        document.getElementById('edit-politics').value = card.politics;
        document.getElementById('edit-charisma').value = card.charisma;
        document.getElementById('edit-soldiers').value = card.soldiers;
        document.getElementById('edit-form').style.display = 'block';
    }

    saveCardEdit() {
        if (this.selectedEditCard === null) return;
        const card = this.cards[this.selectedEditCard];
        card.strength = parseInt(document.getElementById('edit-strength').value) || 0;
        card.leadership = parseInt(document.getElementById('edit-leadership').value) || 0;
        card.intelligence = parseInt(document.getElementById('edit-intelligence').value) || 0;
        card.politics = parseInt(document.getElementById('edit-politics').value) || 0;
        card.charisma = parseInt(document.getElementById('edit-charisma').value) || 0;
        card.soldiers = parseInt(document.getElementById('edit-soldiers').value) || 0;
        this.showMessage(`${card.name} 编辑保存成功！`);
        this.openEditor();
    }

    cancelEdit() {
        document.getElementById('edit-form').style.display = 'none';
    }

    bindEvents() {
        document.getElementById('draw-btn').addEventListener('click', () => this.drawCardBtn());
        document.getElementById('end-turn-btn').addEventListener('click', () => this.endTurn());
        document.getElementById('battle-log-btn').addEventListener('click', () => this.openBattleLog());
        document.getElementById('edit-btn').addEventListener('click', () => this.openEditor());
        document.getElementById('restart-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('close-modal').addEventListener('click', () => { document.getElementById('card-modal').style.display = 'none'; });
        document.getElementById('close-editor').addEventListener('click', () => { document.getElementById('editor-modal').style.display = 'none'; });
        document.getElementById('close-battle-log').addEventListener('click', () => this.closeBattleLog());
        document.getElementById('save-edit').addEventListener('click', () => this.saveCardEdit());
        document.getElementById('cancel-edit').addEventListener('click', () => this.cancelEdit());
        document.getElementById('skip-challenge').addEventListener('click', () => this.skipChallenge());
        document.getElementById('result-continue').addEventListener('click', () => { document.getElementById('result-overlay').style.display = 'none'; });
        
        window.addEventListener('click', (e) => {
            const modals = document.querySelectorAll('.modal');
            modals.forEach(modal => {
                if (e.target === modal) modal.style.display = 'none';
            });
        });
    }

    restartGame() {
        this.cards = this.createCards();
        this.playerHand = [];
        this.enemyHand = [];
        this.playerCharacters = [];
        this.enemyCharacters = [];
        this.graveyard = [];
        this.playerEnergy = 5;
        this.enemyEnergy = 3;
        this.currentTurn = 'player';
        this.gamePhase = 'summon';
        this.selectedCard = null;
        this.selectedCharacter = null;
        this.gameOver = false;
        this.selectedEditCard = null;
        this.resources = { gold: 0, wood: 0, iron: 0 };
        this.enemyResources = { gold: 0, wood: 0, iron: 0 };
        this.playerScore = 0;
        this.enemyScore = 0;
        this.currentChallenge = null;
        this.challengeActive = false;
        this.turnCount = 1;
        this.battleLog = [];
        
        document.getElementById('end-turn-btn').disabled = false;
        document.getElementById('draw-btn').disabled = false;
        document.getElementById('graveyard').innerHTML = '<span>墓地: 0</span>';
        
        this.initGame();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Game();
});
