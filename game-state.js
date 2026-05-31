/**
 * GameState - 游戏状态管理器
 * 职责：管理所有游戏状态变量
 * 不处理逻辑，只存储和读取数据
 */
class GameState {
    constructor() {
        this.initializeState();
    }

    initializeState() {
        // 卡牌相关
        this.allCards = [];
        this.deck = [];
        this.graveyard = [];
        
        // 玩家状态
        this.player = {
            hand: [],
            characters: [],
            energy: 5,
            maxEnergy: 5,
            resources: { gold: 0, wood: 0, iron: 0 },
            score: 0
        };

        // 敌方状态
        this.enemy = {
            hand: [],
            characters: [],
            energy: 3,
            maxEnergy: 5,
            resources: { gold: 0, wood: 0, iron: 0 },
            score: 0
        };

        // 游戏流程状态
        this.turn = {
            count: 1,
            current: 'player', // 'player' or 'enemy'
            phase: 'summon'    // 'summon', 'challenge', 'battle', 'end'
        };

        // 挑战状态
        this.challenge = {
            active: false,
            type: null,  // 'strength', 'intelligence', 'politics'
            selectedCharacterIndex: null
        };

        // UI相关
        this.ui = {
            selectedCard: null,
            selectedCharacter: null,
            gameOver: false,
            selectedEditCard: null
        };

        // 战斗日志
        this.battleLog = [];

        // 音频状态
        this.audio = {
            context: null,
            enabled: true
        };
    }

    // ===== 玩家操作 =====
    addPlayerHand(card) {
        this.player.hand.push(card);
    }

    removePlayerHand(index) {
        return this.player.hand.splice(index, 1)[0];
    }

    getPlayerHand() {
        return this.player.hand;
    }

    addPlayerCharacter(character) {
        this.player.characters.push(character);
    }

    removePlayerCharacter(index) {
        return this.player.characters.splice(index, 1)[0];
    }

    getPlayerCharacters() {
        return this.player.characters;
    }

    // ===== 敌方操作 =====
    addEnemyHand(card) {
        this.enemy.hand.push(card);
    }

    removeEnemyHand(index) {
        return this.enemy.hand.splice(index, 1)[0];
    }

    getEnemyHand() {
        return this.enemy.hand;
    }

    addEnemyCharacter(character) {
        this.enemy.characters.push(character);
    }

    removeEnemyCharacter(index) {
        return this.enemy.characters.splice(index, 1)[0];
    }

    getEnemyCharacters() {
        return this.enemy.characters;
    }

    // ===== 能量管理 =====
    consumePlayerEnergy(amount) {
        this.player.energy = Math.max(0, this.player.energy - amount);
    }

    addPlayerEnergy(amount) {
        this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + amount);
    }

    resetPlayerEnergy() {
        this.player.energy = this.player.maxEnergy;
    }

    getPlayerEnergy() {
        return this.player.energy;
    }

    setEnemyEnergy(value) {
        this.enemy.energy = Math.min(this.enemy.maxEnergy, Math.max(0, value));
    }

    getEnemyEnergy() {
        return this.enemy.energy;
    }

    // ===== 资源管理 =====
    addPlayerResources(gold, wood, iron) {
        this.player.resources.gold += gold;
        this.player.resources.wood += wood;
        this.player.resources.iron += iron;
    }

    subtractPlayerResources(gold, wood, iron) {
        this.player.resources.gold = Math.max(0, this.player.resources.gold - gold);
        this.player.resources.wood = Math.max(0, this.player.resources.wood - wood);
        this.player.resources.iron = Math.max(0, this.player.resources.iron - iron);
    }

    // ===== 回合管理 =====
    switchTurn() {
        this.turn.current = this.turn.current === 'player' ? 'enemy' : 'player';
    }

    nextTurn() {
        this.turn.count++;
    }

    setPhase(phase) {
        this.turn.phase = phase;
    }

    getCurrentTurn() {
        return this.turn.current;
    }

    getTurnCount() {
        return this.turn.count;
    }

    getPhase() {
        return this.turn.phase;
    }

    // ===== 挑战状态 =====
    activateChallenge(type) {
        this.challenge.active = true;
        this.challenge.type = type;
    }

    deactivateChallenge() {
        this.challenge.active = false;
        this.challenge.type = null;
        this.challenge.selectedCharacterIndex = null;
    }

    isChallengeActive() {
        return this.challenge.active;
    }

    getChallengeType() {
        return this.challenge.type;
    }

    selectCharacterForChallenge(index) {
        this.challenge.selectedCharacterIndex = index;
    }

    getSelectedCharacterForChallenge() {
        return this.challenge.selectedCharacterIndex;
    }

    // ===== 分数管理 =====
    addPlayerScore(points = 1) {
        this.player.score += points;
    }

    addEnemyScore(points = 1) {
        this.enemy.score += points;
    }

    getPlayerScore() {
        return this.player.score;
    }

    getEnemyScore() {
        return this.enemy.score;
    }

    // ===== 墓地管理 =====
    addToGraveyard(character) {
        this.graveyard.push(character);
    }

    getGraveyardCount() {
        return this.graveyard.length;
    }

    clearGraveyard() {
        this.graveyard = [];
    }

    // ===== 战斗日志 =====
    addLog(message) {
        this.battleLog.unshift(`[第${this.turn.count}回合] ${message}`);
        if (this.battleLog.length > 50) {
            this.battleLog.pop();
        }
    }

    getLogs() {
        return this.battleLog;
    }

    // ===== 游戏结束检查 =====
    setGameOver(state) {
        this.ui.gameOver = state;
    }

    isGameOver() {
        return this.ui.gameOver;
    }

    // ===== 复位 =====
    reset() {
        this.initializeState();
    }
}
