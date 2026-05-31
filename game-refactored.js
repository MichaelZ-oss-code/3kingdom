/**
 * Game - 游戏主类（重构版）
 * 职责：协调各模块，处理流程控制和渲染
 */
class Game {
    constructor() {
        // 初始化模块
        this.state = new GameState();
        this.battleEngine = new BattleEngine(this.state);
        
        // 初始化游戏
        this.initGame();
    }

    initGame() {
        this.state.allCards = this.createCards();
        this.shuffleDeck();
        this.dealInitialCards();
        this.initSound();
        this.render();
        this.bindEvents();
        this.showMessage('游戏开始！第1回合开始，请召唤武将');
    }

    // ===== 卡牌创建 =====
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

    shuffleDeck() {
        const cards = this.state.allCards;
        for (let i = cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cards[i], cards[j]] = [cards[j], cards[i]];
        }
        this.state.deck = [...cards];
    }

    dealInitialCards() {
        for (let i = 0; i < 4; i++) {
            this.state.addPlayerHand(this.drawCard());
            this.state.addEnemyHand(this.drawCard());
        }
    }

    drawCard() {
        if (this.state.deck.length === 0) {
            this.state.deck = [...this.state.allCards];
            this.shuffleDeck();
        }
        return this.state.deck.pop();
    }

    // ===== 音频系统 =====
    initSound() {
        try {
            this.state.audio.context = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            this.state.audio.enabled = false;
        }
    }

    playSound(type) {
        if (!this.state.audio.enabled || !this.state.audio.context) return;
        if (this.state.audio.context.state === 'suspended') {
            this.state.audio.context.resume();
        }
        const ctx = this.state.audio.context;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        const now = ctx.currentTime;

        const soundConfigs = {
            'summon': { type: 'sine', freq: [523, 659, 784], times: [0, 0.1, 0.2], gain: 0.3, duration: 0.3 },
            'attack': { type: 'sawtooth', freq: 200, freqEnd: 80, gain: 0.2, duration: 0.15 },
            'win': { type: 'sine', freq: [523, 659, 784, 1047], times: [0, 0.15, 0.3, 0.45], gain: 0.3, duration: 0.6 },
            'lose': { type: 'sine', freq: [392, 330, 262], times: [0, 0.2, 0.4], gain: 0.3, duration: 0.6 },
            'draw': { type: 'triangle', freq: 440, freqEnd: 550, gain: 0.2, duration: 0.15 },
            'click': { type: 'sine', freq: 800, gain: 0.1, duration: 0.05 },
            'duel': { type: 'square', freq: [150, 200, 150, 200], times: [0, 0.1, 0.2, 0.3], gain: 0.15, duration: 0.4 },
            'resource': { type: 'sine', freq: 880, freqEnd: 1100, gain: 0.2, duration: 0.2 }
        };

        const config = soundConfigs[type] || soundConfigs.click;
        osc.type = config.type;

        if (Array.isArray(config.freq)) {
            config.freq.forEach((f, i) => {
                osc.frequency.setValueAtTime(f, now + config.times[i]);
            });
        } else {
            osc.frequency.setValueAtTime(config.freq, now);
            if (config.freqEnd) {
                osc.frequency.exponentialRampToValueAtTime(config.freqEnd, now + config.duration);
            }
        }

        gain.gain.setValueAtTime(config.gain, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + config.duration);
        osc.start(now);
        osc.stop(now + config.duration);
    }

    // ===== 卡牌召唤 =====
    selectCard(index) {
        const turn = this.state.getCurrentTurn();
        const phase = this.state.getPhase();

        if (turn !== 'player' || phase !== 'summon') {
            this.showMessage('等待召唤阶段...');
            return;
        }

        const playerHand = this.state.getPlayerHand();
        const card = playerHand[index];
        const playerChars = this.state.getPlayerCharacters();

        if (playerChars.length >= 3) {
            this.showMessage('战场已满！');
            return;
        }

        if (card.cost > this.state.getPlayerEnergy()) {
            this.showMessage('能量不足，无法召唤！');
            return;
        }

        this.state.consumePlayerEnergy(card.cost);
        this.state.removePlayerHand(index);
        const character = { ...card, armor: 0, owner: 'player' };
        this.state.addPlayerCharacter(character);
        this.triggerSkill(character, 'summon');
        this.playSound('summon');
        this.state.addLog(`召唤 ${character.name}！`);
        this.showMessage(`召唤 ${character.name}！`);
        this.render();
    }

    triggerSkill(character, triggerType) {
        if (character.skillType !== triggerType) return;

        switch (character.skill) {
            case '仁德':
                if (character.owner === 'player') {
                    this.state.addPlayerEnergy(1);
                    this.showMessage(`${character.name} 仁德+1能量`);
                }
                break;
            case '突袭':
                if (this.state.getEnemyHand().length > 0 && character.owner === 'player') {
                    const idx = Math.floor(Math.random() * this.state.getEnemyHand().length);
                    const stolenCard = this.state.removeEnemyHand(idx);
                    this.state.addPlayerHand(stolenCard);
                    this.showMessage(`${character.name} 突袭偷牌`);
                }
                break;
        }
    }

    // ===== 战斗系统 =====
    selectCharacterForChallenge(index) {
        if (!this.state.isChallengeActive() || this.state.getCurrentTurn() !== 'player') return;

        this.state.selectCharacterForChallenge(index);
        this.render();
        this.resolveChallenge(index);
    }

    resolveChallenge(charIndex) {
        const playerChars = this.state.getPlayerCharacters();
        if (!playerChars[charIndex]) return;

        const challengeType = this.state.getChallengeType();
        const result = this.battleEngine.resolveChallenge(charIndex, challengeType, this.state.allCards);

        if (!result) return;

        this.playSound(result.sound);
        this.showChallengeResult(result.result, result.text);
        this.state.deactivateChallenge();
        this.state.setPhase('summon');
        this.render();

        // 自动进入下一回合
        setTimeout(() => {
            document.getElementById('result-overlay').style.display = 'none';
            this.endRound();
        }, 1500);
    }

    showChallengeResult(result, text) {
        const overlay = document.getElementById('result-overlay');
        const title = document.getElementById('result-title');
        const resultText = document.getElementById('result-text');

        title.textContent = result === 'win' ? '🎉 挑战胜利！' : result === 'loss' ? '😢 挑战失败' : '🤝 平局';
        title.style.color = result === 'win' ? '#4ade80' : result === 'loss' ? '#ef4444' : '#ffd700';
        resultText.innerHTML = `<div class="${result === 'win' ? 'result-win' : result === 'loss' ? 'result-loss' : ''}">${text}</div>`;

        overlay.style.display = 'flex';
    }

    // ===== 回合管理 =====
    endTurn() {
        if (this.state.getCurrentTurn() !== 'player') return;

        this.state.switchTurn();
        this.state.setPhase('battle');
        this.state.setEnemyEnergy(this.state.enemy.maxEnergy);

        document.getElementById('end-turn-btn').disabled = true;
        document.getElementById('draw-btn').disabled = true;

        this.showMessage('敌方正在部署...');
        this.enemyAutoSummon();
        this.render();
    }

    enemyAutoSummon() {
        let remainingEnergy = this.state.getEnemyEnergy();
        let hasSummoned = false;
        const enemyHand = this.state.getEnemyHand();
        const enemyChars = this.state.getEnemyCharacters();

        for (let i = 0; i < enemyHand.length && enemyChars.length < 3;) {
            const card = enemyHand[i];
            if (card.cost <= remainingEnergy) {
                remainingEnergy -= card.cost;
                this.state.addEnemyCharacter({ ...card, armor: 0, owner: 'enemy' });
                this.state.removeEnemyHand(i);
                hasSummoned = true;
            } else {
                i++;
            }
        }

        this.state.setEnemyEnergy(remainingEnergy);

        if (!hasSummoned && enemyChars.length === 0 && enemyHand.length > 0) {
            this.showMessage('敌方暂时无法召唤武将');
        }

        setTimeout(() => this.startAutoBattle(), 800);
        this.render();
    }

    startAutoBattle() {
        const playerChars = this.state.getPlayerCharacters();
        const enemyChars = this.state.getEnemyCharacters();

        if (playerChars.length === 0) {
            this.state.deactivateChallenge();
            this.showMessage('当前无法发起挑战，回合直接结束');
            setTimeout(() => this.endRound(), 1000);
            return;
        }

        if (enemyChars.length === 0) {
            this.showMessage('敌方未召唤武将，仍可进行挑战');
        }

        this.state.switchTurn();
        this.state.setPhase('challenge');
        
        const challengeType = this.battleEngine.generateRandomChallenge();
        this.state.activateChallenge(challengeType);
        this.updateChallengeDisplay();
        this.showMessage(`挑战类型: ${challengeType}`);
        this.render();
    }

    endRound() {
        this.showMessage('回合结束');
        const playerChars = this.state.getPlayerCharacters();
        const enemyChars = this.state.getEnemyCharacters();

        playerChars.forEach(c => this.state.addToGraveyard(c));
        enemyChars.forEach(c => this.state.addToGraveyard(c));
        this.state.player.characters = [];
        this.state.enemy.characters = [];

        document.getElementById('graveyard').innerHTML = `<span>墓地: ${this.state.getGraveyardCount()}</span>`;

        this.checkGameOver();
        if (!this.state.isGameOver()) {
            setTimeout(() => this.startPlayerTurn(), 1000);
        }
    }

    startPlayerTurn() {
        this.state.nextTurn();
        this.state.switchTurn();
        this.state.setPhase('summon');
        this.state.deactivateChallenge();
        this.state.resetPlayerEnergy();

        document.getElementById('end-turn-btn').disabled = false;
        document.getElementById('draw-btn').disabled = false;

        if (this.state.getPlayerHand().length < 7) {
            this.state.addPlayerHand(this.drawCard());
        }
        if (this.state.getEnemyHand().length < 7) {
            this.state.addEnemyHand(this.drawCard());
        }

        const turnCount = this.state.getTurnCount();
        this.showMessage(`第${turnCount}回合开始！请召唤武将`);
        this.checkGameOver();
        this.render();
    }

    checkGameOver() {
        const playerHand = this.state.getPlayerHand();
        const playerChars = this.state.getPlayerCharacters();
        const enemyHand = this.state.getEnemyHand();
        const enemyChars = this.state.getEnemyCharacters();

        if (enemyChars.length === 0 && enemyHand.length === 0) {
            this.state.setGameOver(true);
            this.playSound('win');
            this.showMessage('🎉 胜利！');
            document.getElementById('end-turn-btn').disabled = true;
        } else if (playerChars.length === 0 && playerHand.length === 0) {
            this.state.setGameOver(true);
            this.playSound('lose');
            this.showMessage('💀 失败！');
            document.getElementById('end-turn-btn').disabled = true;
        }
    }

    drawCardBtn() {
        if (this.state.getCurrentTurn() !== 'player' || this.state.getPlayerHand().length >= 7) {
            this.showMessage('无法抽牌！');
            return;
        }
        this.state.addPlayerHand(this.drawCard());
        this.playSound('draw');
        this.showMessage('抽牌成功！');
        this.render();
    }

    skipChallenge() {
        this.state.addEnemyScore();
        this.showMessage('😢 跳过挑战，敌方获得本轮胜利！');
        this.playSound('lose');
        this.state.deactivateChallenge();
        this.state.getPlayerCharacters().forEach(c => this.state.addToGraveyard(c));
        this.state.getEnemyCharacters().forEach(c => this.state.addToGraveyard(c));
        this.state.player.characters = [];
        this.state.enemy.characters = [];
        document.getElementById('graveyard').innerHTML = `<span>墓地: ${this.state.getGraveyardCount()}</span>`;
        this.render();
        setTimeout(() => this.startPlayerTurn(), 1000);
    }

    // ===== 渲染系统 =====
    render() {
        this.renderPlayerHand();
        this.renderEnemyHand();
        this.renderPlayerCharacters();
        this.renderEnemyCharacters();
        this.updateTurnIndicator();
        this.updateEnergyDisplay();
        this.updateResourcesDisplay();
        this.updateChallengeDisplay();
        this.updateScoreDisplay();
    }

    renderPlayerHand() {
        const handArea = document.getElementById('player-hand');
        handArea.innerHTML = '';
        this.state.getPlayerHand().forEach((card, index) => {
            const cardElement = document.createElement('div');
            cardElement.className = `hand-card ${card.cost <= this.state.getPlayerEnergy() ? 'can-summon' : ''}`;
            cardElement.dataset.index = index;
            cardElement.innerHTML = `<div class="stat-cost">${card.cost}</div><div class="character-name">${card.name}</div><div class="character-stats"><span class="stat-attack">⚔${card.attack}</span><span class="stat-health">❤${card.health}</span></div>`;
            cardElement.addEventListener('click', () => this.selectCard(index));
            handArea.appendChild(cardElement);
        });
    }

    renderEnemyHand() {
        const handArea = document.getElementById('enemy-hand');
        handArea.innerHTML = '';
        for (let i = 0; i < this.state.getEnemyHand().length; i++) {
            const cardPlaceholder = document.createElement('div');
            cardPlaceholder.className = 'card-placeholder';
            cardPlaceholder.textContent = '?';
            handArea.appendChild(cardPlaceholder);
        }
    }

    renderPlayerCharacters() {
        const slots = document.getElementById('player-characters');
        slots.innerHTML = '';
        this.state.getPlayerCharacters().forEach((char, index) => {
            const charElement = document.createElement('div');
            charElement.className = `character-card player-character ${this.state.challenge.selectedCharacterIndex === index ? 'selected' : ''}`;
            charElement.dataset.index = index;
            charElement.innerHTML = `<div class="stat-cost">${char.cost}</div><div class="character-name">${char.name}</div><div class="character-stats"><span class="stat-attack">⚔${char.attack}</span><span class="stat-health">❤${char.health}</span></div>${char.armor > 0 ? `<div class="stat-armor">🛡${char.armor}</div>` : ''}`;
            charElement.addEventListener('click', () => this.selectCharacterForChallenge(index));
            slots.appendChild(charElement);
        });
    }

    renderEnemyCharacters() {
        const slots = document.getElementById('enemy-characters');
        slots.innerHTML = '';
        this.state.getEnemyCharacters().forEach((char) => {
            const charElement = document.createElement('div');
            charElement.className = 'character-card enemy-character';
            charElement.innerHTML = `<div class="stat-cost">${char.cost}</div><div class="character-name">${char.name}</div><div class="character-stats"><span class="stat-attack">⚔${char.attack}</span><span class="stat-health">❤${char.health}</span></div>${char.armor > 0 ? `<div class="stat-armor">🛡${char.armor}</div>` : ''}`;
            slots.appendChild(charElement);
        });
    }

    updateTurnIndicator() {
        document.getElementById('round-indicator').textContent = `第${this.state.getTurnCount()}回合`;
        document.getElementById('turn-indicator').textContent = `回合: ${this.state.getCurrentTurn() === 'player' ? '玩家' : '敌方'}`;
        document.getElementById('phase-indicator').textContent = `阶段: ${this.getPhaseText()}`;
    }

    getPhaseText() {
        const phases = {
            'challenge': '挑战',
            'summon': '召唤',
            'main': '主阶段',
            'end': '结束',
            'battle': '准备'
        };
        return phases[this.state.getPhase()] || '准备';
    }

    updateEnergyDisplay() {
        const playerEnergy = this.state.getPlayerEnergy();
        const maxEnergy = this.state.player.maxEnergy;
        const enemyEnergy = this.state.getEnemyEnergy();
        const enemyMaxEnergy = this.state.enemy.maxEnergy;

        document.querySelector('.player-energy span').textContent = `⚡${playerEnergy}/${maxEnergy}`;
        document.querySelector('.enemy-energy span').textContent = `⚡${enemyEnergy}/${enemyMaxEnergy}`;
    }

    updateResourcesDisplay() {
        const playerRes = this.state.player.resources;
        const enemyRes = this.state.enemy.resources;

        document.getElementById('gold-count').textContent = playerRes.gold;
        document.getElementById('wood-count').textContent = playerRes.wood;
        document.getElementById('iron-count').textContent = playerRes.iron;
        document.getElementById('enemy-gold-top').textContent = enemyRes.gold;
        document.getElementById('enemy-wood-top').textContent = enemyRes.wood;
        document.getElementById('enemy-iron-top').textContent = enemyRes.iron;
    }

    updateScoreDisplay() {
        document.getElementById('player-score').textContent = this.state.getPlayerScore();
        document.getElementById('enemy-score').textContent = this.state.getEnemyScore();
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
        const challengeType = this.state.getChallengeType();
        const info = challengeTexts[challengeType] || challengeTexts.strength;
        typeEl.textContent = info.name;
        typeEl.className = `challenge-type ${challengeType}`;
        descEl.textContent = info.desc;
        hintEl.textContent = info.hint;
    }

    // ===== 编辑卡牌 =====
    openEditor() {
        const modal = document.getElementById('editor-modal');
        const grid = document.getElementById('editor-grid');
        grid.innerHTML = '';
        this.state.allCards.forEach((card, index) => {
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
        this.state.ui.selectedEditCard = index;
        document.querySelectorAll('.editor-card').forEach((card, i) => card.classList.toggle('selected', i === index));
        const card = this.state.allCards[index];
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
        if (this.state.ui.selectedEditCard === null) return;
        const card = this.state.allCards[this.state.ui.selectedEditCard];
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

    // ===== 战斗日志 =====
    openBattleLog() {
        const modal = document.getElementById('battle-log-modal');
        const content = document.getElementById('battle-log-content');
        content.innerHTML = '';
        const logs = this.state.getLogs();
        if (logs.length === 0) {
            content.innerHTML = '<div style="color: #666; text-align: center;">暂无战斗记录</div>';
        } else {
            logs.forEach((log, index) => {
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

    // ===== 消息显示 =====
    showMessage(message) {
        const messageBox = document.getElementById('message-box');
        messageBox.textContent = message;
        messageBox.style.display = 'block';
        this.state.addLog(message);
        setTimeout(() => { messageBox.style.display = 'none'; }, 1500);
    }

    // ===== 事件绑定 =====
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

    // ===== 游戏重启 =====
    restartGame() {
        this.state.reset();
        this.state.allCards = this.createCards();
        this.shuffleDeck();
        this.dealInitialCards();
        document.getElementById('end-turn-btn').disabled = false;
        document.getElementById('draw-btn').disabled = false;
        document.getElementById('graveyard').innerHTML = '<span>墓地: 0</span>';
        this.initGame();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Game();
});
