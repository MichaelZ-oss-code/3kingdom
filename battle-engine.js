/**
 * BattleEngine - 战斗引擎
 * 职责：处理所有战斗相关的逻辑
 * 依赖：GameState 用于读写数据
 */
class BattleEngine {
    constructor(gameState) {
        this.state = gameState;
    }

    /**
     * 生成临时敌人（当敌方没有角色时）
     */
    generateTempEnemy(cards) {
        const template = cards[Math.floor(Math.random() * cards.length)];
        return {
            ...template,
            health: template.attack + 2,
            armor: 0
        };
    }

    /**
     * 计算武力挑战的结果
     */
    resolveStrengthChallenge(playerChar, enemyChar) {
        const playerPower = playerChar.strength + playerChar.soldiers * 0.3 + playerChar.attack * 5;
        const enemyPower = enemyChar.strength + enemyChar.soldiers * 0.3 + enemyChar.attack * 5;
        const strengthDiff = Math.abs(playerPower - enemyPower);
        const duelChance = Math.min(0.35, strengthDiff * 0.003);

        if (Math.random() < duelChance) {
            if (playerChar.strength > enemyChar.strength) {
                return {
                    result: 'win',
                    text: `单挑获胜！${playerChar.name} 击败 ${enemyChar.name}！`,
                    sound: 'duel',
                    enemyDamage: null,
                    playerDamage: null
                };
            } else {
                return {
                    result: 'loss',
                    text: `单挑失败！${playerChar.name} 被击败！`,
                    sound: 'lose',
                    enemyDamage: null,
                    playerDamage: Infinity // 标记角色应被击败
                };
            }
        } else if (playerPower > enemyPower) {
            const damage = Math.floor((playerPower - enemyPower) / 15) + 1;
            return {
                result: 'win',
                text: `武力胜利！${playerChar.name} 造成 ${damage} 伤害`,
                sound: 'attack',
                enemyDamage: damage,
                playerDamage: 0
            };
        } else if (playerPower < enemyPower) {
            const damage = Math.floor((enemyPower - playerPower) / 15) + 1;
            return {
                result: 'loss',
                text: `武力不足！${playerChar.name} 受到 ${damage} 伤害`,
                sound: 'attack',
                enemyDamage: 0,
                playerDamage: damage
            };
        } else {
            return {
                result: 'draw',
                text: '势均力敌！',
                sound: 'click',
                enemyDamage: 0,
                playerDamage: 0
            };
        }
    }

    /**
     * 计算智力挑战的结果
     */
    resolveIntelligenceChallenge(playerChar, enemyChar) {
        const playerPower = playerChar.intelligence + playerChar.leadership * 0.5;
        const enemyPower = enemyChar.intelligence + enemyChar.leadership * 0.5;
        const winChance = Math.min(Math.max((playerPower - enemyPower + 30) / 100, 0), 1);

        if (Math.random() < winChance) {
            const damage = Math.floor((playerChar.intelligence - enemyChar.intelligence * 0.6) / 8) + 2;
            return {
                result: 'win',
                text: `智胜！${playerChar.name} 造成 ${Math.max(1, damage)} 伤害`,
                sound: 'attack',
                enemyDamage: Math.max(1, damage),
                playerDamage: 0
            };
        } else {
            const damage = Math.floor((enemyChar.intelligence - playerChar.intelligence * 0.6) / 10) + 1;
            return {
                result: 'loss',
                text: `智低！${playerChar.name} 受到 ${Math.max(1, damage)} 伤害`,
                sound: 'attack',
                enemyDamage: 0,
                playerDamage: Math.max(1, damage)
            };
        }
    }

