// --- Gestionnaire de scores ---
export class ScoreManager {
    constructor() {
        this.scores = [];
        this.loadScores();
    }

    loadScores() {
        try {
            const savedScores = localStorage.getItem('rythmeClicScores');
            this.scores = savedScores ? JSON.parse(savedScores) : [];
            console.log('📊 Scores chargés:', this.scores.length, 'scores');
        } catch (error) {
            console.error('❌ Erreur lors du chargement des scores:', error);
            this.scores = [];
        }
    }

    saveScores() {
        try {
            localStorage.setItem('rythmeClicScores', JSON.stringify(this.scores));
            console.log('💾 Scores sauvegardés:', this.scores.length, 'scores');
        } catch (error) {
            console.error('❌ Erreur lors de la sauvegarde des scores:', error);
        }
    }

    createScoreKey(scoreData) {
        const { rhythm, speed, shots, date } = scoreData;
        return `${rhythm}_${speed}_${shots}_${date}`;
    }

    addScore(scoreData) {
        const scoreKey = this.createScoreKey(scoreData);
        
        // Vérifier si le score existe déjà
        const existingIndex = this.scores.findIndex(score => 
            this.createScoreKey(score) === scoreKey
        );
        
        if (existingIndex !== -1) {
            // Mettre à jour le score existant si meilleur
            if (scoreData.average < this.scores[existingIndex].average) {
                this.scores[existingIndex] = scoreData;
                console.log('🔄 Score mis à jour:', scoreKey);
            } else {
                console.log('ℹ️ Score existant meilleur, ignoré:', scoreKey);
            }
        } else {
            // Ajouter le nouveau score
            this.scores.push(scoreData);
            console.log('➕ Nouveau score ajouté:', scoreKey);
        }
        
        // Trier par moyenne (meilleur en premier)
        this.scores.sort((a, b) => a.average - b.average);
        
        // Limiter à 100 scores maximum
        if (this.scores.length > 100) {
            this.scores = this.scores.slice(0, 100);
            console.log('📏 Scores limités à 100');
        }
        
        this.saveScores();
        return scoreData;
    }

    getScoresRecents(limit = 10) {
        return this.scores.slice(0, limit);
    }

    getMeilleurScore() {
        if (this.scores.length === 0) {
            return null;
        }
        return this.scores[0]; // Déjà trié par moyenne
    }

    getStatistiques() {
        if (this.scores.length === 0) {
            return {
                total: 0,
                moyenne: 0,
                meilleur: 0,
                pire: 0
            };
        }
        
        const moyennes = this.scores.map(score => score.average);
        const total = this.scores.length;
        const moyenne = moyennes.reduce((sum, val) => sum + val, 0) / total;
        const meilleur = Math.min(...moyennes);
        const pire = Math.max(...moyennes);
        
        return {
            total,
            moyenne: Math.round(moyenne * 100) / 100,
            meilleur: Math.round(meilleur * 100) / 100,
            pire: Math.round(pire * 100) / 100
        };
    }

    clearScores() {
        this.scores = [];
        this.saveScores();
        console.log('🗑️ Tous les scores supprimés');
    }

    cleanupScores() {
        const now = Date.now();
        const oneMonthAgo = now - (30 * 24 * 60 * 60 * 1000);
        
        const initialCount = this.scores.length;
        this.scores = this.scores.filter(score => {
            const scoreDate = new Date(score.date).getTime();
            return scoreDate > oneMonthAgo;
        });
        
        const removedCount = initialCount - this.scores.length;
        if (removedCount > 0) {
            console.log(`🧹 ${removedCount} scores anciens supprimés`);
            this.saveScores();
        }
    }
}

// Instance globale
export const scoreManager = new ScoreManager();

// Fonctions utilitaires pour compatibilité
export function fixExistingScores() {
    console.log('🔧 Vérification et correction des scores existants...');
    
    try {
        const savedScores = localStorage.getItem('rythmeClicScores');
        if (!savedScores) {
            console.log('ℹ️ Aucun score à corriger');
            return;
        }
        
        const scores = JSON.parse(savedScores);
        let corrected = 0;
        
        const correctedScores = scores.map(score => {
            // Ajouter des champs manquants
            if (!score.date) {
                score.date = new Date().toISOString();
                corrected++;
            }
            if (!score.rhythm) {
                score.rhythm = 'default';
                corrected++;
            }
            if (!score.speed) {
                score.speed = 60;
                corrected++;
            }
            if (!score.shots) {
                score.shots = 10;
                corrected++;
            }
            if (!score.average) {
                score.average = score.moyenne || 0;
                corrected++;
            }
            
            return score;
        });
        
        if (corrected > 0) {
            localStorage.setItem('rythmeClicScores', JSON.stringify(correctedScores));
            console.log(`✅ ${corrected} scores corrigés`);
        } else {
            console.log('✅ Aucune correction nécessaire');
        }
        
    } catch (error) {
        console.error('❌ Erreur lors de la correction des scores:', error);
    }
}

export function testScoreSystem() {
    console.log('🧪 Test du système de scores...');
    
    // Test d'ajout de score
    const testScore = {
        rhythm: 'test',
        speed: 60,
        shots: 10,
        average: 50.5,
        date: new Date().toISOString(),
        details: {
            delays: [45, 52, 48, 55],
            hits: 4,
            total: 10
        }
    };
    
    const addedScore = scoreManager.addScore(testScore);
    console.log('✅ Score de test ajouté:', addedScore);
    
    // Test de récupération
    const recentScores = scoreManager.getScoresRecents(5);
    console.log('📊 5 scores récents:', recentScores);
    
    const meilleurScore = scoreManager.getMeilleurScore();
    console.log('🏆 Meilleur score:', meilleurScore);
    
    const stats = scoreManager.getStatistiques();
    console.log('📈 Statistiques:', stats);
    
    console.log('✅ Tests du système de scores terminés');
}