    /**
     * 计算政治挑战的结果
     */
    resolvePoliticsChallenge(playerChar, enemyChar) {
        const playerPower = playerChar.politics + playerChar.charisma;
        const enemyPower = enemyChar.politics + enemyChar.charisma;
        const winChance = Math.min(Math.max(0.4 + (playerPower - enemyPower) / 200, 0), 1);

        if (Math.random() < winChance) {
            const goldGain = Math.floor(Math.random() * 6) + 4;
            const woodGain = Math.floor(Math.random() * 4) + 2;
            const ironGain = Math.floor(Math.random() * 3) + 1;
            const damage = Math.floor((playerChar.charisma - enemyChar.politics * 0.4) / 18) + 1;

            return {
                result: 'win',
                text: `政治胜利！获得 💰${goldGain} 🪵${woodGain} ⚙️${ironGain}`,
                sound: 'resource',
                enemyDamage: Math.max(1, damage),
                playerDamage: 0,
                resources: { gold: goldGain, wood: woodGain, iron: ironGain }
            };
        } else {
            const goldLoss = Math.min(this.state.player.resources.gold, Math.floor(Math.random() * 4) + 2);
            const damage = Math.floor((enemyChar.charisma - playerChar.politics * 0.4) / 18) + 1;

            return {
                result: 'loss',
                text: `政治失败！损失 💰${goldLoss}，${playerChar.name} 受到 ${Math.max(1, damage)} 伤害`,
                sound: 'resource',
                enemyDamage: 0,
                playerDamage: Math.max(1, damage),
                resourceLoss: { gold: goldLoss, wood: 0, iron: 0 }
            };
        }
    }

    /**
     * 解决挑战 - 主入口
     */
    resolveChallenge(playerCharIndex, challengeType, allCards) {
        const playerChars = this.state.getPlayerCharacters();
        const enemyChars = this.state.getEnemyCharacters();
        
        if (!playerChars[playerCharIndex]) return null;

        const playerChar = playerChars[playerCharIndex];
        const enemyChar = enemyChars[Math.floor(Math.random() * enemyChars.length)] || 
                         this.generateTempEnemy(allCards);

        let challengeResult;

        switch (challengeType) {
            case 'strength':
                challengeResult = this.resolveStrengthChallenge(playerChar, enemyChar);
                break;
            case 'intelligence':
                challengeResult = this.resolveIntelligenceChallenge(playerChar, enemyChar);
                break;
            case 'politics':
                challengeResult = this.resolvePoliticsChallenge(playerChar, enemyChar);
                break;
            default:
                challengeResult = { result: 'draw', text: '挑战中止', sound: 'click' };
        }

        // 应用伤害
        if (challengeResult.playerDamage !== undefined && challengeResult.playerDamage !== null) {
            if (challengeResult.playerDamage === Infinity) {
                // 角色被击败
                this.killCharacter(playerCharIndex, 'player');
            } else if (challengeResult.playerDamage > 0) {
                playerChar.health -= challengeResult.playerDamage;
                if (playerChar.health <= 0) {
                    this.killCharacter(playerCharIndex, 'player');
                }
            }
        }

        if (challengeResult.enemyDamage !== undefined && challengeResult.enemyDamage !== null && challengeResult.enemyDamage > 0) {
            enemyChar.health -= challengeResult.enemyDamage;
            if (enemyChar.health <= 0) {
                this.killEnemy(enemyChar);
            }
        }

        // 处理资源
        if (challengeResult.resources) {
            this.state.addPlayerResources(
                challengeResult.resources.gold,
                challengeResult.resources.wood,
                challengeResult.resources.iron
            );
        }
        if (challengeResult.resourceLoss) {
            this.state.subtractPlayerResources(
                challengeResult.resourceLoss.gold,
                challengeResult.resourceLoss.wood,
                challengeResult.resourceLoss.iron
            );
        }

        // 更新分数
        if (challengeResult.result === 'win') {
            this.state.addPlayerScore();
        } else if (challengeResult.result === 'loss') {
            this.state.addEnemyScore();
        }

        return challengeResult;
    }

    /**
     * 击杀敌方角色
     */
    killEnemy(target) {
        const enemies = this.state.getEnemyCharacters();
        if (enemies.length > 0) {
            let char;
            if (target) {
                const index = enemies.indexOf(target);
                if (index >= 0) {
                    char = this.state.removeEnemyCharacter(index);
                }
            }
            if (!char) {
                char = enemies.pop();
            }
            if (char) {
                this.state.addToGraveyard(char);
            }
        }
    }

    /**
     * 击杀玩家角色
     */
    killCharacter(index, owner) {
        let character;
        if (owner === 'player') {
            character = this.state.removePlayerCharacter(index);
        } else {
            character = this.state.removeEnemyCharacter(index);
        }
        if (character) {
            this.state.addToGraveyard(character);
            this.state.addLog(`${character.name} 被击败！`);
        }
    }

    /**
     * 生成随机挑战
     */
    generateRandomChallenge() {
        const types = ['strength', 'intelligence', 'politics'];
        return types[Math.floor(Math.random() * types.length)];
    }
}
