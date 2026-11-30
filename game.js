/**
 * Neon Gravity Dash - Enhanced Game Engine (v3.0 - 10/10 Master Edition)
 * YouTube Playables Release
 * 
 * 10/10 Aesthetic & Gameplay Highlights:
 * 1. Authentic Retro Synthwave Outrun Sun with horizontal slice cutouts & radiant corona (No more dull circles!)
 * 2. 3D Perspective Road Grid on ceiling & floor with dynamic horizon beam & hyperspace speed warp lines
 * 3. Cyber Craft Hangar: 5 playable custom avatar ships (Neon Viper, Plasma Core, Cyber Shuriken, Stealth Jet, Quantum Prism)
 * 4. High-Contrast Cyberpunk Level-Up Plaque with gold typography and particle bursts
 * 5. Floating Arcade Score Juice (+50, +100, SMASH! +200, SLOW-MO!)
 * 6. Exact 10,000 Points per Level Milestones (Level 1: 0-10,000, Level 2: 10,000-20,000...)
 * 7. Relentless Non-Stop Speed Acceleration + Chrono Slow-Mo Ability (E / Shift / ⏳)
 * 8. 100% Non-Copyright Multi-Track Synthwave Arcade Soundtrack (sound.js)
 */

window.GameEngine = (function () {
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");

    // UI Elements
    const hud = document.getElementById("hud");
    const scoreVal = document.getElementById("scoreValue");
    const multVal = document.getElementById("multiplierValue");
    const feverBar = document.getElementById("feverBar");
    const muteBtn = document.getElementById("muteBtn");
    const pauseBtn = document.getElementById("pauseBtn");
    const slowMoBtn = document.getElementById("slowMoBtn");
    const countdownOverlay = document.getElementById("countdownOverlay");
    const countdownNumber = document.getElementById("countdownNumber");
    let countdownTimer = null;
    const startScreen = document.getElementById("startScreen");
    const pauseScreen = document.getElementById("pauseScreen");
    const gameOverScreen = document.getElementById("gameOverScreen");
    const playBtn = document.getElementById("playBtn");
    const resumeBtn = document.getElementById("resumeBtn");
    const restartFromPauseBtn = document.getElementById("restartFromPauseBtn");
    const retryBtn = document.getElementById("retryBtn");
    const tutorialBtn = document.getElementById("tutorialBtn");
    const tutorialOverlay = document.getElementById("tutorialOverlay");
    const tutPrevBtn = document.getElementById("tutPrevBtn");
    const tutNextBtn = document.getElementById("tutNextBtn");
    const tutStartBtn = document.getElementById("tutStartBtn");
    const tutorialStepIndicator = document.getElementById("tutorialStepIndicator");
    const tutorialSlides = [
        document.getElementById("tutorialSlide1"),
        document.getElementById("tutorialSlide2"),
        document.getElementById("tutorialSlide3")
    ];
    let currentTutorialStep = 0;

    // Skin Selector UI
    const prevSkinBtn = document.getElementById("prevSkinBtn");
    const nextSkinBtn = document.getElementById("nextSkinBtn");
    const skinNameEl = document.getElementById("skinName");
    const skinTraitEl = document.getElementById("skinTrait");
    const skinCanvas = document.getElementById("skinCanvas");
    const skinCtx = skinCanvas ? skinCanvas.getContext("2d") : null;

    const finalScoreEl = document.getElementById("finalScore");
    const bestScoreEl = document.getElementById("bestScore");
    const startBestScoreEl = document.getElementById("startBestScore");
    const startPilotRankEl = document.getElementById("startPilotRank");
    const startOrbBankEl = document.getElementById("startOrbBank");
    const missionBannerEl = document.getElementById("missionBanner");
    const startMotivationEl = document.getElementById("startMotivation");
    const pauseMotivationEl = document.getElementById("pauseMotivation");
    const gameoverMotivationEl = document.getElementById("gameoverMotivation");
    const bannerSubEl = document.querySelector("#stageBanner .banner-sub");
    const bannerRewardEl = document.querySelector("#stageBanner .banner-reward");
    const feverLabelEl = document.getElementById("feverLabel");
    const gameoverCauseEl = document.getElementById("gameoverCause");
    const volumeSlider = document.getElementById("volumeSlider");
    const volumeValueEl = document.getElementById("volumeValue");
    const prevTrailBtn = document.getElementById("prevTrailBtn");
    const nextTrailBtn = document.getElementById("nextTrailBtn");
    const trailNameEl = document.getElementById("trailName");
    const trailActionBtn = document.getElementById("trailActionBtn");
    const pauseScoreEl = document.getElementById("pauseScore");
    const pauseLevelEl = document.getElementById("pauseLevel");
    const menuFromPauseBtn = document.getElementById("menuFromPauseBtn");
    const hangarBtn = document.getElementById("hangarBtn");
    const openHangarBtn = document.getElementById("openHangarBtn");
    const closeHangarBtn = document.getElementById("closeHangarBtn");
    const hangarOverlay = document.getElementById("hangarOverlay");
    const hangarPlayBtn = document.getElementById("hangarPlayBtn");
    const runRankBadgeEl = document.getElementById("runRankBadge");
    const runRankLetterEl = document.getElementById("runRankLetter");
    const finalLevelEl = document.getElementById("finalLevel");
    const finalStatsEl = document.getElementById("finalStats");
    const levelProgressBarEl = document.getElementById("levelProgressBar");
    const levelProgressTextEl = document.getElementById("levelProgressText");
    const newRecordBadge = document.getElementById("newRecordBadge");
    const livesContainer = document.getElementById("livesContainer");
    const stageNameEl = document.getElementById("stageName");
    const stageBanner = document.getElementById("stageBanner");
    const bannerTitle = document.getElementById("bannerTitle");

    // V3 DOM Elements (Campaign, Upgrades, Rewarded Ads)
    const campaignBtn = document.getElementById("campaignBtn");
    const campaignOverlay = document.getElementById("campaignOverlay");
    const closeCampaignBtn = document.getElementById("closeCampaignBtn");
    const stagesGrid = document.getElementById("stagesGrid");
    const campaignStarsTotal = document.getElementById("campaignStarsTotal");
    const stageClearScreen = document.getElementById("stageClearScreen");
    const clearStageTitle = document.getElementById("clearStageTitle");
    const clearStarsRow = document.getElementById("clearStarsRow");
    const clearRewardText = document.getElementById("clearRewardText");
    const nextStageBtn = document.getElementById("nextStageBtn");
    const replayStageBtn = document.getElementById("replayStageBtn");
    const stagesMenuBtn = document.getElementById("stagesMenuBtn");
    const tabCraftsBtn = document.getElementById("tabCraftsBtn");
    const tabUpgradesBtn = document.getElementById("tabUpgradesBtn");
    const hangarCraftsPane = document.getElementById("hangarCraftsPane");
    const hangarUpgradesPane = document.getElementById("hangarUpgradesPane");
    const upgradesList = document.getElementById("upgradesList");
    const hangarOrbBank = document.getElementById("hangarOrbBank");
    const reviveAdBtn = document.getElementById("reviveAdBtn");
    const doubleOrbsAdBtn = document.getElementById("doubleOrbsAdBtn");

    // V3 Mode, Campaign & Upgrade State
    let gameMode = "ENDLESS"; // ENDLESS | CAMPAIGN
    let activeCampaignStage = null;
    let revivedThisRun = false;
    let doubledOrbsThisRun = false;
    let bossSurgeTriggered = false;
    let stageStars = {}; // { "1": 3, ... }
    let upgrades = { magnet: 0, shield: 0, hyper: 0, chrono: 0 };

    // Core Game State
    let width = 0;
    let height = 0;
    let state = "MENU"; // MENU, PLAYING, PAUSED, COUNTDOWN, GAMEOVER
    let score = 0;
    let highScore = 0;
    let totalOrbs = 0;
    let runOrbsEarned = 0;
    let runObstaclesSmashed = 0;
    let runNearMisses = 0;
    let multiplier = 1;
    let feverEnergy = 0;
    let isHyper = false;
    let hyperTimer = 0; // seconds remaining (max 3.8s)
    const HYPER_DURATION_SEC = 3.8;

    // Chrono Slow-Mo Ability (time-scale easing & seconds-based timer)
    let chronoCharges = 1;
    let isSlowMo = false;
    let slowMoTimer = 0; // seconds remaining (max 3.5s)
    const SLOWMO_DURATION_SEC = 3.5;
    let timeScale = 1.0;
    let hyperScale = 1.0;

    // Pacing, Timing & Fairness
    const BASE_SPEED = 5.0;
    let gameSpeed = BASE_SPEED;
    let distanceTraveled = 0;
    let gridScrollOffset = 0;
    let screenShake = 0;
    let lastFrameTime = performance.now();
    let lastFlipTimeMs = 0;
    let lastWaveType = "";
    let stageBannerTimer = null;
    let gameOverDelayTimer = null;
    let deathCause = "CRITICAL COLLISION";
    let impactRing = null;

    // Player Lives (3 Shields)
    let lives = 3;
    let invulnerableTimer = 0; // seconds remaining
    let orbsCollectedStreak = 0;

    // Track boundaries
    let ceilingY = 0;
    let floorY = 0;

    // Player State
    const player = {
        x: 120,
        y: 0,
        vy: 0,
        gravityDir: 1,
        grounded: true,
        flipsCount: 0,
        size: 34,
        hitRadius: 9.5,
        isCeiling: false,
        flipScale: 1,
        angle: 0,
        targetAngle: 0,
        flipSquash: 0,
        trail: [],
        spinAngle: 0
    };

    // Pooled Speed Lines (Zero flicker!)
    const speedLines = Array.from({ length: 14 }, (_, idx) => ({
        x: (idx * 110) % 1400,
        yRatio: ((idx * 73) % 100) / 100,
        len: 45 + ((idx * 29) % 75)
    }));

    // Entities
    let obstacles = [];
    let collectibles = [];
    let platforms = [];
    let railGaps = [];
    let boostGates = [];
    let particles = [];
    let backgroundStars = [];
    let bgMountains = [];
    let bgCity = [];
    let floatingTexts = [];
    let spawnTimer = 0;
    let lastObstacleX = 0;
    let onboardingTimer = 0;
    let turboBoostTimer = 0;

    // ==========================================
    // CYBER CRAFT SKINS SYSTEM (Unique Mechanical Perks)
    // ==========================================
    const SKINS = [
        {
            id: "viper", name: "NEON VIPER", trait: "Precision Core (8.4px) • Rapid Flip",
            hitRadius: 8.4, flipRate: 0.44, magnetRadius: 100, hyperDuration: 3.8, smashBonus: 200,
            scoreMult: 1.0, hyperPerOrb: 14, startChrono: 1, slowDuration: 3.5
        },
        {
            id: "plasma", name: "PLASMA CORE", trait: "Orb Magnet Halo (150px Pull)",
            hitRadius: 9.5, flipRate: 0.36, magnetRadius: 150, hyperDuration: 3.8, smashBonus: 200,
            scoreMult: 1.0, hyperPerOrb: 14, startChrono: 1, slowDuration: 3.5
        },
        {
            id: "shuriken", name: "CYBER SHURIKEN", trait: "5.2s Hyperdrive • +300 Obstacle Smash",
            hitRadius: 9.5, flipRate: 0.36, magnetRadius: 95, hyperDuration: 5.2, smashBonus: 300,
            scoreMult: 1.0, hyperPerOrb: 14, startChrono: 1, slowDuration: 3.5
        },
        {
            id: "interceptor", name: "STEALTH JET", trait: "+20% Score Speed • 6-Orb Overdrive",
            hitRadius: 9.5, flipRate: 0.38, magnetRadius: 95, hyperDuration: 3.8, smashBonus: 200,
            scoreMult: 1.2, hyperPerOrb: 18, startChrono: 1, slowDuration: 3.5
        },
        {
            id: "prism", name: "QUANTUM PRISM", trait: "2x Chrono Start • 4.4s Slow-Mo",
            hitRadius: 9.5, flipRate: 0.36, magnetRadius: 95, hyperDuration: 3.8, smashBonus: 200,
            scoreMult: 1.0, hyperPerOrb: 14, startChrono: 2, slowDuration: 4.4
        }
    ];
    let currentSkinIndex = 0;

    const UPGRADE_COSTS = [40, 90, 160, 260, 400];
    const UPGRADE_DEFS = [
        { id: "magnet", name: "🧲 ORB MAGNET", desc: "+28px Orb Pull Radius per level" },
        { id: "shield", name: "🛡️ AEGIS SHIELD", desc: "+0.25s Hit Recovery (+1 Max Shield at Lv.3)" },
        { id: "hyper", name: "⚡ HYPER CORE", desc: "+0.5s Hyperdrive & faster charge" },
        { id: "chrono", name: "⏳ CHRONO CAPACITOR", desc: "+0.5s Slow-Mo (+1 Charge at Lv.2 & Lv.4)" }
    ];

    const CAMPAIGN_STAGES = [
        { id: 1,  name: "NEON GATE",        targetDist: 3600,  speed: 5.0, themeIdx: 0, rewardOrbs: 35,  isBoss: false, waves: ["block", "partition", "boost_gate"] },
        { id: 2,  name: "PULSE CORRIDOR",   targetDist: 4200,  speed: 5.4, themeIdx: 1, rewardOrbs: 40,  isBoss: false, waves: ["block", "partition", "diamond", "boost_gate"] },
        { id: 3,  name: "SKYLINE RAILS",    targetDist: 4800,  speed: 5.8, themeIdx: 2, rewardOrbs: 45,  isBoss: false, waves: ["partition", "platform_run", "rail_gap", "boost_gate"] },
        { id: 4,  name: "ZIGZAG MATRIX",    targetDist: 5400,  speed: 6.2, themeIdx: 3, rewardOrbs: 50,  isBoss: false, waves: ["dual_block", "zig_gauntlet", "diamond", "platform_run"] },
        { id: 5,  name: "BOSS: DRONE LORD", targetDist: 6200,  speed: 6.6, themeIdx: 4, rewardOrbs: 90,  isBoss: true,  waves: ["drone", "partition", "zig_gauntlet", "boost_gate"] },
        { id: 6,  name: "VOID BREACH",      targetDist: 6600,  speed: 7.0, themeIdx: 5, rewardOrbs: 60,  isBoss: false, waves: ["rail_gap", "platform_run", "drone", "diamond"] },
        { id: 7,  name: "CRUSHER FOUNDRY",  targetDist: 7200,  speed: 7.4, themeIdx: 0, rewardOrbs: 65,  isBoss: false, waves: ["crusher", "partition", "stagger_mines", "boost_gate"] },
        { id: 8,  name: "PINCER GAUNTLET",  targetDist: 7800,  speed: 7.8, themeIdx: 1, rewardOrbs: 70,  isBoss: false, waves: ["pincer", "dual_block", "drone", "platform_run"] },
        { id: 9,  name: "HYPER TUNNEL",     targetDist: 8400,  speed: 8.2, themeIdx: 2, rewardOrbs: 80,  isBoss: false, waves: ["zig_gauntlet", "crusher", "rail_gap", "boost_gate"] },
        { id: 10, name: "BOSS: TITAN CORE", targetDist: 9200,  speed: 8.6, themeIdx: 3, rewardOrbs: 130, isBoss: true,  waves: ["dual_crushers", "pincer", "drone", "stagger_mines"] },
        { id: 11, name: "SWARM SECTOR",     targetDist: 9600,  speed: 9.0, themeIdx: 4, rewardOrbs: 90,  isBoss: false, waves: ["swarm_corridor", "drone", "platform_run", "boost_gate"] },
        { id: 12, name: "LASER LABYRINTH",  targetDist: 10000, speed: 9.4, themeIdx: 5, rewardOrbs: 100, isBoss: false, waves: ["partition", "dual_crushers", "zig_gauntlet", "rail_gap"] },
        { id: 13, name: "APEX OVERDRIVE",   targetDist: 10500, speed: 9.8, themeIdx: 0, rewardOrbs: 110, isBoss: false, waves: ["apex_gauntlet", "swarm_corridor", "pincer", "boost_gate"] },
        { id: 14, name: "QUANTUM RIFT",     targetDist: 11000, speed: 10.2, themeIdx: 1, rewardOrbs: 125, isBoss: false, waves: ["apex_gauntlet", "dual_crushers", "rail_gap", "drone"] },
        { id: 15, name: "OMEGA SINGULARITY",targetDist: 12000, speed: 10.8, themeIdx: 2, rewardOrbs: 250, isBoss: true,  waves: ["apex_gauntlet", "swarm_corridor", "dual_crushers", "pincer"] }
    ];

    function getActivePerk() {
        const base = SKINS[currentSkinIndex] || SKINS[0];
        return {
            ...base,
            magnetRadius: base.magnetRadius + (upgrades.magnet || 0) * 28,
            hyperDuration: base.hyperDuration + (upgrades.hyper || 0) * 0.5,
            hyperPerOrb: base.hyperPerOrb + (upgrades.hyper || 0) * 1.2,
            slowDuration: base.slowDuration + (upgrades.chrono || 0) * 0.5,
            startChrono: base.startChrono + (upgrades.chrono >= 2 ? 1 : 0) + (upgrades.chrono >= 4 ? 1 : 0),
            shieldRecovery: 1.45 + (upgrades.shield || 0) * 0.25,
            maxLives: 3 + (upgrades.shield >= 3 ? 1 : 0)
        };
    }

    function sdkGetItem(key) {
        try {
            if (window.CrazyGamesSDK && typeof window.CrazyGamesSDK.getItem === "function") {
                return window.CrazyGamesSDK.getItem(key);
            }
            return localStorage.getItem(key);
        } catch (e) {
            return null;
        }
    }

    function sdkSetItem(key, value) {
        try {
            const strVal = String(value);
            if (window.CrazyGamesSDK && typeof window.CrazyGamesSDK.setItem === "function") {
                window.CrazyGamesSDK.setItem(key, strVal);
                return;
            }
            localStorage.setItem(key, strVal);
        } catch (e) {}
    }

    function loadSavedSkin() {
        try {
            const saved = sdkGetItem("neon_craft_skin");
            if (saved) {
                const idx = SKINS.findIndex(s => s.id === saved);
                if (idx !== -1) currentSkinIndex = idx;
            }
        } catch (e) {}
        updateSkinUI();
    }

    function selectSkin(index) {
        currentSkinIndex = (index + SKINS.length) % SKINS.length;
        sdkSetItem("neon_craft_skin", SKINS[currentSkinIndex].id);
        updateSkinUI();
    }

    function updateSkinUI() {
        const skin = SKINS[currentSkinIndex];
        if (skinNameEl) skinNameEl.innerText = skin.name;
        if (skinTraitEl) skinTraitEl.innerText = skin.trait;
        drawSkinPreview();
    }

    function drawSkinPreview() {
        if (!skinCtx || !skinCanvas) return;
        const w = skinCanvas.width;
        const h = skinCanvas.height;
        skinCtx.clearRect(0, 0, w, h);
        drawPlayerCraft(skinCtx, w / 2, h / 2, 0, Math.min(w, h) * 0.52, false, false, activeTheme, SKINS[currentSkinIndex].id, 1);
    }

    // ==========================================
    // CYBER ORBS BANK, PILOT RANK & TRAIL SHOP
    // ==========================================
    const TRAILS = [
        { id: "theme",   name: "THEME PULSE",    cost: 0 },
        { id: "solar",   name: "SOLAR FLARE",    cost: 25 },
        { id: "crimson", name: "CRIMSON LASER",  cost: 75 },
        { id: "quantum", name: "QUANTUM PRISM",  cost: 150 }
    ];
    let unlockedTrails = ["theme"];
    let activeTrailId = "theme";
    let browseTrailIndex = 0;
    let passedRecordThisRun = false;

    // Positive & Motivational Quotes Engine (Always Uplifting!)
    const START_MOTIVATIONS = [
        "✨ BELIEVE IN YOUR REFLEXES — YOU'RE UNSTOPPABLE TODAY!",
        "🚀 EVERY FLIP COUNTS! CHASE THAT S+ LEGEND RANK!",
        "⚡ STAY FEARLESS, PILOT! GREATNESS IS ONE RUN AWAY!",
        "🔥 LOCK IN & SHINE — THE CYBER TRACK IS YOURS!",
        "🏆 CHAMPIONS NEVER QUIT! BEAT YOUR BEST RECORD!"
    ];
    const LIVE_STREAK_HYPE = [
        "🔥 PURE FLOW! KEEP GOING!",
        "⚡ LIGHTNING REFLEXES!",
        "✨ AMAZING FOCUS, PILOT!",
        "💎 UNSTOPPABLE ENERGY!",
        "🌟 LEGENDARY PRECISION!"
    ];
    const SHIELD_RESILIENCE_HYPE = [
        "💪 SHAKE IT OFF — YOU'VE GOT THIS!",
        "🛡️ STAY SHARP — KEEP PUSHING!",
        "⚡ STILL IN THE FIGHT — DON'T STOP!"
    ];
    const PAUSE_MOTIVATIONS = [
        "🌟 CATCH YOUR BREATH, CHAMPION — YOU'RE DOING GREAT!",
        "⚡ FOCUS & POWER UP — FINISH STRONG!",
        "🚀 YOU'RE FLYING LIKE A PRO — READY WHEN YOU ARE!"
    ];
    const GAMEOVER_MOTIVATIONS = [
        "🌟 AWESOME RUN, PILOT! EVERY SECOND MAKES YOU FASTER!",
        "🔥 YOU CRUSHED IT! JUMP BACK IN & CLAIM THAT NEXT RANK!",
        "⚡ ORBS SECURED! YOU'RE GROWING STRONGER EVERY RUN!",
        "🚀 NEVER GIVE UP — YOUR BEST SCORE IS JUST A FLIP AWAY!",
        "💎 FEARLESS FLYING! ONE MORE DASH TO GLORY!"
    ];
    const LEVEL_UP_HYPE = [
        "🌟 PHENOMENAL RUN! KEEP CLIMBING!",
        "🔥 YOU'RE ON FIRE — NOTHING CAN STOP YOU!",
        "⚡ PURE SKILL! NEXT SECTOR CONQUERED!",
        "🚀 LEGENDARY FLYING! SPEED BOOST ENGAGED!"
    ];

    function pickRandomLine(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function getPilotRankInfo(best) {
        if (best >= 150000) return { letter: "S+", title: "S+ • QUANTUM GOD",  cls: "rank-sp" };
        if (best >= 80000)  return { letter: "S",  title: "S • VOID LEGEND",   cls: "rank-s" };
        if (best >= 30000)  return { letter: "A",  title: "A • HYPER ACE",     cls: "rank-a" };
        if (best >= 10000)  return { letter: "B",  title: "B • CYBER RUNNER",  cls: "rank-b" };
        return { letter: "C", title: "C • NEON CADET", cls: "rank-c" };
    }

    function getRunGradeInfo(runScore) {
        if (runScore >= 50000) return { letter: "S+", cls: "rank-sp" };
        if (runScore >= 25000) return { letter: "S",  cls: "rank-s" };
        if (runScore >= 10000) return { letter: "A",  cls: "rank-a" };
        if (runScore >= 3500)  return { letter: "B",  cls: "rank-b" };
        return { letter: "C", cls: "rank-c" };
    }

    const MISSIONS = [
        { type: "orbs",      target: 12,    reward: 30, label: "COLLECT 12 ORBS" },
        { type: "smash",     target: 4,     reward: 35, label: "SMASH 4 OBSTACLES" },
        { type: "near_miss", target: 4,     reward: 40, label: "SCORE 4 NEAR MISSES" },
        { type: "score",     target: 10000, reward: 45, label: "REACH 10,000 SCORE" },
        { type: "orbs",      target: 25,    reward: 60, label: "COLLECT 25 ORBS" },
        { type: "score",     target: 50000, reward: 90, label: "REACH 50,000 SCORE" }
    ];
    let missionIndex = 0;
    let missionProgress = 0;

    function getCurrentMission() {
        return MISSIONS[missionIndex % MISSIONS.length];
    }

    function updateMissionUI() {
        if (!missionBannerEl) return;
        const m = getCurrentMission();
        const prog = Math.min(m.target, Math.floor(missionProgress));
        missionBannerEl.innerText = `🎯 MISSION: ${m.label} (${prog.toLocaleString()}/${m.target.toLocaleString()}) • REWARD: +${m.reward} ⚡`;
    }

    function advanceMissionProgress(type, value, isAbsolute = false) {
        const m = getCurrentMission();
        if (m.type !== type) return;
        const nextVal = isAbsolute ? Math.max(missionProgress, value) : (missionProgress + value);
        if (nextVal <= missionProgress) return;
        missionProgress = nextVal;
        if (missionProgress >= m.target) {
            totalOrbs += m.reward;
            missionIndex = (missionIndex + 1) % MISSIONS.length;
            missionProgress = 0;
            saveProgressionData();
            window.SoundManager.playLevelUp();
            pushFloatingText(width * 0.5, ceilingY + 34, `🎯 MISSION CLEAR! +${m.reward} ⚡`, "#00ff88", 1.7, -0.8);
            if (startOrbBankEl) startOrbBankEl.innerText = totalOrbs.toLocaleString();
        }
        sdkSetItem("neon_mission_idx", missionIndex.toString());
        sdkSetItem("neon_mission_prog", Math.floor(missionProgress).toString());
        updateMissionUI();
    }

    function loadProgressionData() {
        try {
            const parsedOrbs = parseInt(sdkGetItem("neon_total_orbs") || "0", 10);
            totalOrbs = (Number.isFinite(parsedOrbs) && parsedOrbs >= 0) ? parsedOrbs : 0;

            const validIds = TRAILS.map(t => t.id);
            const savedTrails = JSON.parse(sdkGetItem("neon_unlocked_trails") || "[\"theme\"]");
            if (Array.isArray(savedTrails)) {
                const filtered = savedTrails.filter(id => validIds.includes(id));
                unlockedTrails = filtered.length ? Array.from(new Set(["theme", ...filtered])) : ["theme"];
            }

            const savedActive = sdkGetItem("neon_active_trail");
            if (savedActive && unlockedTrails.includes(savedActive)) {
                activeTrailId = savedActive;
                const idx = TRAILS.findIndex(t => t.id === activeTrailId);
                if (idx !== -1) browseTrailIndex = idx;
            }

            const savedMIdx = parseInt(sdkGetItem("neon_mission_idx") || "0", 10);
            const savedMProg = parseInt(sdkGetItem("neon_mission_prog") || "0", 10);
            missionIndex = (Number.isFinite(savedMIdx) && savedMIdx >= 0) ? (savedMIdx % MISSIONS.length) : 0;
            missionProgress = (Number.isFinite(savedMProg) && savedMProg >= 0) ? savedMProg : 0;

            const savedStars = JSON.parse(sdkGetItem("neon_stage_stars") || "{}");
            if (savedStars && typeof savedStars === "object") stageStars = savedStars;

            const savedUpgrades = JSON.parse(sdkGetItem("neon_upgrades") || "{}");
            if (savedUpgrades && typeof savedUpgrades === "object") {
                upgrades = {
                    magnet: Math.min(5, Math.max(0, parseInt(savedUpgrades.magnet || 0, 10))),
                    shield: Math.min(5, Math.max(0, parseInt(savedUpgrades.shield || 0, 10))),
                    hyper:  Math.min(5, Math.max(0, parseInt(savedUpgrades.hyper  || 0, 10))),
                    chrono: Math.min(5, Math.max(0, parseInt(savedUpgrades.chrono || 0, 10)))
                };
            }
        } catch (e) {
            totalOrbs = Math.max(0, totalOrbs || 0);
            unlockedTrails = ["theme"];
            activeTrailId = "theme";
            missionIndex = 0;
            missionProgress = 0;
            stageStars = {};
            upgrades = { magnet: 0, shield: 0, hyper: 0, chrono: 0 };
        }
        refreshHangarUI();
    }

    function saveProgressionData() {
        try {
            sdkSetItem("neon_total_orbs", totalOrbs.toString());
            sdkSetItem("neon_unlocked_trails", JSON.stringify(unlockedTrails));
            sdkSetItem("neon_active_trail", activeTrailId);
            sdkSetItem("neon_stage_stars", JSON.stringify(stageStars));
            sdkSetItem("neon_upgrades", JSON.stringify(upgrades));
            if (window.YTPlayables && typeof window.YTPlayables.saveCloudData === "function") {
                window.YTPlayables.saveCloudData({
                    highScore: Math.floor(highScore),
                    totalOrbs: totalOrbs,
                    unlockedTrails: unlockedTrails,
                    activeTrailId: activeTrailId,
                    skinId: SKINS[currentSkinIndex].id,
                    stageStars: stageStars,
                    upgrades: upgrades
                });
            }
        } catch (e) {}
    }

    function renderUpgradesUI() {
        if (hangarOrbBank) hangarOrbBank.innerText = totalOrbs.toLocaleString();
        if (!upgradesList) return;
        upgradesList.innerHTML = "";
        UPGRADE_DEFS.forEach(def => {
            const lvl = upgrades[def.id] || 0;
            const maxed = lvl >= 5;
            const cost = maxed ? 0 : UPGRADE_COSTS[lvl];
            const row = document.createElement("div");
            row.className = "upgrade-row";

            let pipsHtml = "";
            for (let p = 0; p < 5; p++) {
                pipsHtml += `<span class="upgrade-pip ${p < lvl ? "filled" : ""}"></span>`;
            }

            row.innerHTML = `
                <div class="upgrade-info">
                    <div class="upgrade-title">${def.name} <span style="color:#00f0ff;">LV.${lvl}/5</span></div>
                    <div class="upgrade-desc">${def.desc}</div>
                    <div class="upgrade-pips">${pipsHtml}</div>
                </div>
                <button class="upgrade-buy-btn" ${maxed || totalOrbs < cost ? "disabled" : ""}>
                    ${maxed ? "MAXED" : `${cost} ⚡`}
                </button>
            `;
            const btn = row.querySelector(".upgrade-buy-btn");
            if (btn && !maxed) {
                btn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    buyUpgrade(def.id);
                });
            }
            upgradesList.appendChild(row);
        });
    }

    function buyUpgrade(id) {
        const lvl = upgrades[id] || 0;
        if (lvl >= 5) return;
        const cost = UPGRADE_COSTS[lvl];
        if (totalOrbs < cost) {
            window.SoundManager.playCrash();
            return;
        }
        totalOrbs -= cost;
        upgrades[id] = lvl + 1;
        window.SoundManager.playLevelUp();
        saveProgressionData();
        refreshHangarUI();
    }

    function setHangarTab(tab) {
        if (!hangarCraftsPane || !hangarUpgradesPane) return;
        if (tab === "upgrades") {
            hangarCraftsPane.classList.add("hidden");
            hangarUpgradesPane.classList.remove("hidden");
            if (tabCraftsBtn) tabCraftsBtn.classList.remove("active");
            if (tabUpgradesBtn) tabUpgradesBtn.classList.add("active");
            renderUpgradesUI();
        } else {
            hangarUpgradesPane.classList.add("hidden");
            hangarCraftsPane.classList.remove("hidden");
            if (tabUpgradesBtn) tabUpgradesBtn.classList.remove("active");
            if (tabCraftsBtn) tabCraftsBtn.classList.add("active");
        }
    }

    function isStageUnlocked(stageId) {
        if (stageId === 1) return true;
        return (stageStars[String(stageId - 1)] || 0) >= 1;
    }

    function renderCampaignStages() {
        if (!stagesGrid) return;
        stagesGrid.innerHTML = "";
        let totalStars = 0;
        CAMPAIGN_STAGES.forEach(st => {
            const stars = stageStars[String(st.id)] || 0;
            totalStars += stars;
            const unlocked = isStageUnlocked(st.id);
            const card = document.createElement("div");
            card.className = `stage-card${unlocked ? "" : " locked"}${st.isBoss ? " boss" : ""}`;
            const starStr = unlocked
                ? ("⭐".repeat(stars) + "☆".repeat(3 - stars))
                : "🔒";
            card.innerHTML = `
                <div class="stage-num">${st.isBoss ? "💀 " : ""}${String(st.id).padStart(2, "0")}</div>
                <div class="stage-sub">${st.name}</div>
                <div class="stage-stars">${starStr}</div>
            `;
            if (unlocked) {
                card.addEventListener("click", (e) => {
                    e.stopPropagation();
                    window.SoundManager.playMenuClick();
                    startCampaignStage(st.id);
                });
            }
            stagesGrid.appendChild(card);
        });
        if (campaignStarsTotal) campaignStarsTotal.innerText = `${totalStars} / ${CAMPAIGN_STAGES.length * 3}`;
    }

    function openCampaign() {
        renderCampaignStages();
        if (campaignOverlay) {
            campaignOverlay.classList.remove("hidden");
            campaignOverlay.classList.add("active");
        }
    }

    function closeCampaign() {
        if (campaignOverlay) {
            campaignOverlay.classList.remove("active");
            campaignOverlay.classList.add("hidden");
        }
    }

    function startCampaignStage(stageId) {
        const st = CAMPAIGN_STAGES.find(s => s.id === stageId) || CAMPAIGN_STAGES[0];
        gameMode = "CAMPAIGN";
        activeCampaignStage = st;
        closeCampaign();
        startGame();
    }

    function completeCampaignStage() {
        if (state !== "PLAYING" || !activeCampaignStage) return;
        state = "GAMEOVER";
        isSlowMo = false;
        isHyper = false;
        timeScale = 1.0;
        window.SoundManager.stopMusic();
        window.SoundManager.playLevelUp();
        if (window.CrazyGamesSDK && typeof window.CrazyGamesSDK.gameplayStop === "function") {
            window.CrazyGamesSDK.gameplayStop();
        }
        if (window.CrazyGamesSDK && typeof window.CrazyGamesSDK.happytime === "function") {
            window.CrazyGamesSDK.happytime();
        }

        const st = activeCampaignStage;
        const maxL = getActivePerk().maxLives;
        const stars = (lives >= maxL) ? 3 : (lives >= 2 ? 2 : 1);
        const prevStars = stageStars[String(st.id)] || 0;
        if (stars > prevStars) stageStars[String(st.id)] = stars;

        const bonus = st.rewardOrbs + (stars * 15);
        totalOrbs += runOrbsEarned + bonus;
        if (score > highScore) highScore = score;
        saveProgressionData();
        refreshHangarUI();

        if (clearStageTitle) clearStageTitle.innerText = `SECTOR ${String(st.id).padStart(2, "0")}: ${st.name}`;
        if (clearStarsRow) clearStarsRow.innerText = "⭐".repeat(stars) + "☆".repeat(3 - stars);
        if (clearRewardText) clearRewardText.innerText = `+${bonus} ⚡ SECTOR BONUS (+${runOrbsEarned} ⚡ COLLECTED)`;
        if (nextStageBtn) {
            const hasNext = st.id < CAMPAIGN_STAGES.length;
            nextStageBtn.style.display = hasNext ? "" : "none";
        }
        if (stageClearScreen) {
            stageClearScreen.classList.remove("hidden");
            stageClearScreen.classList.add("active");
        }
    }

    function revivePlayer() {
        if (state !== "GAMEOVER" || revivedThisRun) return;
        if (reviveAdBtn) reviveAdBtn.disabled = true;

        const finishRevive = () => {
            revivedThisRun = true;
            lives = Math.min(getActivePerk().maxLives, 2);
            invulnerableTimer = 2.6;
            // Clear nearby obstacles so player never respawns into instant death
            obstacles = obstacles.filter(o => o.x > player.x + 280 || o.x < player.x - 100);
            railGaps = railGaps.filter(g => g.x > player.x + 260 || g.x < player.x - 100);
            player.y = floorY - player.size / 2;
            player.vy = 0;
            player.gravityDir = 1;
            player.isCeiling = false;
            player.grounded = true;

            if (gameOverScreen) {
                gameOverScreen.classList.remove("active");
                gameOverScreen.classList.add("hidden");
            }
            if (reviveAdBtn) reviveAdBtn.disabled = false;
            updateLivesHUD();
            startResumeCountdown();
            pushFloatingText(player.x + 40, player.y - 30, "📺 REVIVED! KEEP GOING!", "#00ff88", 1.4, -1.2);
        };

        if (window.CrazyGamesSDK && typeof window.CrazyGamesSDK.requestRewardedAd === "function") {
            window.CrazyGamesSDK.requestRewardedAd(finishRevive, () => {
                if (reviveAdBtn) reviveAdBtn.disabled = false;
            });
        } else {
            finishRevive();
        }
    }

    function doubleOrbsReward() {
        if (doubledOrbsThisRun || runOrbsEarned <= 0) return;
        if (doubleOrbsAdBtn) doubleOrbsAdBtn.disabled = true;
        const applyDouble = () => {
            doubledOrbsThisRun = true;
            totalOrbs += runOrbsEarned;
            saveProgressionData();
            refreshHangarUI();
            if (finalStatsEl) {
                finalStatsEl.innerText = `+${runOrbsEarned * 2} ⚡ (2X!) • ${runObstaclesSmashed} 💥 • ${runNearMisses} ✨`;
            }
            if (doubleOrbsAdBtn) doubleOrbsAdBtn.style.display = "none";
            window.SoundManager.playLevelUp();
        };
        if (window.CrazyGamesSDK && typeof window.CrazyGamesSDK.requestRewardedAd === "function") {
            window.CrazyGamesSDK.requestRewardedAd(applyDouble, () => {
                if (doubleOrbsAdBtn) doubleOrbsAdBtn.disabled = false;
            });
        } else {
            applyDouble();
        }
    }

    function refreshHangarUI() {
        const rank = getPilotRankInfo(highScore);
        if (startPilotRankEl) startPilotRankEl.innerText = rank.title;
        if (startBestScoreEl) startBestScoreEl.innerText = Math.floor(highScore).toLocaleString();
        if (startOrbBankEl) startOrbBankEl.innerText = totalOrbs.toLocaleString();
        if (hangarOrbBank) hangarOrbBank.innerText = totalOrbs.toLocaleString();
        if (startMotivationEl) startMotivationEl.innerText = pickRandomLine(START_MOTIVATIONS);
        updateMissionUI();
        renderUpgradesUI();

        const trail = TRAILS[browseTrailIndex];
        if (trailNameEl) trailNameEl.innerText = `TRAIL: ${trail.name}`;
        if (trailActionBtn) {
            trailActionBtn.classList.remove("equipped", "locked");
            if (trail.id === activeTrailId) {
                trailActionBtn.innerText = "EQUIPPED";
                trailActionBtn.classList.add("equipped");
            } else if (unlockedTrails.includes(trail.id)) {
                trailActionBtn.innerText = "EQUIP";
            } else {
                trailActionBtn.innerText = `UNLOCK ${trail.cost} ⚡`;
                trailActionBtn.classList.add("locked");
            }
        }
    }

    function cycleTrail(dir) {
        browseTrailIndex = (browseTrailIndex + dir + TRAILS.length) % TRAILS.length;
        refreshHangarUI();
    }

    function handleTrailAction() {
        const trail = TRAILS[browseTrailIndex];
        if (unlockedTrails.includes(trail.id)) {
            activeTrailId = trail.id;
            saveProgressionData();
            window.SoundManager.playOrb(2);
            refreshHangarUI();
        } else if (totalOrbs >= trail.cost) {
            totalOrbs -= trail.cost;
            unlockedTrails.push(trail.id);
            activeTrailId = trail.id;
            saveProgressionData();
            window.SoundManager.playLevelUp();
            refreshHangarUI();
        } else {
            window.SoundManager.playCountdownBeep(220);
            if (trailActionBtn) {
                const needed = trail.cost - totalOrbs;
                trailActionBtn.innerText = `NEED +${needed} ⚡`;
                setTimeout(refreshHangarUI, 900);
            }
        }
    }

    function returnToHangar() {
        if (countdownTimer) {
            clearTimeout(countdownTimer);
            countdownTimer = null;
        }
        if (stageBannerTimer) {
            clearTimeout(stageBannerTimer);
            stageBannerTimer = null;
        }
        if (gameOverDelayTimer) {
            clearTimeout(gameOverDelayTimer);
            gameOverDelayTimer = null;
        }
        if (countdownOverlay) countdownOverlay.classList.add("hidden");
        if (stageBanner) stageBanner.classList.add("hidden");
        window.SoundManager.stopMusic();
        if (window.CrazyGamesSDK && typeof window.CrazyGamesSDK.gameplayStop === "function") {
            window.CrazyGamesSDK.gameplayStop();
        }
        state = "MENU";
        isSlowMo = false;
        slowMoTimer = 0;
        isHyper = false;
        hyperTimer = 0;
        feverEnergy = 0;
        multiplier = 1;
        timeScale = 1.0;
        hyperScale = 1.0;
        invulnerableTimer = 0;
        screenShake = 0;
        activeTheme = CORE_THEMES[0];
        obstacles = [];
        collectibles = [];
        platforms = [];
        railGaps = [];
        boostGates = [];
        player.isCeiling = false;
        player.gravityDir = 1;
        player.flipScale = 1;
        player.angle = 0;
        player.vy = 0;
        player.grounded = true;
        if (document.activeElement && typeof document.activeElement.blur === "function") {
            document.activeElement.blur();
        }
        pauseScreen.classList.remove("active");
        pauseScreen.classList.add("hidden");
        gameOverScreen.classList.remove("active");
        gameOverScreen.classList.add("hidden");
        if (hangarOverlay) {
            hangarOverlay.classList.remove("active");
            hangarOverlay.classList.add("hidden");
        }
        if (hud) hud.classList.add("hidden");
        startScreen.classList.remove("hidden");
        startScreen.classList.add("active");
        refreshHangarUI();
        drawSkinPreview();
    }

    function openHangar() {
        if (!hangarOverlay) return;
        refreshHangarUI();
        drawSkinPreview();
        hangarOverlay.classList.remove("hidden");
        hangarOverlay.classList.add("active");
    }

    function closeHangar() {
        if (!hangarOverlay) return;
        hangarOverlay.classList.remove("active");
        hangarOverlay.classList.add("hidden");
    }

    // ==========================================
    // 100 DYNAMIC WALLPAPER & THEME SYSTEM
    // ==========================================
    const CORE_THEMES = [
        { name: "CYBER BLUE",       hue: 185, rail: "#00f0ff", bgTop: "#040716", bgMid: "#0c1230", bgBot: "#040716", accent: "#0088ff", sunGrad: ["#ffffff", "#ffee55", "#00f0ff", "#0055ff", "#050720"] },
        { name: "SYNTHWAVE SUNSET",  hue: 325, rail: "#ff0077", bgTop: "#140320", bgMid: "#2c0942", bgBot: "#140320", accent: "#ff8800", sunGrad: ["#ffffff", "#ffee55", "#ff0077", "#ff8800", "#180228"] },
        { name: "EMERALD MATRIX",   hue: 145, rail: "#00ff88", bgTop: "#02120b", bgMid: "#082b19", bgBot: "#02120b", accent: "#00cc66", sunGrad: ["#ffffff", "#eeff88", "#00ff88", "#009944", "#02160d"] },
        { name: "SOLAR AMBER",      hue: 45,  rail: "#ffcc00", bgTop: "#160e02", bgMid: "#331f05", bgBot: "#160e02", accent: "#ff6600", sunGrad: ["#ffffff", "#ffff88", "#ffcc00", "#ff5500", "#1e0e02"] },
        { name: "NEO VIOLET",       hue: 275, rail: "#aa00ff", bgTop: "#0e031c", bgMid: "#260848", bgBot: "#0e031c", accent: "#7700ff", sunGrad: ["#ffffff", "#ee88ff", "#aa00ff", "#5500bb", "#140226"] },
        { name: "BLOOD MOON",       hue: 355, rail: "#ff2244", bgTop: "#180308", bgMid: "#3b0714", bgBot: "#180308", accent: "#ff0033", sunGrad: ["#ffffff", "#ffaa88", "#ff2244", "#aa0022", "#20030a"] },
        { name: "GLACIAL AURORA",   hue: 205, rail: "#88e5ff", bgTop: "#030e1a", bgMid: "#0c2842", bgBot: "#030e1a", accent: "#00d4ff", sunGrad: ["#ffffff", "#d0f4ff", "#88e5ff", "#0099dd", "#051628"] },
        { name: "TOXIC HAZARD",     hue: 75,  rail: "#ccff00", bgTop: "#101602", bgMid: "#263506", bgBot: "#101602", accent: "#88cc00", sunGrad: ["#ffffff", "#ffffaa", "#ccff00", "#669900", "#141c03"] },
        { name: "ELECTRIC SAKURA",  hue: 310, rail: "#ff55bb", bgTop: "#180416", bgMid: "#380a32", bgBot: "#180416", accent: "#ff0099", sunGrad: ["#ffffff", "#ffaacc", "#ff55bb", "#bb0066", "#22041e"] },
        { name: "DEEP VOID",        hue: 250, rail: "#4488ff", bgTop: "#020312", bgMid: "#091030", bgBot: "#020312", accent: "#00f0ff", sunGrad: ["#ffffff", "#88ccff", "#4488ff", "#0033aa", "#03061a"] }
    ];

    let currentLevel = 1;

    // Exact 10,000 Points per Level Milestones:
    // Level 1: 0 - 10,000 pts
    // Level 2: 10,000 - 20,000 pts
    // Level 3: 20,000 - 30,000 pts
    // ... scaling up to Level 100 (1,000,000 pts)!
    const POINTS_PER_LEVEL = 10000;

    function getLevelForScore(s) {
        return Math.min(100, Math.floor(s / POINTS_PER_LEVEL) + 1);
    }

    function getLevelThresholdInfo(lvl) {
        const min = (lvl - 1) * POINTS_PER_LEVEL;
        const max = lvl * POINTS_PER_LEVEL;
        return { min, max };
    }

    function hslToHex(h, s, l) {
        const hue = ((h % 360) + 360) % 360;
        const sat = Math.max(0, Math.min(100, s)) / 100;
        const lig = Math.max(0, Math.min(100, l)) / 100;
        const a = sat * Math.min(lig, 1 - lig);
        const f = n => {
            const k = (n + hue / 30) % 12;
            const color = lig - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
            return Math.round(255 * color).toString(16).padStart(2, "0");
        };
        return `#${f(0)}${f(8)}${f(4)}`;
    }

    function colorWithAlpha(color, hexAlpha) {
        if (typeof color === "string" && color.startsWith("#")) {
            if (color.length === 7) return `${color}${hexAlpha}`;
            if (color.length === 4) {
                return `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}${hexAlpha}`;
            }
        }
        const a = parseInt(hexAlpha, 16) / 255;
        return `rgba(0, 240, 255, ${Number.isFinite(a) ? a.toFixed(2) : "0.25"})`;
    }

    // Procedural Theme Generator (Always returns valid #RRGGBB Hex colors for Canvas gradients)
    function getThemeForLevel(lvl) {
        const themeIndex = (lvl - 1) % CORE_THEMES.length;
        const core = CORE_THEMES[themeIndex];
        const cycle = Math.floor((lvl - 1) / CORE_THEMES.length);
        if (cycle === 0) return core;

        const shiftedHue = (core.hue + (cycle * 23)) % 360;
        const accentHue = (shiftedHue + 40) % 360;
        return {
            name: `${core.name} MK-${cycle + 1}`,
            hue: shiftedHue,
            rail: hslToHex(shiftedHue, 100, 55),
            bgTop: hslToHex(shiftedHue, 70, 4),
            bgMid: hslToHex(shiftedHue, 65, 10),
            bgBot: hslToHex(shiftedHue, 70, 4),
            accent: hslToHex(accentHue, 100, 60),
            sunGrad: [
                "#ffffff",
                hslToHex(shiftedHue, 100, 80),
                hslToHex(shiftedHue, 100, 55),
                hslToHex((shiftedHue + 30) % 360, 100, 45),
                hslToHex(shiftedHue, 70, 6)
            ]
        };
    }

    let activeTheme = CORE_THEMES[0];

    function triggerBossSurgeBanner(label) {
        if (bossSurgeTriggered) return;
        bossSurgeTriggered = true;
        window.SoundManager.playLevelUp();
        screenShake = 14;
        if (bannerSubEl) bannerSubEl.innerText = "⚠ HIGH-THREAT SECTOR ⚠";
        bannerTitle.innerText = label || "BOSS SURGE INCOMING!";
        if (bannerRewardEl) bannerRewardEl.innerText = "🔥 SURVIVE THE FINAL GAUNTLET FOR BONUS ORBS!";
        if (stageBannerTimer) clearTimeout(stageBannerTimer);
        stageBanner.classList.remove("hidden");
        stageBanner.style.animation = "none";
        stageBanner.offsetHeight;
        stageBanner.style.animation = "bannerPop 1.8s forwards ease-out";
        stageBannerTimer = setTimeout(() => {
            stageBanner.classList.add("hidden");
            stageBannerTimer = null;
        }, 1800);
    }

    function updateThemeProgression() {
        if (gameMode === "CAMPAIGN" && activeCampaignStage) {
            const pct = Math.min(100, Math.floor((distanceTraveled / activeCampaignStage.targetDist) * 100));
            stageNameEl.innerText = `SEC ${String(activeCampaignStage.id).padStart(2, "0")}: ${activeCampaignStage.name} (${pct}%)`;
            if (activeCampaignStage.isBoss && pct >= 72 && !bossSurgeTriggered) {
                triggerBossSurgeBanner(`💀 ${activeCampaignStage.name} SURGE!`);
            }
            return;
        }

        const newLevel = getLevelForScore(score);

        if (newLevel !== currentLevel) {
            currentLevel = newLevel;
            activeTheme = getThemeForLevel(currentLevel);
            const range = getLevelThresholdInfo(currentLevel);

            stageNameEl.innerText = `LVL ${currentLevel}: ${activeTheme.name} (${range.min.toLocaleString()}-${range.max.toLocaleString()})`;
            if (bannerSubEl) bannerSubEl.innerText = pickRandomLine(LEVEL_UP_HYPE);
            bannerTitle.innerText = `LEVEL ${currentLevel}: ${activeTheme.name}!`;
            if (bannerRewardEl) {
                const threatMap = {
                    2: "⚡ SLOW-MO REFILLED • DUAL BLOCKS & ZIG-ZAG UNLOCKED!",
                    3: "🔥 SLOW-MO REFILLED • PATROL DRONES DEPLOYED!",
                    4: "🔥 SLOW-MO REFILLED • HYDRAULIC CRUSHERS UNLOCKED!",
                    5: "💀 SLOW-MO REFILLED • PINCER & TWIN CRUSHERS!",
                    6: "💀 APEX SWARM & MASTER GAUNTLET ENGAGED!"
                };
                bannerRewardEl.innerText = threatMap[currentLevel] || `⚡ SPEED TIER ${currentLevel} + SLOW-MO REFILLED!`;
            }

            // Dedicated Level Up Victory Fanfare!
            window.SoundManager.playLevelUp();

            // Dynamic music tempo increases with every level!
            window.SoundManager.updateTempo(Math.min(170, 126 + (currentLevel * 3.5)));

            // Reward player with +1 Chrono Slow-Mo Ability charge (Max 3)
            chronoCharges = Math.min(3, chronoCharges + 1);
            updateAbilityHUD();

            screenShake = 16;

            // Explosive celebratory particle fireworks (capped safely inside pool)
            for (let i = 0; i < 40; i++) {
                const angle = (Math.PI * 2 * i) / 40;
                const spd = Math.random() * 8 + 4;
                spawnParticle(
                    width / 2,
                    (ceilingY + floorY) / 2,
                    Math.cos(angle) * spd,
                    Math.sin(angle) * spd,
                    Math.random() * 5 + 3,
                    ["#ff00ff", "#00ffff", "#ffea00", "#ffffff"][i % 4],
                    1.2,
                    0.03
                );
            }

            if (stageBannerTimer) clearTimeout(stageBannerTimer);
            stageBanner.classList.remove("hidden");
            stageBanner.style.animation = "none";
            stageBanner.offsetHeight; // trigger reflow
            stageBanner.style.animation = "bannerPop 1.8s forwards ease-out";

            stageBannerTimer = setTimeout(() => {
                stageBanner.classList.add("hidden");
                stageBannerTimer = null;
            }, 1800);
        }
    }

    // Chrono Slow-Mo Ability (Smooth Dilation + Clear Timer + Ship Perk)
    function activateSlowMo() {
        if (state !== "PLAYING" || isSlowMo || chronoCharges <= 0) return;
        chronoCharges--;
        isSlowMo = true;
        slowMoTimer = getActivePerk().slowDuration;
        window.SoundManager.playChronoAbility();
        screenShake = 6;
        updateAbilityHUD();

        pushFloatingText(player.x + 30, player.y - 25, "⏳ CHRONO SLOW!", "#00ffff", 1.2, -1.6);
    }

    function updateAbilityHUD() {
        if (!slowMoBtn) return;
        if (isSlowMo) {
            slowMoBtn.className = "icon-btn ability-btn active";
            slowMoBtn.innerText = `⏳ ${Math.max(0, slowMoTimer).toFixed(1)}s`;
        } else if (chronoCharges > 0) {
            slowMoBtn.className = "icon-btn ability-btn ready";
            slowMoBtn.innerText = `⏳ SLOW (x${chronoCharges})`;
        } else {
            slowMoBtn.className = "icon-btn ability-btn cooldown";
            slowMoBtn.innerText = `⏳ EMPTY`;
        }
    }

    // Responsive Canvas Resize (Adapts cleanly to Desktop, Tablet & Portrait Mobile)
    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
        if (window.Renderer3D && window.Renderer3D.isReady) {
            window.Renderer3D.resize(width, height);
        }

        const isCompactViewport = width <= 820;
        const hudRect = hud ? hud.getBoundingClientRect() : null;
        const hudSafeTop = (hudRect && hudRect.height > 0) ? Math.ceil(hudRect.bottom + 14) : 0;
        ceilingY = Math.max(
            hudSafeTop,
            isCompactViewport ? Math.max(175, height * 0.23) : Math.max(82, height * 0.16)
        );
        floorY = isCompactViewport ? Math.min(height - 54, height * 0.86) : Math.min(height - 68, height * 0.84);
        if (floorY - ceilingY < 140) {
            floorY = Math.min(height - 20, ceilingY + 140);
        }

        player.x = Math.max(76, Math.min(180, width * 0.18));
        if (state === "MENU" || state === "GAMEOVER") {
            player.y = floorY - player.size / 2;
        } else {
            player.y = Math.max(ceilingY + player.size / 2, Math.min(floorY - player.size / 2, player.y));
        }

        // Clean Stars: Confined strictly to outer sky & abyss
        backgroundStars = [];
        for (let i = 0; i < 65; i++) {
            const isUpper = Math.random() < 0.5;
            const starY = isUpper 
                ? Math.random() * Math.max(10, ceilingY - 15) 
                : (floorY + 15) + Math.random() * Math.max(10, height - (floorY + 15));
            backgroundStars.push({
                x: Math.random() * width,
                y: starY,
                size: Math.random() * 2 + 0.8,
                speed: Math.random() * 1.0 + 0.3,
                alpha: Math.random() * 0.7 + 0.2
            });
        }

        // Parallax Synthwave Mountains & Cyberpunk Skyline Silhouettes
        bgMountains = [];
        const totalSpan = Math.max(1600, width + 500);
        for (let mx = 0; mx < totalSpan; mx += 110) {
            bgMountains.push({
                x: mx,
                w: 140 + ((mx * 17) % 90),
                h: 55 + ((mx * 31) % 75)
            });
        }
        bgCity = [];
        for (let bx = 0; bx < totalSpan; ) {
            const bw = 38 + ((bx * 23) % 44);
            const bh = 42 + ((bx * 47) % 105);
            bgCity.push({
                x: bx,
                w: bw,
                h: bh,
                spire: (bx % 3 === 0),
                winCols: Math.max(2, Math.floor((bw - 10) / 10)),
                seed: (bx * 13) % 7
            });
            bx += bw + 6;
        }
    }

    function spawnParticle(x, y, vx, vy, size, color, life = 1.0, decay = 0.05) {
        if (particles.length >= 120) {
            particles.shift();
        }
        particles.push({ x, y, vx, vy, size, color, life, decay });
    }

    function pushFloatingText(x, y, text, color, life = 1.0, vy = -1.4) {
        if (floatingTexts.length >= 12) {
            floatingTexts.shift();
        }
        floatingTexts.push({ x, y, text, color, life, vy });
    }

    // Directional Movement (Instant gravity-accelerated response + Mid-air flip support)
    function goToCeiling() {
        if (state !== "PLAYING") return;
        if (player.gravityDir !== -1) flipGravity(-1);
    }

    function goToFloor() {
        if (state !== "PLAYING") return;
        if (player.gravityDir !== 1) flipGravity(1);
    }

    function toggleGravity() {
        if (state !== "PLAYING") return;
        const now = performance.now();
        if (now - lastFlipTimeMs < 55) return; // Prevent accidental double-bounce
        lastFlipTimeMs = now;
        flipGravity();
    }

    function flipGravity(forceDir) {
        const nextDir = (typeof forceDir === "number") ? (forceDir < 0 ? -1 : 1) : -player.gravityDir;
        player.gravityDir = nextDir;
        player.isCeiling = (nextDir < 0);
        player.targetAngle = player.isCeiling ? Math.PI : 0;
        player.grounded = false;
        player.vy = nextDir * 7.8; // Crisp instant impulse followed by gravity acceleration
        player.flipSquash = 1.0;
        player.flipsCount++;
        window.SoundManager.playFlip(player.isCeiling);

        for (let i = 0; i < 10; i++) {
            spawnParticle(
                player.x,
                player.y,
                (Math.random() - 0.5) * 6 - 2,
                (player.isCeiling ? 1 : -1) * (Math.random() * 6 + 3),
                Math.random() * 4 + 2,
                player.isCeiling ? "#ff0077" : activeTheme.rail,
                1.0,
                0.06
            );
        }
    }

    function handlePointer(e) {
        if (e && e.pointerType === "mouse" && e.button !== 0) {
            return;
        }
        if (e && e.target && (e.target.tagName === "BUTTON" || e.target.closest("button") || e.target.closest(".overlay-screen"))) {
            return;
        }

        if (state === "PLAYING") {
            const clickY = (e && typeof e.clientY === "number")
                ? e.clientY
                : (e && e.touches && e.touches[0] ? e.touches[0].clientY : height / 2);
            if (clickY < height / 2) {
                goToCeiling();
            } else {
                goToFloor();
            }
        }
    }

    // ==========================================
    // RESUME COUNTDOWN SYSTEM (3, 2, 1, GO!)
    // ==========================================
    function startResumeCountdown() {
        if (state !== "PAUSED") return;
        state = "COUNTDOWN";

        if (countdownTimer) {
            clearTimeout(countdownTimer);
            countdownTimer = null;
        }

        pauseScreen.classList.remove("active");
        pauseScreen.classList.add("hidden");

        if (countdownOverlay) {
            countdownOverlay.classList.remove("hidden");
        }

        const steps = [
            { text: "3", color: "#00f0ff", shadow: "0 0 35px #00f0ff, 0 0 70px rgba(0, 240, 255, 0.7)", freq: 440 },
            { text: "2", color: "#ffcc00", shadow: "0 0 35px #ffcc00, 0 0 70px rgba(255, 204, 0, 0.7)", freq: 554 },
            { text: "1", color: "#ff0077", shadow: "0 0 35px #ff0077, 0 0 70px rgba(255, 0, 119, 0.7)", freq: 659 },
            { text: "GO!", color: "#00ff88", shadow: "0 0 45px #00ff88, 0 0 90px rgba(0, 255, 136, 0.85)", freq: 880, isGo: true }
        ];

        let stepIdx = 0;

        function runCountdownStep() {
            if (state !== "COUNTDOWN") {
                if (countdownOverlay) countdownOverlay.classList.add("hidden");
                return;
            }

            if (stepIdx >= steps.length) {
                if (countdownOverlay) countdownOverlay.classList.add("hidden");
                state = "PLAYING";
                lastFrameTime = performance.now();
                window.SoundManager.startMusic(Math.min(170, 126 + (currentLevel * 3.5)));
                if (window.CrazyGamesSDK && typeof window.CrazyGamesSDK.gameplayStart === "function") {
                    window.CrazyGamesSDK.gameplayStart();
                }
                return;
            }

            const cur = steps[stepIdx];
            if (countdownNumber) {
                countdownNumber.innerText = cur.text;
                countdownNumber.style.color = cur.color;
                countdownNumber.style.textShadow = cur.shadow;

                // Re-trigger pop animation
                countdownNumber.classList.remove("countdown-pop");
                void countdownNumber.offsetWidth; // Force CSS reflow
                countdownNumber.classList.add("countdown-pop");
            }

            if (cur.isGo) {
                window.SoundManager.playCountdownGo();
                stepIdx++;
                countdownTimer = setTimeout(runCountdownStep, 550);
            } else {
                window.SoundManager.playCountdownBeep(cur.freq);
                stepIdx++;
                countdownTimer = setTimeout(runCountdownStep, 850);
            }
        }

        runCountdownStep();
    }

    function obsTypeIsBlock(type) {
        return type === "block" || type === "dual_block" || type === "moving_block" || type === "crusher";
    }

    // Tutorial Navigation (Strict Single-Slide Pagination)
    function showTutorialStep(stepIndex) {
        currentTutorialStep = Math.max(0, Math.min(stepIndex, tutorialSlides.length - 1));
        if (tutorialStepIndicator) {
            tutorialStepIndicator.innerText = `STEP ${currentTutorialStep + 1} OF 3`;
        }

        tutorialSlides.forEach((slide, i) => {
            if (!slide) return;
            if (i === currentTutorialStep) {
                slide.classList.remove("hidden");
                slide.style.display = "flex";
            } else {
                slide.classList.add("hidden");
                slide.style.display = "none";
            }
        });

        if (tutPrevBtn) {
            tutPrevBtn.disabled = (currentTutorialStep === 0);
        }

        if (currentTutorialStep === tutorialSlides.length - 1) {
            if (tutNextBtn) {
                tutNextBtn.classList.add("hidden");
                tutNextBtn.style.display = "none";
            }
            if (tutStartBtn) {
                tutStartBtn.classList.remove("hidden");
                tutStartBtn.style.display = "inline-flex";
            }
        } else {
            if (tutNextBtn) {
                tutNextBtn.classList.remove("hidden");
                tutNextBtn.style.display = "inline-flex";
            }
            if (tutStartBtn) {
                tutStartBtn.classList.add("hidden");
                tutStartBtn.style.display = "none";
            }
        }
    }

    function openTutorial() {
        showTutorialStep(0);
        tutorialOverlay.classList.remove("hidden");
        tutorialOverlay.classList.add("active");
        tutorialOverlay.style.display = "flex";
    }

    function closeTutorial() {
        tutorialOverlay.classList.remove("active");
        tutorialOverlay.classList.add("hidden");
        tutorialOverlay.style.display = "none";
    }

    // Start Game Session
    function startGame() {
        if (stageBannerTimer) {
            clearTimeout(stageBannerTimer);
            stageBannerTimer = null;
        }
        if (gameOverDelayTimer) {
            clearTimeout(gameOverDelayTimer);
            gameOverDelayTimer = null;
        }
        if (countdownTimer) {
            clearTimeout(countdownTimer);
            countdownTimer = null;
        }

        state = "PLAYING";
        if (document.activeElement && typeof document.activeElement.blur === "function") {
            document.activeElement.blur();
        }
        score = 0;
        runOrbsEarned = 0;
        runObstaclesSmashed = 0;
        runNearMisses = 0;
        passedRecordThisRun = false;
        const activePerk = getActivePerk();
        player.hitRadius = activePerk.hitRadius;
        multiplier = 1;
        feverEnergy = 0;
        isHyper = false;
        hyperTimer = 0;
        revivedThisRun = false;
        doubledOrbsThisRun = false;
        bossSurgeTriggered = false;

        if (gameMode === "CAMPAIGN" && activeCampaignStage) {
            currentLevel = activeCampaignStage.id;
            activeTheme = CORE_THEMES[activeCampaignStage.themeIdx % CORE_THEMES.length];
            gameSpeed = activeCampaignStage.speed;
        } else {
            gameMode = "ENDLESS";
            activeCampaignStage = null;
            currentLevel = 1;
            activeTheme = CORE_THEMES[0];
            gameSpeed = BASE_SPEED;
        }

        distanceTraveled = 0;
        screenShake = 0;
        lives = activePerk.maxLives || 3;
        chronoCharges = activePerk.startChrono;
        isSlowMo = false;
        slowMoTimer = 0;
        timeScale = 1.0;
        hyperScale = 1.0;
        gridScrollOffset = 0;
        invulnerableTimer = 0;
        orbsCollectedStreak = 0;
        lastWaveType = "";
        deathCause = "CRITICAL COLLISION";
        impactRing = null;
        lastObstacleX = width - getWaveMinGap() + 140;
        lastFrameTime = performance.now();

        if (gameMode === "CAMPAIGN" && activeCampaignStage) {
            stageNameEl.innerText = `SEC ${String(activeCampaignStage.id).padStart(2, "0")}: ${activeCampaignStage.name} (0%)`;
        } else {
            stageNameEl.innerText = `LVL 1: ${activeTheme.name} (0-10,000)`;
        }
        stageBanner.classList.add("hidden");
        if (campaignOverlay) {
            campaignOverlay.classList.remove("active");
            campaignOverlay.classList.add("hidden");
        }
        if (stageClearScreen) {
            stageClearScreen.classList.remove("active");
            stageClearScreen.classList.add("hidden");
        }

        obstacles = [];
        collectibles = [];
        platforms = [];
        railGaps = [];
        boostGates = [];
        particles = [];
        floatingTexts = [];
        onboardingTimer = 5.5;
        turboBoostTimer = 0;

        player.isCeiling = false;
        player.gravityDir = 1;
        player.grounded = true;
        player.vy = 0;
        player.flipsCount = 0;
        player.flipScale = 1;
        player.targetAngle = 0;
        player.angle = 0;
        player.flipSquash = 0;
        player.y = floorY - player.size / 2;
        player.trail = [];

        startScreen.classList.remove("active");
        startScreen.classList.add("hidden");
        if (hud) hud.classList.remove("hidden");
        if (hangarOverlay) {
            hangarOverlay.classList.remove("active");
            hangarOverlay.classList.add("hidden");
        }
        pauseScreen.classList.remove("active");
        pauseScreen.classList.add("hidden");
        gameOverScreen.classList.remove("active");
        gameOverScreen.classList.add("hidden");
        tutorialOverlay.classList.remove("active");
        tutorialOverlay.classList.add("hidden");
        tutorialOverlay.style.display = "none";
        if (countdownOverlay) {
            countdownOverlay.classList.add("hidden");
        }

        updateHUD();
        updateLivesHUD();
        updateAbilityHUD();

        // Launch Hype Floating Encouragement
        pushFloatingText(player.x + 40, player.y - 35, "🚀 YOU'VE GOT THIS! LET'S FLY!", "#00ff88", 1.4, -1.1);

        // Start Non-Copyright Multi-Track Synthwave Arcade Soundtrack
        window.SoundManager.startMusic(126);
        if (window.CrazyGamesSDK && typeof window.CrazyGamesSDK.gameplayStart === "function") {
            window.CrazyGamesSDK.gameplayStart();
        }
    }

    function updateLivesHUD() {
        if (!livesContainer) return;
        const icons = livesContainer.querySelectorAll(".shield-icon");
        icons.forEach((icon, index) => {
            if (index < lives) {
                icon.classList.remove("lost");
            } else {
                icon.classList.add("lost");
            }
        });
    }

    function getObstacleCauseLabel(obs) {
        if (!obs) return "CRITICAL COLLISION";
        if (obs.type === "gap") return "FELL INTO VOID BREACH";
        if (obs.type === "partition") return "HIT LASER GATE";
        if (obs.type === "diamond") return "HIT EMP SPIKE MINE";
        if (obs.type === "crusher") return "HIT HYDRAULIC CRUSHER";
        if (obs.type === "drone") return "HIT PATROL DRONE";
        return "HIT 3D ENERGY BLOCK";
    }

    function takeDamage(obs) {
        if (invulnerableTimer > 0 || isHyper) return;

        lives--;
        screenShake = 16;
        invulnerableTimer = getActivePerk().shieldRecovery || 1.45;
        impactRing = { x: player.x, y: player.y, radius: 12, life: 1.0 };
        updateLivesHUD();

        for (let i = 0; i < 20; i++) {
            spawnParticle(
                player.x,
                player.y,
                (Math.random() - 0.5) * 10,
                (Math.random() - 0.5) * 10,
                Math.random() * 5 + 2,
                "#ff0055",
                1.0,
                0.05
            );
        }

        if (lives <= 0) {
            deathCause = getObstacleCauseLabel(obs);
            gameOver(obs);
        } else {
            window.SoundManager.playCrash();
            pushFloatingText(player.x, player.y - 20, pickRandomLine(SHIELD_RESILIENCE_HYPE), "#ffaa00", 1.15, -1.5);
        }
    }

    function gameOver(lethalObs) {
        state = "GAMEOVER";
        isSlowMo = false;
        isHyper = false;
        timeScale = 1.0;
        window.SoundManager.playGameOver();
        if (window.CrazyGamesSDK && typeof window.CrazyGamesSDK.gameplayStop === "function") {
            window.CrazyGamesSDK.gameplayStop();
        }
        screenShake = 24;
        impactRing = { x: player.x, y: player.y, radius: 14, life: 1.0 };
        if (lethalObs) lethalObs.isLethal = true;

        pushFloatingText(player.x, player.y - 24, `💥 ${deathCause}!`, "#ff0055", 1.4, -1.2);

        for (let i = 0; i < 32; i++) {
            const angle = Math.random() * Math.PI * 2;
            const spd = Math.random() * 8 + 2;
            spawnParticle(
                player.x,
                player.y,
                Math.cos(angle) * spd,
                Math.sin(angle) * spd,
                Math.random() * 6 + 2,
                ["#ff0055", "#ffaa00", "#00f0ff", "#ffffff"][Math.floor(Math.random() * 4)],
                1.0,
                0.03
            );
        }

        const isNewRecord = score > highScore;
        if (isNewRecord) {
            highScore = score;
            if (window.YTPlayables && typeof window.YTPlayables.saveScore === "function") {
                window.YTPlayables.saveScore(highScore);
            }
            if (window.CrazyGamesSDK && typeof window.CrazyGamesSDK.happytime === "function") {
                window.CrazyGamesSDK.happytime();
            }
            newRecordBadge.classList.remove("hidden");
        } else {
            if (window.YTPlayables && typeof window.YTPlayables.submitScore === "function") {
                window.YTPlayables.submitScore(score);
            }
            newRecordBadge.classList.add("hidden");
        }

        if (gameoverCauseEl) {
            gameoverCauseEl.innerText = `⚠ ${deathCause}`;
        }

        if (gameoverMotivationEl) {
            gameoverMotivationEl.innerText = isNewRecord
                ? "🏆 HISTORY MADE! YOU JUST SHATTERED YOUR RECORD!"
                : pickRandomLine(GAMEOVER_MOTIVATIONS);
        }

        // Persist earned Cyber Orbs into player's Hangar Bank
        totalOrbs += runOrbsEarned;
        saveProgressionData();

        const cleanScore = Math.floor(score);
        finalScoreEl.innerText = cleanScore.toLocaleString();
        bestScoreEl.innerText = Math.floor(highScore).toLocaleString();

        // Populate Mission Debrief Rank & Stats
        const grade = getRunGradeInfo(cleanScore);
        if (runRankLetterEl) runRankLetterEl.innerText = grade.letter;
        if (runRankBadgeEl) {
            runRankBadgeEl.className = `run-rank-stamp ${grade.cls}`;
        }
        if (finalLevelEl) {
            finalLevelEl.innerText = `LVL ${currentLevel} • ${activeTheme.name}`;
        }
        if (finalStatsEl) {
            finalStatsEl.innerText = `+${runOrbsEarned} ⚡ • ${runObstaclesSmashed} 💥 • ${runNearMisses} ✨`;
        }
        if (levelProgressBarEl && levelProgressTextEl) {
            const range = getLevelThresholdInfo(currentLevel);
            const intoLevel = Math.max(0, cleanScore - range.min);
            const pct = Math.min(100, (intoLevel / POINTS_PER_LEVEL) * 100);
            levelProgressBarEl.style.width = `${pct}%`;
            if (currentLevel >= 100) {
                levelProgressTextEl.innerText = `${cleanScore.toLocaleString()} • MAX LVL 100 MASTERED!`;
            } else {
                levelProgressTextEl.innerText = `${cleanScore.toLocaleString()} / ${range.max.toLocaleString()} TO LVL ${currentLevel + 1}`;
            }
        }

        if (reviveAdBtn) {
            reviveAdBtn.style.display = revivedThisRun ? "none" : "";
            reviveAdBtn.disabled = false;
        }
        if (doubleOrbsAdBtn) {
            doubleOrbsAdBtn.style.display = (!doubledOrbsThisRun && runOrbsEarned > 0) ? "" : "none";
            doubleOrbsAdBtn.disabled = false;
        }

        if (gameOverDelayTimer) clearTimeout(gameOverDelayTimer);
        gameOverDelayTimer = setTimeout(() => {
            if (state === "GAMEOVER") {
                gameOverScreen.classList.remove("hidden");
                gameOverScreen.classList.add("active");
            }
            gameOverDelayTimer = null;
        }, 420);
    }

    function updateHUD() {
        scoreVal.innerText = Math.floor(score).toLocaleString();
        multVal.innerText = "x" + multiplier;
        feverBar.style.width = Math.max(0, Math.min(100, feverEnergy)) + "%";

        if (!passedRecordThisRun && highScore > 0 && score > highScore) {
            passedRecordThisRun = true;
            window.SoundManager.playLevelUp();
            pushFloatingText(player.x + 50, player.y - 30, "👑 NEW RECORD! YOU'RE UNSTOPPABLE!", "#ffcc00", 1.5, -1.2);
        }

        if (isHyper) {
            const expiringSoon = hyperTimer <= 1.0;
            feverBar.style.background = expiringSoon
                ? "linear-gradient(90deg, #ff0055, #ffaa00)"
                : "linear-gradient(90deg, #ff00ff, #00ffff)";
            feverBar.style.boxShadow = expiringSoon ? "0 0 18px #ff0055" : "0 0 16px #00ffff";
            if (feverLabelEl) {
                feverLabelEl.innerText = expiringSoon ? "⚡ HYPER ENDING!" : `⚡ HYPERDRIVE (${Math.max(0, hyperTimer).toFixed(1)}s)`;
                feverLabelEl.classList.toggle("warning", expiringSoon);
            }
        } else {
            feverBar.style.background = "linear-gradient(90deg, #ff0077, #ffcc00)";
            feverBar.style.boxShadow = "0 0 10px #ffcc00";
            if (feverLabelEl) {
                feverLabelEl.innerText = "HYPER OVERDRIVE";
                feverLabelEl.classList.remove("warning");
            }
        }
    }

    function triggerHyperdrive() {
        isHyper = true;
        hyperTimer = getActivePerk().hyperDuration;
        multiplier = Math.min(5, Math.floor(score / 2500) + 2);
        window.SoundManager.playHyperdrive();
        screenShake = 12;

        pushFloatingText(player.x + 30, player.y - 25, "⚡ HYPER OVERDRIVE!", "#00ffff", 1.2, -1.6);

        for (let i = 0; i < 24; i++) {
            spawnParticle(
                player.x,
                player.y,
                (Math.random() - 0.5) * 12,
                (Math.random() - 0.5) * 12,
                Math.random() * 6 + 2,
                "#ffcc00",
                1.0,
                0.04
            );
        }
    }

    // ==========================================
    // GEOMETRIC COLLISION & BALANCED OBSTACLE SPAWNER
    // ==========================================
    function circleIntersectsRect(cx, cy, cr, rx, ry, rw, rh) {
        const nearestX = Math.max(rx, Math.min(cx, rx + rw));
        const nearestY = Math.max(ry, Math.min(cy, ry + rh));
        const dx = cx - nearestX;
        const dy = cy - nearestY;
        return (dx * dx + dy * dy) < (cr * cr);
    }

    function getWaveMinGap() {
        // Accessible Level 1 spacing that progressively tightens every single level
        const baseGap = Math.max(135, 340 - Math.min(205, (currentLevel - 1) * 22));
        const reactionPad = gameSpeed * 10.5;
        return baseGap + reactionPad;
    }

    function spawnWave(minGap) {
        const gap = minGap || getWaveMinGap();
        const spawnX = Math.max(width + 90, lastObstacleX + gap);
        lastObstacleX = spawnX;

        const trackHeight = floorY - ceilingY;
        const levelOscBoost = Math.min(0.085, (currentLevel - 1) * 0.008);

        // Clean Level-by-Level Obstacle & Track Feature Unlocks
        let options;
        if (gameMode === "CAMPAIGN" && activeCampaignStage && Array.isArray(activeCampaignStage.waves)) {
            options = activeCampaignStage.waves;
        } else if (currentLevel === 1) {
            options = ["block", "partition", "diamond", "platform_run", "rail_gap", "boost_gate"];
        } else if (currentLevel === 2) {
            options = ["block", "partition", "diamond", "dual_block", "zig_gauntlet", "platform_run", "rail_gap", "boost_gate"];
        } else if (currentLevel === 3) {
            options = ["block", "partition", "diamond", "dual_block", "zig_gauntlet", "drone", "platform_run", "rail_gap", "boost_gate"];
        } else if (currentLevel === 4) {
            options = ["partition", "diamond", "dual_block", "zig_gauntlet", "drone", "crusher", "stagger_mines", "platform_run", "rail_gap", "boost_gate"];
        } else if (currentLevel === 5) {
            options = ["partition", "dual_block", "zig_gauntlet", "drone", "crusher", "stagger_mines", "pincer", "dual_crushers", "platform_run", "rail_gap", "boost_gate"];
        } else {
            // Level 6+: All advanced hazards + Swarm Corridor, Platforms, Rail Gaps & Apex Master Gauntlet
            options = ["partition", "zig_gauntlet", "drone", "crusher", "stagger_mines", "pincer", "dual_crushers", "swarm_corridor", "apex_gauntlet", "platform_run", "rail_gap", "boost_gate"];
        }

        // Anti-repetition pick
        let pool = options.filter(opt => opt !== lastWaveType);
        if (!pool.length) pool = options;
        const choice = pool[Math.floor(Math.random() * pool.length)];
        lastWaveType = choice;

        // 1. Ketchapp "Rush" 3D Neon Energy Block
        if (choice === "block") {
            const onCeiling = Math.random() < 0.5;
            const bHeight = Math.min(54, Math.max(38, trackHeight * 0.24));
            obstacles.push({
                type: "block",
                x: spawnX,
                y: onCeiling ? ceilingY : floorY,
                width: 42,
                height: bHeight,
                depth: 16,
                isCeiling: onCeiling
            });

            for (let i = 0; i < 3; i++) {
                collectibles.push({
                    x: spawnX + (i * 45) - 30,
                    y: onCeiling ? floorY - 35 : ceilingY + 35,
                    radius: 11,
                    pulse: 0
                });
            }
        }
        // 2. Dual Alternating 3D Blocks (Rhythmic Quick-Flips for Level 2+)
        else if (choice === "dual_block") {
            const firstCeiling = Math.random() < 0.5;
            const bHeight = Math.min(50, Math.max(36, trackHeight * 0.22));
            const spacing = Math.max(195, gameSpeed * 28);

            obstacles.push({
                type: "block",
                x: spawnX,
                y: firstCeiling ? ceilingY : floorY,
                width: 40,
                height: bHeight,
                depth: 15,
                isCeiling: firstCeiling
            });
            obstacles.push({
                type: "block",
                x: spawnX + spacing,
                y: !firstCeiling ? ceilingY : floorY,
                width: 40,
                height: bHeight,
                depth: 15,
                isCeiling: !firstCeiling
            });
            lastObstacleX = spawnX + spacing;

            collectibles.push({ x: spawnX + spacing * 0.45, y: firstCeiling ? floorY - 35 : ceilingY + 35, radius: 11, pulse: 0 });
            collectibles.push({ x: spawnX + spacing + 75, y: firstCeiling ? ceilingY + 35 : floorY - 35, radius: 11, pulse: 0 });
        }
        // 3. Proportional Laser Partition Gate (Tightens cleanly level by level)
        else if (choice === "partition") {
            const blockTop = Math.random() < 0.5;
            const safeRatio = Math.max(0.24, 0.42 - (currentLevel * 0.015));
            const safePassageHeight = Math.max(player.size * 2.25, trackHeight * safeRatio);
            const wallHeight = Math.max(40, trackHeight - safePassageHeight);

            obstacles.push({
                type: "partition",
                x: spawnX,
                blockTop: blockTop,
                width: 28,
                wallY: blockTop ? ceilingY : (floorY - wallHeight),
                wallHeight: wallHeight
            });

            for (let i = 0; i < 2; i++) {
                collectibles.push({
                    x: spawnX + (i * 45),
                    y: blockTop ? floorY - 35 : ceilingY + 35,
                    radius: 11,
                    pulse: 0
                });
            }
        }
        // 4. Staggered Dual EMP Mines
        else if (choice === "stagger_mines") {
            const spacing = Math.max(155, gameSpeed * 21);
            obstacles.push({
                type: "diamond",
                x: spawnX,
                y: ceilingY + trackHeight * 0.42,
                size: 25,
                rotation: 0
            });
            obstacles.push({
                type: "diamond",
                x: spawnX + spacing,
                y: ceilingY + trackHeight * 0.58,
                size: 25,
                rotation: 0.8
            });
            lastObstacleX = spawnX + spacing;

            collectibles.push({ x: spawnX + spacing * 0.5, y: floorY - 35, radius: 11, pulse: 0 });
            collectibles.push({ x: spawnX + spacing * 0.5, y: ceilingY + 35, radius: 11, pulse: 0 });
        }
        // 5. Sine-Weaving Homing Patrol Drone (Speeds up every level!)
        else if (choice === "drone") {
            const amp = Math.max(30, trackHeight * 0.30);
            obstacles.push({
                type: "drone",
                x: spawnX,
                y: (ceilingY + floorY) / 2,
                centerY: (ceilingY + floorY) / 2,
                amp: amp,
                phase: Math.random() * Math.PI * 2,
                phaseSpeed: 0.065 + levelOscBoost,
                width: 44,
                height: 26
            });
            collectibles.push({ x: spawnX + 35, y: ceilingY + 35, radius: 11, pulse: 0 });
            collectibles.push({ x: spawnX + 35, y: floorY - 35, radius: 11, pulse: 0 });
        }
        // 6. Extending/Retracting Hydraulic Laser Crusher (Faster & deeper every level!)
        else if (choice === "crusher") {
            const onCeiling = Math.random() < 0.5;
            const minH = Math.max(26, trackHeight * 0.14);
            const maxH = Math.min(trackHeight * 0.60, Math.max(72, trackHeight - player.size * 2.35));
            const swingH = Math.max(24, maxH - minH);
            const phase = Math.random() * Math.PI * 2;
            obstacles.push({
                type: "crusher",
                x: spawnX,
                y: onCeiling ? ceilingY : floorY,
                width: 46,
                height: minH + (0.5 + 0.5 * Math.sin(phase)) * swingH,
                minH: minH,
                swingH: swingH,
                phase: phase,
                phaseSpeed: 0.075 + levelOscBoost,
                depth: 16,
                isCeiling: onCeiling
            });
            collectibles.push({
                x: spawnX,
                y: onCeiling ? floorY - 35 : ceilingY + 35,
                radius: 11,
                pulse: 0
            });
        }
        // 7. Scaling Multi-Beat Zig-Zag Gauntlet (3 steps at Lvl 2 -> 5 steps at Lvl 6+!)
        else if (choice === "zig_gauntlet") {
            const firstCeiling = Math.random() < 0.5;
            const bHeight = Math.min(58, Math.max(38, trackHeight * 0.25));
            const spacing = Math.max(142, gameSpeed * 20);
            const steps = Math.min(5, 2 + Math.floor(currentLevel / 2));
            for (let k = 0; k < steps; k++) {
                const isTop = k % 2 === 0 ? firstCeiling : !firstCeiling;
                const ox = spawnX + k * spacing;
                obstacles.push({
                    type: "block",
                    x: ox,
                    y: isTop ? ceilingY : floorY,
                    width: 42,
                    height: bHeight,
                    depth: 16,
                    isCeiling: isTop
                });
                collectibles.push({
                    x: ox,
                    y: isTop ? floorY - 35 : ceilingY + 35,
                    radius: 11,
                    pulse: 0
                });
            }
            lastObstacleX = spawnX + spacing * (steps - 1);
        }
        // 8. Pincer Combo Gate: Block + Mid-Air Drone + Partition Wall (Level 3+)
        else if (choice === "pincer") {
            const firstTop = Math.random() < 0.5;
            const spacing = Math.max(142, gameSpeed * 20);
            const bHeight = Math.min(56, Math.max(38, trackHeight * 0.24));
            const safeRatio = Math.max(0.24, 0.38 - (currentLevel * 0.012));
            const safePassage = Math.max(player.size * 2.25, trackHeight * safeRatio);
            const wallH = Math.max(40, trackHeight - safePassage);

            obstacles.push({
                type: "block",
                x: spawnX,
                y: firstTop ? ceilingY : floorY,
                width: 44,
                height: bHeight,
                depth: 16,
                isCeiling: firstTop
            });
            obstacles.push({
                type: "drone",
                x: spawnX + spacing,
                y: (ceilingY + floorY) / 2,
                centerY: (ceilingY + floorY) / 2,
                amp: Math.max(26, trackHeight * 0.25),
                phase: 0.7,
                phaseSpeed: 0.08 + levelOscBoost,
                width: 44,
                height: 26
            });
            obstacles.push({
                type: "partition",
                x: spawnX + spacing * 2,
                blockTop: !firstTop,
                width: 28,
                wallY: !firstTop ? ceilingY : (floorY - wallH),
                wallHeight: wallH
            });
            lastObstacleX = spawnX + spacing * 2;
            collectibles.push({ x: spawnX + spacing, y: ceilingY + 35, radius: 11, pulse: 0 });
            collectibles.push({ x: spawnX + spacing * 2, y: !firstTop ? floorY - 35 : ceilingY + 35, radius: 11, pulse: 0 });
        }
        // 9. Twin Alternating Hydraulic Crushers (Level 4+)
        else if (choice === "dual_crushers") {
            const firstCeiling = Math.random() < 0.5;
            const spacing = Math.max(165, gameSpeed * 22);
            const minH = Math.max(28, trackHeight * 0.15);
            const maxH = Math.min(trackHeight * 0.60, Math.max(72, trackHeight - player.size * 2.35));
            const swingH = Math.max(24, maxH - minH);
            const pSpeed = 0.08 + levelOscBoost;

            for (let k = 0; k < 2; k++) {
                const isTop = k === 0 ? firstCeiling : !firstCeiling;
                const phase = k * Math.PI;
                obstacles.push({
                    type: "crusher",
                    x: spawnX + k * spacing,
                    y: isTop ? ceilingY : floorY,
                    width: 46,
                    height: minH + (0.5 + 0.5 * Math.sin(phase)) * swingH,
                    minH: minH,
                    swingH: swingH,
                    phase: phase,
                    phaseSpeed: pSpeed,
                    depth: 16,
                    isCeiling: isTop
                });
                collectibles.push({
                    x: spawnX + k * spacing,
                    y: isTop ? floorY - 35 : ceilingY + 35,
                    radius: 11,
                    pulse: 0
                });
            }
            lastObstacleX = spawnX + spacing;
        }
        // 10. Drone Swarm + Laser Partition Corridor (Level 5+)
        else if (choice === "swarm_corridor") {
            const spacing = Math.max(150, gameSpeed * 21);
            const blockTop = Math.random() < 0.5;
            const safeRatio = Math.max(0.24, 0.36 - (currentLevel * 0.01));
            const safePassage = Math.max(player.size * 2.25, trackHeight * safeRatio);
            const wallH = Math.max(40, trackHeight - safePassage);

            obstacles.push({
                type: "drone",
                x: spawnX,
                y: (ceilingY + floorY) / 2,
                centerY: (ceilingY + floorY) / 2,
                amp: Math.max(28, trackHeight * 0.27),
                phase: 0,
                phaseSpeed: 0.085 + levelOscBoost,
                width: 44,
                height: 26
            });
            obstacles.push({
                type: "partition",
                x: spawnX + spacing,
                blockTop: blockTop,
                width: 28,
                wallY: blockTop ? ceilingY : (floorY - wallH),
                wallHeight: wallH
            });
            obstacles.push({
                type: "drone",
                x: spawnX + spacing * 2,
                y: (ceilingY + floorY) / 2,
                centerY: (ceilingY + floorY) / 2,
                amp: Math.max(28, trackHeight * 0.27),
                phase: Math.PI,
                phaseSpeed: 0.09 + levelOscBoost,
                width: 44,
                height: 26
            });
            lastObstacleX = spawnX + spacing * 2;
            collectibles.push({ x: spawnX + spacing, y: blockTop ? floorY - 35 : ceilingY + 35, radius: 11, pulse: 0 });
        }
        // 11. Apex Gauntlet: Crusher -> Floating EMP Mine -> Crusher -> Laser Gate (Level 6+)
        else if (choice === "apex_gauntlet") {
            const spacing = Math.max(145, gameSpeed * 19.5);
            const firstTop = Math.random() < 0.5;
            const minH = Math.max(28, trackHeight * 0.16);
            const maxH = Math.min(trackHeight * 0.58, Math.max(72, trackHeight - player.size * 2.35));
            const swingH = Math.max(24, maxH - minH);
            const safePassage = Math.max(player.size * 2.25, trackHeight * 0.25);
            const wallH = Math.max(40, trackHeight - safePassage);

            obstacles.push({
                type: "crusher",
                x: spawnX,
                y: firstTop ? ceilingY : floorY,
                width: 46,
                height: minH + swingH * 0.7,
                minH: minH,
                swingH: swingH,
                phase: 0.5,
                phaseSpeed: 0.09 + levelOscBoost,
                depth: 16,
                isCeiling: firstTop
            });
            obstacles.push({
                type: "diamond",
                x: spawnX + spacing,
                y: (ceilingY + floorY) / 2,
                size: 26,
                rotation: 0
            });
            obstacles.push({
                type: "crusher",
                x: spawnX + spacing * 2,
                y: !firstTop ? ceilingY : floorY,
                width: 46,
                height: minH + swingH * 0.7,
                minH: minH,
                swingH: swingH,
                phase: 2.6,
                phaseSpeed: 0.09 + levelOscBoost,
                depth: 16,
                isCeiling: !firstTop
            });
            obstacles.push({
                type: "partition",
                x: spawnX + spacing * 3,
                blockTop: firstTop,
                width: 28,
                wallY: firstTop ? ceilingY : (floorY - wallH),
                wallHeight: wallH
            });
            lastObstacleX = spawnX + spacing * 3;
            collectibles.push({ x: spawnX + spacing, y: firstTop ? floorY - 35 : ceilingY + 35, radius: 11, pulse: 0 });
            collectibles.push({ x: spawnX + spacing * 3, y: firstTop ? floorY - 35 : ceilingY + 35, radius: 11, pulse: 0 });
        }
        // 12. Elevated Neon Mid-Track Platform Run (Ride Top OR Underside!)
        else if (choice === "platform_run") {
            const pWidth = Math.min(250, Math.max(180, width * 0.22));
            const pY = ceilingY + trackHeight * (Math.random() < 0.5 ? 0.44 : 0.56);
            const onTop = Math.random() < 0.5;
            platforms.push({
                x: spawnX + pWidth * 0.35,
                y: pY,
                width: pWidth,
                height: 14
            });
            // Optional rail block directly below/above to reward landing on platform
            obstacles.push({
                type: "block",
                x: spawnX + pWidth * 0.35,
                y: onTop ? floorY : ceilingY,
                width: 40,
                height: Math.min(48, Math.max(32, trackHeight * 0.2)),
                depth: 14,
                isCeiling: !onTop
            });
            for (let i = 0; i < 3; i++) {
                collectibles.push({
                    x: spawnX + pWidth * 0.1 + i * 52,
                    y: pY + (onTop ? -26 : 26),
                    radius: 11,
                    pulse: i * 0.5
                });
            }
            lastObstacleX = spawnX + pWidth * 0.7;
        }
        // 13. Void Rail Breach Gap (Forces flip away from broken rail!)
        else if (choice === "rail_gap") {
            const onCeiling = Math.random() < 0.5;
            const gapWidth = Math.min(210, Math.max(130, gameSpeed * 17));
            railGaps.push({
                x: spawnX + gapWidth * 0.3,
                width: gapWidth,
                isCeiling: onCeiling
            });
            for (let i = 0; i < 3; i++) {
                collectibles.push({
                    x: spawnX + gapWidth * 0.1 + i * 48,
                    y: onCeiling ? (floorY - 34) : (ceilingY + 34),
                    radius: 11,
                    pulse: i * 0.4
                });
            }
            lastObstacleX = spawnX + gapWidth * 0.65;
        }
        // 14. Turbo Overdrive Boost Ring
        else if (choice === "boost_gate") {
            const gateY = ceilingY + trackHeight * (0.28 + Math.random() * 0.44);
            boostGates.push({
                x: spawnX,
                y: gateY,
                radius: 26,
                collected: false,
                pulse: 0
            });
            collectibles.push({ x: spawnX + 60, y: gateY, radius: 11, pulse: 0 });
            collectibles.push({ x: spawnX + 108, y: gateY, radius: 11, pulse: 0.4 });
            lastObstacleX = spawnX + 110;
        }
        // 15. Floating Rotating Spiked EMP Mine
        else {
            obstacles.push({
                type: "diamond",
                x: spawnX,
                y: (ceilingY + floorY) / 2,
                size: 26,
                rotation: 0
            });

            collectibles.push({ x: spawnX, y: ceilingY + 35, radius: 11, pulse: 0 });
            collectibles.push({ x: spawnX, y: floorY - 35, radius: 11, pulse: 0 });
        }
    }

    // Delta-Time-Normalized Game Update Loop
    function update(dtScale, dtSec) {
        if (screenShake > 0.1) screenShake *= Math.pow(0.88, dtScale);
        else screenShake = 0;

        if (impactRing) {
            impactRing.radius += 5.5 * dtScale;
            impactRing.life -= 0.045 * dtScale;
            if (impactRing.life <= 0) impactRing = null;
        }

        // Background Outer Stars
        for (let star of backgroundStars) {
            star.x -= star.speed * (isHyper ? 2.4 : 1) * dtScale;
            if (star.x < 0) star.x = width;
        }

        player.spinAngle += 0.08 * dtScale;

        if (state !== "PLAYING") {
            if (state === "MENU") {
                const menuSpeed = 3.2 * dtScale;
                gridScrollOffset = (gridScrollOffset + menuSpeed * 2.1) % 55;
                for (let m of bgMountains) {
                    m.x -= menuSpeed * 0.14;
                    if (m.x + m.w < -40) m.x += Math.max(1600, width + 500);
                }
                for (let b of bgCity) {
                    b.x -= menuSpeed * 0.32;
                    if (b.x + b.w < -40) b.x += Math.max(1600, width + 500);
                }
                for (let sl of speedLines) {
                    sl.x -= menuSpeed * 1.3;
                    if (sl.x + sl.len < 0) sl.x = width + sl.len;
                }
                player.y = (floorY - player.size / 2) + Math.sin(Date.now() / 240) * 5;
                for (let t of player.trail) {
                    t.x -= menuSpeed * 1.2;
                    t.alpha -= 0.08 * dtScale;
                }
                player.trail.unshift({ x: player.x - 14, y: player.y, alpha: 0.65, isHyper: false });
                while (player.trail.length > 10) player.trail.pop();
                drawSkinPreview();
            }
            if (state === "GAMEOVER") {
                // Keep letting impact particles fade naturally on Game Over
                for (let i = particles.length - 1; i >= 0; i--) {
                    const p = particles[i];
                    p.x += p.vx * dtScale;
                    p.y += p.vy * dtScale;
                    p.life -= p.decay * dtScale;
                    if (p.life <= 0) particles.splice(i, 1);
                }
                for (let i = floatingTexts.length - 1; i >= 0; i--) {
                    const ft = floatingTexts[i];
                    ft.y += ft.vy * dtScale;
                    ft.life -= 0.022 * dtScale;
                    if (ft.life <= 0) floatingTexts.splice(i, 1);
                }
            }
            return;
        }

        if (onboardingTimer > 0) {
            onboardingTimer = Math.max(0, onboardingTimer - dtSec);
        }
        if (turboBoostTimer > 0) {
            turboBoostTimer = Math.max(0, turboBoostTimer - dtSec);
        }

        // Smooth Chrono Slow-Mo & Hyper Overdrive Speed Easing
        const targetTimeScale = isSlowMo ? 0.5 : 1.0;
        timeScale += (targetTimeScale - timeScale) * (1 - Math.pow(0.82, dtScale));

        const targetHyperScale = isHyper ? 1.75 : (turboBoostTimer > 0 ? 1.25 : 1.0);
        hyperScale += (targetHyperScale - hyperScale) * (1 - Math.pow(0.84, dtScale));

        if (isSlowMo) {
            slowMoTimer -= dtSec;
            if (slowMoTimer <= 0) {
                isSlowMo = false;
                slowMoTimer = 0;
            }
            updateAbilityHUD();
        }

        // Progressive Level-by-Level Speed Escalation + 1.75x Supersonic Hyper Overdrive Surge
        const levelBaseSpeed = BASE_SPEED + Math.min(13.5, (currentLevel - 1) * 1.15);
        const survivalBonus = Math.min(3.0, distanceTraveled / 20000);
        gameSpeed = Math.max(gameSpeed, levelBaseSpeed + survivalBonus);

        const effectiveSpeed = gameSpeed * timeScale * hyperScale * dtScale;

        const activePerk = getActivePerk();
        distanceTraveled += effectiveSpeed;
        gridScrollOffset = (gridScrollOffset + effectiveSpeed * 2.1) % 55;

        const parallaxSpan = Math.max(1600, width + 500);
        for (let m of bgMountains) {
            m.x -= effectiveSpeed * 0.14;
            if (m.x + m.w < -40) m.x += parallaxSpan;
        }
        for (let b of bgCity) {
            b.x -= effectiveSpeed * 0.34;
            if (b.x + b.w < -40) b.x += parallaxSpan;
        }

        score += (isHyper ? 3.0 : 1.0) * multiplier * activePerk.scoreMult * 0.16 * dtScale * timeScale * hyperScale;
        advanceMissionProgress("score", Math.floor(score), true);

        // Scroll deterministic speed lines
        for (let sl of speedLines) {
            sl.x -= effectiveSpeed * (isHyper ? 2.4 : 1.6);
            if (sl.x + sl.len < 0) sl.x = width + sl.len;
        }

        // Update 10,000-Point Level Progression (or Campaign Stage Completion)
        updateThemeProgression();

        if (gameMode === "CAMPAIGN" && activeCampaignStage && distanceTraveled >= activeCampaignStage.targetDist) {
            completeCampaignStage();
            return;
        }

        if (invulnerableTimer > 0) {
            invulnerableTimer = Math.max(0, invulnerableTimer - dtSec);
        }

        if (isHyper) {
            hyperTimer -= dtSec;
            feverEnergy = Math.max(0, (hyperTimer / activePerk.hyperDuration) * 100);
            if (hyperTimer <= 0) {
                isHyper = false;
                hyperTimer = 0;
                multiplier = 1;
                feverEnergy = 0;
                // Brief 0.55s grace buffer when exiting Hyperdrive so obstacles right at expiry feel fair
                invulnerableTimer = Math.max(invulnerableTimer, 0.55);
            }
        }

        // Scroll Platforms, Rail Gaps & Boost Gates
        for (let i = platforms.length - 1; i >= 0; i--) {
            platforms[i].x -= effectiveSpeed;
            if (platforms[i].x + platforms[i].width < -120) platforms.splice(i, 1);
        }
        for (let i = railGaps.length - 1; i >= 0; i--) {
            railGaps[i].x -= effectiveSpeed;
            if (railGaps[i].x + railGaps[i].width < -120) railGaps.splice(i, 1);
        }
        for (let i = boostGates.length - 1; i >= 0; i--) {
            const g = boostGates[i];
            g.x -= effectiveSpeed;
            g.pulse += 0.12 * dtScale;
            if (!g.collected && Math.hypot(player.x - g.x, player.y - g.y) < g.radius + player.hitRadius + 10) {
                g.collected = true;
                const boostPts = 150 * multiplier;
                score += boostPts;
                turboBoostTimer = 0.65;
                window.SoundManager.playNearMiss();
                pushFloatingText(g.x, g.y - 20, `⚡ TURBO +${boostPts}`, "#00ff88", 1.1, -1.6);
                if (!isHyper) {
                    feverEnergy = Math.min(100, feverEnergy + 22);
                    if (feverEnergy >= 100) triggerHyperdrive();
                }
                for (let k = 0; k < 10; k++) {
                    spawnParticle(g.x, g.y, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, 3.5, "#00ff88", 1.0, 0.06);
                }
            }
            if (g.x < -80 || g.collected) boostGates.splice(i, 1);
        }

        // True Snappy Gravity Physics + Mid-Track Platform Landing & Void Gap Detection
        const prevY = player.y;
        const wasGrounded = player.grounded;
        const gravAccel = 2.75 * (0.88 + (activePerk.flipRate - 0.36) * 2.0);
        player.vy += player.gravityDir * gravAccel * dtScale;
        player.vy = Math.max(-27, Math.min(27, player.vy));
        player.y += player.vy * dtScale;
        player.grounded = false;

        // 1. Check Mid-Track Platforms (Land on top if falling down, underside if rising up)
        for (let p of platforms) {
            if (player.x + player.hitRadius >= p.x - p.width / 2 && player.x - player.hitRadius <= p.x + p.width / 2) {
                const topSurface = p.y - p.height / 2 - player.size / 2;
                const botSurface = p.y + p.height / 2 + player.size / 2;
                if (player.gravityDir > 0 && prevY <= topSurface + 12 && player.y >= topSurface) {
                    player.y = topSurface;
                    player.vy = 0;
                    player.grounded = true;
                    break;
                } else if (player.gravityDir < 0 && prevY >= botSurface - 12 && player.y <= botSurface) {
                    player.y = botSurface;
                    player.vy = 0;
                    player.grounded = true;
                    break;
                }
            }
        }

        // 2. Check Floor & Ceiling Rails (Unless over an active Void Breach Gap!)
        if (!player.grounded) {
            const floorLimit = floorY - player.size / 2;
            const ceilLimit = ceilingY + player.size / 2;

            if (player.gravityDir > 0 && player.y >= floorLimit) {
                const overFloorGap = !isHyper && railGaps.some(
                    g => !g.isCeiling && player.x > (g.x - g.width / 2 + 10) && player.x < (g.x + g.width / 2 - 10)
                );
                if (!overFloorGap) {
                    player.y = floorLimit;
                    player.vy = 0;
                    player.grounded = true;
                }
            } else if (player.gravityDir < 0 && player.y <= ceilLimit) {
                const overCeilGap = !isHyper && railGaps.some(
                    g => g.isCeiling && player.x > (g.x - g.width / 2 + 10) && player.x < (g.x + g.width / 2 - 10)
                );
                if (!overCeilGap) {
                    player.y = ceilLimit;
                    player.vy = 0;
                    player.grounded = true;
                }
            }
        }

        // Landing sparks when touching any rail or platform
        if (player.grounded && !wasGrounded) {
            for (let k = 0; k < 5; k++) {
                spawnParticle(
                    player.x,
                    player.y + (player.gravityDir * player.size * 0.42),
                    -Math.random() * 4 - 1,
                    -player.gravityDir * (Math.random() * 2.5 + 0.5),
                    2.5,
                    player.isCeiling ? "#ff0077" : activeTheme.rail,
                    0.85,
                    0.09
                );
            }
        }

        // 3. Handle Falling Through a Void Breach Gap
        if (player.y < ceilingY - 30 || player.y > floorY + 30) {
            const fellTop = player.y < ceilingY;
            if (isHyper) {
                player.gravityDir = fellTop ? 1 : -1;
                player.isCeiling = player.gravityDir < 0;
                player.targetAngle = player.isCeiling ? Math.PI : 0;
                player.y = fellTop ? (ceilingY + player.size / 2) : (floorY - player.size / 2);
                player.vy = 0;
            } else {
                takeDamage({ type: "gap" });
                if (lives <= 0) return;
                player.gravityDir = fellTop ? 1 : -1;
                player.isCeiling = player.gravityDir < 0;
                player.targetAngle = player.isCeiling ? Math.PI : 0;
                player.y = player.isCeiling ? (ceilingY + player.size / 2) : (floorY - player.size / 2);
                player.vy = 0;
                player.grounded = true;
            }
        }

        // Smooth visual craft tilt based on vertical velocity + upright/inverted vertical flip scale
        const pitchTilt = Math.max(-0.35, Math.min(0.35, player.vy * 0.015));
        player.angle += (pitchTilt - player.angle) * (1 - Math.pow(1 - 0.34, dtScale));
        const targetFlipScale = player.isCeiling ? -1 : 1;
        player.flipScale += (targetFlipScale - player.flipScale) * (1 - Math.pow(1 - 0.36, dtScale));
        if (player.flipSquash > 0.01) player.flipSquash *= Math.pow(0.82, dtScale);
        else player.flipSquash = 0;

        // Player Trail (Scrolls left with world speed to form a crisp streaming wake)
        for (let t of player.trail) {
            t.x -= effectiveSpeed * 1.25;
            t.alpha -= 0.075 * dtScale;
        }
        player.trail.unshift({ x: player.x - 12, y: player.y, alpha: 0.78, isHyper: isHyper });
        const maxTrail = isHyper ? 18 : 11;
        while (player.trail.length > maxTrail) player.trail.pop();

        // Floating Text Updates
        for (let i = floatingTexts.length - 1; i >= 0; i--) {
            const ft = floatingTexts[i];
            ft.y += ft.vy * dtScale;
            ft.life -= 0.025 * dtScale;
            if (ft.life <= 0) floatingTexts.splice(i, 1);
        }

        // Scroll obstacle cursor with world & spawn next wave at right edge when gap is clear
        lastObstacleX -= effectiveSpeed;
        const waveGap = getWaveMinGap();
        if (lastObstacleX <= (width + 90) - waveGap) {
            spawnWave(waveGap);
        }

        // Update Obstacles & Fair Geometric Collision Check (Against Actual Player Y)
        for (let i = obstacles.length - 1; i >= 0; i--) {
            const obs = obstacles[i];
            obs.x -= effectiveSpeed;
            if (obs.type === "diamond") {
                obs.rotation += 0.05 * dtScale * timeScale;
            } else if (obs.type === "drone") {
                obs.phase += obs.phaseSpeed * dtScale * timeScale;
                obs.y = obs.centerY + Math.sin(obs.phase) * obs.amp;
            } else if (obs.type === "crusher") {
                obs.phase += obs.phaseSpeed * dtScale * timeScale;
                obs.height = obs.minH + (0.5 + 0.5 * Math.sin(obs.phase)) * obs.swingH;
            }

            let hit = false;

            // 1. 3D Neon Block / Hydraulic Crusher Geometric Collision
            if (obsTypeIsBlock(obs.type)) {
                const rectY = obs.isCeiling ? obs.y : (obs.y - obs.height);
                hit = circleIntersectsRect(
                    player.x, player.y, player.hitRadius,
                    obs.x - obs.width * 0.42, rectY + 2,
                    obs.width * 0.84, obs.height - 4
                );
            }
            // 2. Rush Laser Partition Wall Geometric Collision
            else if (obs.type === "partition") {
                hit = circleIntersectsRect(
                    player.x, player.y, player.hitRadius,
                    obs.x - obs.width * 0.42, obs.wallY,
                    obs.width * 0.84, obs.wallHeight
                );
            }
            // 3. Sine-Weaving Homing Patrol Drone Collision
            else if (obs.type === "drone") {
                hit = circleIntersectsRect(
                    player.x, player.y, player.hitRadius,
                    obs.x - obs.width * 0.44, obs.y - obs.height * 0.44,
                    obs.width * 0.88, obs.height * 0.88
                );
            }
            // 4. Spiked EMP Mine Geometric Collision
            else if (obs.type === "diamond") {
                const dist = Math.hypot(player.x - obs.x, player.y - obs.y);
                if (dist < player.hitRadius + obs.size * 0.56) hit = true;
            }

            if (hit) {
                if (isHyper) {
                    const smashPts = activePerk.smashBonus;
                    window.SoundManager.playSmash();
                    screenShake = 8;
                    score += smashPts;
                    runObstaclesSmashed++;
                    advanceMissionProgress("smash", 1);

                    pushFloatingText(obs.x, obs.y || player.y, `SMASH! +${smashPts}`, "#ff0077", 1.0, -2.0);

                    for (let p = 0; p < 12; p++) {
                        spawnParticle(
                            obs.x,
                            obs.y || player.y,
                            (Math.random() - 0.5) * 10 + 3,
                            (Math.random() - 0.5) * 10,
                            Math.random() * 5 + 2,
                            "#ff0077",
                            1.0,
                            0.05
                        );
                    }
                    obstacles.splice(i, 1);
                    continue;
                } else if (invulnerableTimer <= 0) {
                    takeDamage(obs);
                    if (lives <= 0) return; // Keep lethal obstacle visible on canvas for death clarity!
                    obstacles.splice(i, 1);
                    continue;
                }
            } else if (!obs.nearMissAwarded && !isHyper && invulnerableTimer <= 0 && obs.x < player.x - 8 && obs.x > player.x - 42) {
                let clearDist = 999;
                if (obs.type === "diamond") {
                    clearDist = Math.hypot(player.x - obs.x, player.y - obs.y) - (player.hitRadius + obs.size * 0.56);
                } else if (obs.type === "drone") {
                    const topY = obs.y - obs.height * 0.44;
                    const closestY = Math.max(topY, Math.min(player.y, topY + obs.height * 0.88));
                    clearDist = Math.abs(player.y - closestY) - player.hitRadius;
                } else if (obsTypeIsBlock(obs.type)) {
                    const rectY = obs.isCeiling ? obs.y : (obs.y - obs.height);
                    const closestY = Math.max(rectY, Math.min(player.y, rectY + obs.height));
                    clearDist = Math.abs(player.y - closestY) - player.hitRadius;
                } else if (obs.type === "partition") {
                    const closestY = Math.max(obs.wallY, Math.min(player.y, obs.wallY + obs.wallHeight));
                    clearDist = Math.abs(player.y - closestY) - player.hitRadius;
                }
                if (clearDist > 0 && clearDist <= 38) {
                    obs.nearMissAwarded = true;
                    const nmPts = 75 * multiplier;
                    score += nmPts;
                    runNearMisses++;
                    advanceMissionProgress("near_miss", 1);
                    window.SoundManager.playNearMiss();
                    pushFloatingText(player.x + 28, player.y - 24, `⚡ NEAR MISS! +${nmPts}`, "#00f0ff", 0.95, -1.5);
                }
            }

            if (obs.x < -80) {
                obstacles.splice(i, 1);
            }
        }

        // Collectibles (Magnetic Pull)
        for (let i = collectibles.length - 1; i >= 0; i--) {
            const c = collectibles[i];
            c.x -= effectiveSpeed;

            const dx = player.x - c.x;
            const dy = player.y - c.y;
            const dist = Math.hypot(dx, dy);

            if (dist > 0.001 && dist < activePerk.magnetRadius) {
                c.x += (dx / dist) * 8.5 * dtScale;
                c.y += (dy / dist) * 8.5 * dtScale;
            }

            if (dist < player.hitRadius + c.radius + 8) {
                const pts = 50 * multiplier;
                score += pts;
                orbsCollectedStreak++;
                runOrbsEarned++;
                advanceMissionProgress("orbs", 1);

                pushFloatingText(c.x, c.y - 12, `+${pts}`, "#ffea00", 0.85, -1.4);

                if (orbsCollectedStreak % 15 === 0 && lives < 3) {
                    lives++;
                    updateLivesHUD();
                    window.SoundManager.playHyperdrive();
                    pushFloatingText(player.x, player.y - 25, "🛡️ SHIELD RESTORED! KEEP SHINING!", "#00ff88", 1.2, -1.6);
                } else if (orbsCollectedStreak % 5 === 0) {
                    pushFloatingText(player.x + 30, player.y - 34, pickRandomLine(LIVE_STREAK_HYPE), "#00ff88", 1.2, -1.5);
                }

                if (!isHyper) {
                    feverEnergy = Math.min(100, feverEnergy + activePerk.hyperPerOrb);
                    if (feverEnergy >= 100) {
                        triggerHyperdrive();
                    }
                }
                window.SoundManager.playOrb(multiplier);

                for (let p = 0; p < 6; p++) {
                    spawnParticle(
                        c.x,
                        c.y,
                        (Math.random() - 0.5) * 5,
                        (Math.random() - 0.5) * 5,
                        Math.random() * 3 + 1.5,
                        "#ffcc00",
                        1.0,
                        0.08
                    );
                }
                collectibles.splice(i, 1);
                continue;
            }

            if (c.x < -40) {
                collectibles.splice(i, 1);
            }
        }

        // Particle System
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx * dtScale;
            p.y += p.vy * dtScale;
            p.life -= p.decay * dtScale;
            if (p.life <= 0) particles.splice(i, 1);
        }

        updateHUD();
    }

    // ==========================================
    // 10/10 SYNTHWAVE OUTRUN SUN RENDERER (Cinematic, Atmospheric & Dimmer)
    // ==========================================
    function drawOutrunSun(x, y, radius, theme) {
        ctx.save();
        // Slightly dimmer & atmospheric so it never blinds or distracts from the track
        ctx.globalAlpha = isSlowMo ? 0.45 : 0.60;

        // Subtle gentle breathing pulse
        const pulse = 1.0 + Math.sin(Date.now() / 900) * 0.02;
        const r = radius * pulse;

        // 1. Outer Atmospheric Corona Glow (Soft radial falloff)
        const coronaGrad = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.0);
        coronaGrad.addColorStop(0, colorWithAlpha(theme.accent, "40"));
        coronaGrad.addColorStop(0.45, colorWithAlpha(theme.rail, "18"));
        coronaGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = coronaGrad;
        ctx.beginPath();
        ctx.arc(x, y, r * 2.0, 0, Math.PI * 2);
        ctx.fill();

        // 2. Glowing Core of the Sun (Warm multi-stop gradient)
        const sunGrad = ctx.createLinearGradient(x, y - r, x, y + r);
        const palette = theme.sunGrad || ["#ffeeaa", "#ffaa44", theme.rail, theme.accent, "#160228"];
        sunGrad.addColorStop(0, "#fff5dd");
        sunGrad.addColorStop(0.25, "#ffcc44");
        sunGrad.addColorStop(0.60, theme.rail);
        sunGrad.addColorStop(0.85, theme.accent);
        sunGrad.addColorStop(1, "#120220");

        // Clip to circle so sun slices are cleanly bounded
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.clip();

        ctx.fillStyle = sunGrad;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);

        // 3. Classic 80s Outrun Horizontal Slice Cutouts on lower half of sun
        const numStripes = 6;
        const startY = y + r * 0.06;
        const stripeHeight = (r * 0.94) / numStripes;

        for (let i = 0; i < numStripes; i++) {
            const stripeY = startY + (i * stripeHeight);
            const cutHeight = 2.0 + (i * 2.4);
            ctx.fillStyle = isSlowMo ? "#08182b" : theme.bgMid;
            ctx.fillRect(x - r - 5, stripeY, r * 2 + 10, cutHeight);
        }

        ctx.restore(); // end clip

        // 4. Soft Ethereal Outer Neon Rim
        ctx.strokeStyle = theme.rail;
        ctx.lineWidth = 2.0;
        ctx.shadowBlur = 14;
        ctx.shadowColor = theme.rail;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();

        // 5. Soft Laser Horizon Beam (Fades smoothly to zero at ends - NO harsh solid line!)
        const flareGrad = ctx.createLinearGradient(x - r * 2.0, y, x + r * 2.0, y);
        flareGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
        flareGrad.addColorStop(0.3, "rgba(255, 255, 255, 0.2)");
        flareGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.65)");
        flareGrad.addColorStop(0.7, "rgba(255, 255, 255, 0.2)");
        flareGrad.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.strokeStyle = flareGrad;
        ctx.lineWidth = 1.4;
        ctx.shadowBlur = 10;
        ctx.shadowColor = theme.rail;
        ctx.beginPath();
        ctx.moveTo(x - r * 2.0, y);
        ctx.lineTo(x + r * 2.0, y);
        ctx.stroke();

        ctx.restore();
    }

    // ==========================================
    // PARALLAX SYNTHWAVE MOUNTAINS & CYBER CITY SKYLINE
    // ==========================================
    function drawParallaxSkyline(theme) {
        const baseLine = floorY;
        const ceilLine = ceilingY;
        const midTrack = (ceilLine + baseLine) * 0.5;

        // 1. Distant Mountain Ridge Silhouette
        ctx.save();
        ctx.fillStyle = isSlowMo ? "rgba(8, 28, 52, 0.55)" : colorWithAlpha(theme.bgMid, "cc");
        ctx.strokeStyle = colorWithAlpha(theme.accent, "44");
        ctx.lineWidth = 1.4;
        for (let m of bgMountains) {
            ctx.beginPath();
            ctx.moveTo(m.x, baseLine);
            ctx.lineTo(m.x + m.w * 0.5, baseLine - m.h);
            ctx.lineTo(m.x + m.w, baseLine);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        // 2. Nearer Cyberpunk Megacity Skyline + Neon Windows
        for (let b of bgCity) {
            const topY = baseLine - b.h;
            ctx.fillStyle = "rgba(6, 9, 24, 0.86)";
            ctx.fillRect(b.x, topY, b.w, b.h);

            ctx.strokeStyle = colorWithAlpha(theme.rail, "38");
            ctx.lineWidth = 1;
            ctx.strokeRect(b.x, topY, b.w, b.h);

            // Rooftop spire beacon
            if (b.spire) {
                ctx.beginPath();
                ctx.moveTo(b.x + b.w * 0.5, topY);
                ctx.lineTo(b.x + b.w * 0.5, topY - 14);
                ctx.stroke();
                ctx.fillStyle = b.seed % 2 === 0 ? "#ff0077" : theme.rail;
                ctx.fillRect(b.x + b.w * 0.5 - 1.5, topY - 16, 3, 3);
            }

            // Lit cyber windows
            ctx.fillStyle = (b.seed % 2 === 0) ? colorWithAlpha(theme.rail, "45") : "rgba(255, 0, 128, 0.30)";
            for (let wy = topY + 8; wy < baseLine - 10; wy += 11) {
                for (let wc = 0; wc < b.winCols; wc++) {
                    if (((wc + Math.floor(wy)) + b.seed) % 3 !== 0) {
                        ctx.fillRect(b.x + 6 + wc * 9, wy, 4, 5);
                    }
                }
            }
        }
        ctx.restore();
    }

    // ==========================================
    // 5 DETAILED CYBER CRAFT AVATARS RENDERER
    // ==========================================
    function drawPlayerCraft(c, x, y, angle, size, hyper, slow, theme, skinId, flipScale) {
        c.save();
        c.translate(x, y);
        c.rotate(angle);
        c.scale(1, typeof flipScale === "number" ? flipScale : 1);

        const glowColor = hyper ? "#ffea00" : (slow ? "#00ffff" : theme.rail);
        const trimColor = hyper ? "#ffffff" : "#ff0077";
        const hullDark = "#0d1b3e";
        const hullMid = "#104578";
        c.shadowBlur = hyper ? 26 : (slow ? 22 : 16);
        c.shadowColor = glowColor;

        // Animated Plasma Thruster Flame behind all craft
        const flicker = 0.82 + Math.sin(Date.now() * 0.045) * 0.22;
        const flameLen = size * (hyper ? 1.05 : 0.78) * flicker;
        const flameGrad = c.createLinearGradient(-size * 0.35, 0, -size * 0.35 - flameLen, 0);
        flameGrad.addColorStop(0, "#ffffff");
        flameGrad.addColorStop(0.35, glowColor);
        flameGrad.addColorStop(1, "rgba(0, 240, 255, 0)");
        c.fillStyle = flameGrad;
        c.beginPath();
        c.moveTo(-size * 0.36, -size * 0.16);
        c.lineTo(-size * 0.36 - flameLen, 0);
        c.lineTo(-size * 0.36, size * 0.16);
        c.closePath();
        c.fill();

        // 1. NEON VIPER (Cover-Art Sleek Cyan Delta Jet Fighter)
        if (skinId === "viper") {
            // Swept wings
            c.fillStyle = hullMid;
            c.strokeStyle = glowColor;
            c.lineWidth = 1.6;
            c.beginPath();
            c.moveTo(size * 0.68, 0);
            c.lineTo(size * 0.05, -size * 0.24);
            c.lineTo(-size * 0.42, -size * 0.56);
            c.lineTo(-size * 0.52, -size * 0.44);
            c.lineTo(-size * 0.34, -size * 0.18);
            c.lineTo(-size * 0.48, 0);
            c.lineTo(-size * 0.34, size * 0.18);
            c.lineTo(-size * 0.52, size * 0.44);
            c.lineTo(-size * 0.42, size * 0.56);
            c.lineTo(size * 0.05, size * 0.24);
            c.closePath();
            c.fill();
            c.stroke();

            // Bright neon fuselage spine
            c.fillStyle = glowColor;
            c.beginPath();
            c.moveTo(size * 0.72, 0);
            c.lineTo(-size * 0.15, -size * 0.18);
            c.lineTo(-size * 0.44, -size * 0.12);
            c.lineTo(-size * 0.44, size * 0.12);
            c.lineTo(-size * 0.15, size * 0.18);
            c.closePath();
            c.fill();

            // Wingtip accents
            c.fillStyle = "#ffcc00";
            c.fillRect(-size * 0.48, -size * 0.54, size * 0.12, size * 0.09);
            c.fillRect(-size * 0.48, size * 0.45, size * 0.12, size * 0.09);

            // Magenta/White Glass Canopy
            c.fillStyle = trimColor;
            c.strokeStyle = "#ffffff";
            c.lineWidth = 1.1;
            c.beginPath();
            c.moveTo(size * 0.36, 0);
            c.lineTo(size * 0.04, -size * 0.11);
            c.lineTo(-size * 0.18, 0);
            c.lineTo(size * 0.04, size * 0.11);
            c.closePath();
            c.fill();
            c.stroke();
        }
        // 2. PLASMA CORE (Dual-Gyroscope Rings + Armored Hex Reactor)
        else if (skinId === "plasma") {
            c.save();
            c.rotate(player.spinAngle * 2.2);
            c.strokeStyle = glowColor;
            c.lineWidth = 2;
            c.beginPath();
            c.ellipse(0, 0, size * 0.68, size * 0.22, 0, 0, Math.PI * 2);
            c.stroke();
            c.rotate(Math.PI / 2);
            c.strokeStyle = "#ffffff";
            c.globalAlpha = 0.75;
            c.beginPath();
            c.ellipse(0, 0, size * 0.62, size * 0.2, 0, 0, Math.PI * 2);
            c.stroke();
            c.restore();

            c.save();
            c.rotate(-player.spinAngle * 1.4);
            const r = size * 0.44;
            c.fillStyle = hullDark;
            c.strokeStyle = glowColor;
            c.lineWidth = 2;
            c.beginPath();
            for (let k = 0; k < 6; k++) {
                const a = (Math.PI * 2 * k) / 6;
                const px = Math.cos(a) * r;
                const py = Math.sin(a) * r;
                if (k === 0) c.moveTo(px, py);
                else c.lineTo(px, py);
            }
            c.closePath();
            c.fill();
            c.stroke();

            c.fillStyle = "#ffffff";
            c.beginPath();
            c.moveTo(0, -r * 0.48);
            c.lineTo(r * 0.48, 0);
            c.lineTo(0, r * 0.48);
            c.lineTo(-r * 0.48, 0);
            c.closePath();
            c.fill();
            c.restore();
        }
        // 3. CYBER SHURIKEN (Razor-sharp 4-blade neon ninja star)
        else if (skinId === "shuriken") {
            c.save();
            c.rotate(player.spinAngle * 4);
            c.fillStyle = glowColor;
            c.strokeStyle = "#ffffff";
            c.lineWidth = 1.4;
            for (let i = 0; i < 4; i++) {
                c.rotate(Math.PI / 2);
                c.beginPath();
                c.moveTo(0, -size * 0.10);
                c.lineTo(size * 0.68, -size * 0.04);
                c.lineTo(size * 0.24, size * 0.24);
                c.lineTo(0, size * 0.10);
                c.closePath();
                c.fill();
                c.stroke();
            }
            c.fillStyle = "#060a1e";
            c.strokeStyle = trimColor;
            c.lineWidth = 1.8;
            c.beginPath();
            c.moveTo(0, -size * 0.17);
            c.lineTo(size * 0.17, 0);
            c.lineTo(0, size * 0.17);
            c.lineTo(-size * 0.17, 0);
            c.closePath();
            c.fill();
            c.stroke();
            c.restore();
        }
        // 4. STEALTH JET (Heavy Forward-Swept Crimson/Cyan Interceptor)
        else if (skinId === "interceptor") {
            c.fillStyle = "#1a0c2e";
            c.strokeStyle = trimColor;
            c.lineWidth = 1.8;
            c.beginPath();
            c.moveTo(size * 0.72, 0);
            c.lineTo(size * 0.10, -size * 0.22);
            c.lineTo(-size * 0.38, -size * 0.60);
            c.lineTo(-size * 0.52, -size * 0.48);
            c.lineTo(-size * 0.28, 0);
            c.lineTo(-size * 0.52, size * 0.48);
            c.lineTo(-size * 0.38, size * 0.60);
            c.lineTo(size * 0.10, size * 0.22);
            c.closePath();
            c.fill();
            c.stroke();

            c.fillStyle = glowColor;
            c.beginPath();
            c.moveTo(size * 0.56, 0);
            c.lineTo(0, -size * 0.12);
            c.lineTo(-size * 0.24, 0);
            c.lineTo(0, size * 0.12);
            c.closePath();
            c.fill();
        }
        // 5. QUANTUM PRISM (Dual counter-rotating 3D faceted crystal starfighter)
        else if (skinId === "prism") {
            c.save();
            c.rotate(-player.spinAngle * 1.2 + Math.PI / 4);
            c.strokeStyle = glowColor;
            c.lineWidth = 1.8;
            c.beginPath();
            c.moveTo(0, -size * 0.58);
            c.lineTo(size * 0.58, 0);
            c.lineTo(0, size * 0.58);
            c.lineTo(-size * 0.58, 0);
            c.closePath();
            c.stroke();
            c.restore();

            c.save();
            c.rotate(player.spinAngle * 1.8);
            c.fillStyle = glowColor;
            c.strokeStyle = "#ffffff";
            c.lineWidth = 1.5;
            c.beginPath();
            c.moveTo(0, -size * 0.48);
            c.lineTo(size * 0.48, 0);
            c.lineTo(0, size * 0.48);
            c.lineTo(-size * 0.48, 0);
            c.closePath();
            c.fill();
            c.stroke();

            c.fillStyle = "rgba(255, 255, 255, 0.9)";
            c.beginPath();
            c.moveTo(0, -size * 0.24);
            c.lineTo(size * 0.24, 0);
            c.lineTo(0, size * 0.24);
            c.lineTo(-size * 0.24, 0);
            c.closePath();
            c.fill();
            c.restore();
        }

        c.restore();
    }

    // ==========================================
    // RENDER CANVAS (10/10 High-Octane Aesthetics)
    // ==========================================
    function drawFloatingAndOnboarding() {
        for (let ft of floatingTexts) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, ft.life);
            ctx.fillStyle = ft.color;
            ctx.font = `900 ${Math.floor(15 * ft.scale)}px 'Orbitron', sans-serif`;
            ctx.textAlign = "center";
            ctx.fillText(ft.text, ft.x, ft.y);
            ctx.restore();
        }
        if (onboardingTimer > 0 && state === "PLAYING") {
            const fade = Math.min(1, onboardingTimer / 1.0);
            ctx.save();
            ctx.globalAlpha = fade * 0.92;
            const hintY = ceilingY + (floorY - ceilingY) * 0.5;
            const msg = width <= 820
                ? "TAP TOP / BOTTOM TO FLIP GRAVITY"
                : "PRESS SPACE / W / S / ↑ / ↓ TO FLIP GRAVITY";
            ctx.font = `900 ${width <= 820 ? 12 : 16}px 'Orbitron', sans-serif`;
            ctx.textAlign = "center";
            ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
            ctx.fillText(msg, width * 0.5, hintY);
            ctx.restore();
        }
    }

    function draw() {
        if (window.Renderer3D && window.Renderer3D.isReady) {
            ctx.clearRect(0, 0, width, height);
            window.Renderer3D.render({
                width,
                height,
                ceilingY,
                floorY,
                state,
                theme: activeTheme,
                skinId: SKINS[currentSkinIndex].id,
                isHyper,
                isSlowMo,
                turboBoostTimer,
                invulnerableTimer,
                screenShake,
                gridScrollOffset,
                distanceTraveled,
                bossSurge: bossSurgeTriggered,
                player,
                obstacles,
                platforms,
                boostGates,
                collectibles,
                particles
            });
            drawFloatingAndOnboarding();
            return;
        }

        ctx.save();

        if (screenShake > 0.5) {
            const shakeX = (Math.random() - 0.5) * screenShake;
            const shakeY = (Math.random() - 0.5) * screenShake;
            ctx.translate(shakeX, shakeY);
        }

        // 1. Dynamic Wallpaper Gradient
        const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
        bgGrad.addColorStop(0, activeTheme.bgTop);
        bgGrad.addColorStop(0.5, isHyper ? "#200830" : (isSlowMo ? "#08182b" : activeTheme.bgMid));
        bgGrad.addColorStop(1, activeTheme.bgBot);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, height);

        // 2. Authentic 80s Synthwave Outrun Sun on Horizon (Slightly dimmer & atmospheric)
        const sunRadius = Math.min(width, height) * 0.18;
        drawOutrunSun(width * 0.5, (ceilingY + floorY) * 0.5, sunRadius, activeTheme);

        // 2b. Multi-Layer Parallax Synthwave Mountains & Cyberpunk Skyline
        drawParallaxSkyline(activeTheme);

        // 3. Multi-layer Twinkling Stars
        for (let star of backgroundStars) {
            ctx.fillStyle = `rgba(220, 240, 255, ${star.alpha})`;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();
        }

        // 4. 3D Perspective Grid on Ceiling & Floor (Synchronized with Game Speed & Hyper Overdrive!)
        const horizonY = (ceilingY + floorY) * 0.5;
        ctx.strokeStyle = isHyper ? "rgba(255, 0, 170, 0.30)" : colorWithAlpha(activeTheme.accent, "28");
        ctx.lineWidth = isHyper ? 1.5 : 1.2;

        // Ceiling Grid Lines
        for (let y = ceilingY; y >= 0; y -= 24) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
        // Floor Grid Lines
        for (let y = floorY; y <= height; y += 24) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
        // Vanishing Perspective Fans scrolling LEFT past the craft
        for (let x = -width * 0.4; x < width * 1.5; x += 55) {
            const drawX = x - gridScrollOffset;
            const horizonX = width * 0.5 + (drawX - width * 0.5) * 0.15;
            ctx.beginPath();
            ctx.moveTo(horizonX, horizonY);
            ctx.lineTo(drawX, height);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(horizonX, horizonY);
            ctx.lineTo(drawX, 0);
            ctx.stroke();
        }

        // 5. Segmented Track Rails (With Glowing Void Breach Gaps!)
        const railColor = isHyper ? "#ff00aa" : (isSlowMo ? "#00ffff" : activeTheme.rail);
        function drawRailWithGaps(yPos, isCeil) {
            const gaps = railGaps
                .filter(g => g.isCeiling === isCeil)
                .map(g => ({ start: Math.max(0, g.x - g.width / 2), end: Math.min(width, g.x + g.width / 2), raw: g }))
                .filter(g => g.end > 0 && g.start < width)
                .sort((a, b) => a.start - b.start);

            ctx.save();
            ctx.strokeStyle = railColor;
            ctx.lineWidth = isSlowMo ? 5 : 4;
            ctx.shadowBlur = isHyper ? 24 : (isSlowMo ? 22 : 16);
            ctx.shadowColor = railColor;

            let cursor = 0;
            for (let g of gaps) {
                if (g.start > cursor) {
                    ctx.beginPath();
                    ctx.moveTo(cursor, yPos);
                    ctx.lineTo(g.start, yPos);
                    ctx.stroke();
                }
                cursor = Math.max(cursor, g.end);
            }
            if (cursor < width) {
                ctx.beginPath();
                ctx.moveTo(cursor, yPos);
                ctx.lineTo(width, yPos);
                ctx.stroke();
            }

            // Draw Void Breach Portal Warning Effects at Gaps
            for (let g of gaps) {
                const gw = g.end - g.start;
                const voidGrad = ctx.createLinearGradient(0, yPos, 0, isCeil ? 0 : height);
                voidGrad.addColorStop(0, "rgba(255, 0, 68, 0.35)");
                voidGrad.addColorStop(1, "rgba(5, 0, 14, 0.92)");
                ctx.fillStyle = voidGrad;
                ctx.shadowBlur = 0;
                ctx.fillRect(g.start, isCeil ? 0 : yPos, gw, isCeil ? yPos : (height - yPos));

                // Glowing crimson gap end-caps
                ctx.fillStyle = "#ff0055";
                ctx.shadowBlur = 14;
                ctx.shadowColor = "#ff0055";
                ctx.fillRect(g.start - 3, yPos - 6, 6, 12);
                ctx.fillRect(g.end - 3, yPos - 6, 6, 12);
            }
            ctx.restore();
        }
        drawRailWithGaps(ceilingY, true);
        drawRailWithGaps(floorY, false);

        // 5b. Elevated Neon Mid-Track Platforms
        for (let p of platforms) {
            ctx.save();
            const px = p.x - p.width / 2;
            const py = p.y - p.height / 2;
            ctx.shadowBlur = 16;
            ctx.shadowColor = "#00f0ff";
            ctx.fillStyle = "rgba(8, 22, 54, 0.95)";
            ctx.fillRect(px, py, p.width, p.height);
            ctx.strokeStyle = "#00f0ff";
            ctx.lineWidth = 2;
            ctx.strokeRect(px, py, p.width, p.height);
            // Center energy core line
            ctx.fillStyle = "#ffcc00";
            ctx.fillRect(px + 8, p.y - 1.5, p.width - 16, 3);
            ctx.restore();
        }

        // 5c. Turbo Overdrive Boost Rings
        for (let g of boostGates) {
            ctx.save();
            ctx.translate(g.x, g.y);
            ctx.shadowBlur = 22;
            ctx.shadowColor = "#00ff88";
            ctx.strokeStyle = "#00ff88";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(0, 0, g.radius * 0.55, g.radius, 0, 0, Math.PI * 2);
            ctx.stroke();

            ctx.rotate(g.pulse);
            ctx.strokeStyle = "#ffcc00";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, g.radius * 0.72, 0, Math.PI * 1.2);
            ctx.stroke();
            ctx.restore();
        }

        // 6. Collectible Faceted Quantum Crystals (Redesigned Crystal-Star Shape + Orbiting Sparkles!)
        for (let c of collectibles) {
            c.pulse += 0.09;
            const cr = c.radius * (1.05 + Math.sin(c.pulse) * 0.10);
            ctx.save();
            ctx.translate(c.x, c.y);

            // Soft golden energy aura
            ctx.shadowBlur = 16;
            ctx.shadowColor = "#ffea00";

            // Outer counter-rotating hexagonal crystal cage
            ctx.save();
            ctx.rotate(-c.pulse * 0.6);
            ctx.strokeStyle = "rgba(255, 224, 64, 0.85)";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
                const ang = (Math.PI * 2 * k) / 6;
                const hx = Math.cos(ang) * (cr * 1.15);
                const hy = Math.sin(ang) * (cr * 1.15);
                if (k === 0) ctx.moveTo(hx, hy);
                else ctx.lineTo(hx, hy);
            }
            ctx.closePath();
            ctx.stroke();
            ctx.restore();

            // Spinning 4-point faceted golden star crystal
            ctx.save();
            ctx.rotate(c.pulse * 0.9);
            ctx.fillStyle = "#ffcc00";
            ctx.beginPath();
            for (let k = 0; k < 8; k++) {
                const rad = (k % 2 === 0) ? (cr * 1.08) : (cr * 0.44);
                const ang = (Math.PI * k) / 4;
                const sx = Math.cos(ang) * rad;
                const sy = Math.sin(ang) * rad;
                if (k === 0) ctx.moveTo(sx, sy);
                else ctx.lineTo(sx, sy);
            }
            ctx.closePath();
            ctx.fill();

            // Hot white inner diamond facet
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.moveTo(0, -cr * 0.46);
            ctx.lineTo(cr * 0.46, 0);
            ctx.lineTo(0, cr * 0.46);
            ctx.lineTo(-cr * 0.46, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            ctx.restore();
        }

        // 7. Ketchapp "Rush"-Style 3D Obstacles
        for (let obs of obstacles) {
            ctx.save();

            // A) 3D Neon Energy Block & Extending Hydraulic Crusher
            if (obsTypeIsBlock(obs.type)) {
                const isCrusher = obs.type === "crusher";
                const w = obs.width;
                const h = obs.height;
                const d = obs.depth;
                const baseY = obs.y;
                const topY = obs.isCeiling ? obs.y + h : obs.y - h;
                const rectY = obs.isCeiling ? baseY : topY;

                ctx.shadowBlur = 20;
                ctx.shadowColor = isCrusher ? "#aa00ff" : "#ff0055";

                // 3D Top Bevel Face
                ctx.fillStyle = isCrusher ? "#7700cc" : "#cc0044";
                ctx.beginPath();
                ctx.moveTo(obs.x - w / 2, rectY);
                ctx.lineTo(obs.x - w / 2 + d, rectY - (obs.isCeiling ? -d : d));
                ctx.lineTo(obs.x + w / 2 + d, rectY - (obs.isCeiling ? -d : d));
                ctx.lineTo(obs.x + w / 2, rectY);
                ctx.closePath();
                ctx.fill();

                // 3D Side Bevel Face
                ctx.fillStyle = isCrusher ? "#440077" : "#88002e";
                ctx.beginPath();
                ctx.moveTo(obs.x + w / 2, rectY);
                ctx.lineTo(obs.x + w / 2 + d, rectY - (obs.isCeiling ? -d : d));
                ctx.lineTo(obs.x + w / 2 + d, (obs.isCeiling ? baseY + h : baseY) - (obs.isCeiling ? -d : d));
                ctx.lineTo(obs.x + w / 2, obs.isCeiling ? baseY + h : baseY);
                ctx.closePath();
                ctx.fill();

                // Front Neon Face
                ctx.fillStyle = isCrusher ? "#cc00ff" : "#ff0055";
                ctx.fillRect(obs.x - w / 2, rectY, w, h);

                if (isCrusher) {
                    // Hydraulic piston warning stripes + razor crusher cap
                    ctx.fillStyle = "#ffcc00";
                    const capY = obs.isCeiling ? (rectY + h - 9) : rectY;
                    ctx.fillRect(obs.x - w / 2, capY, w, 9);
                    ctx.strokeStyle = "#ffffff";
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(obs.x - w * 0.25, rectY + 4);
                    ctx.lineTo(obs.x - w * 0.25, rectY + h - 4);
                    ctx.moveTo(obs.x + w * 0.25, rectY + 4);
                    ctx.lineTo(obs.x + w * 0.25, rectY + h - 4);
                    ctx.stroke();
                } else {
                    // Hazard Warning Chevrons on Front Face
                    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(obs.x - w * 0.3, rectY + h * 0.3);
                    ctx.lineTo(obs.x, rectY + h * 0.5);
                    ctx.lineTo(obs.x + w * 0.3, rectY + h * 0.3);
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.moveTo(obs.x - w * 0.3, rectY + h * 0.55);
                    ctx.lineTo(obs.x, rectY + h * 0.75);
                    ctx.lineTo(obs.x + w * 0.3, rectY + h * 0.55);
                    ctx.stroke();

                    // Bright Glowing Core
                    ctx.fillStyle = "#ff88aa";
                    ctx.fillRect(obs.x - w * 0.15, rectY + h * 0.35, w * 0.3, h * 0.3);
                }

                // Neon Outer Wireframe
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 1.5;
                ctx.strokeRect(obs.x - w / 2, rectY, w, h);
            }
            // B) Ketchapp "Rush" Laser Partition Wall
            else if (obs.type === "partition") {
                ctx.fillStyle = "#ffaa00";
                ctx.shadowBlur = 22;
                ctx.shadowColor = "#ffaa00";
                ctx.fillRect(obs.x - obs.width / 2, obs.wallY, obs.width, obs.wallHeight);

                // Holographic Scanlines
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 2;
                for (let y = obs.wallY; y < obs.wallY + obs.wallHeight; y += 12) {
                    ctx.beginPath();
                    ctx.moveTo(obs.x - obs.width / 2, y);
                    ctx.lineTo(obs.x + obs.width / 2, y);
                    ctx.stroke();
                }

                // Glowing Warning Beacon at wall edge
                const beaconY = obs.blockTop ? (obs.wallY + obs.wallHeight) : obs.wallY;
                ctx.fillStyle = "#ff0055";
                ctx.shadowBlur = 16;
                ctx.shadowColor = "#ff0055";
                ctx.beginPath();
                ctx.arc(obs.x, beaconY, 7, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = "#ffffff";
                ctx.beginPath();
                ctx.arc(obs.x, beaconY, 3, 0, Math.PI * 2);
                ctx.fill();
            }
            // C) Mid-Air Plasma EMP Spike Mine (Recognizable Hazard!)
            else if (obs.type === "diamond") {
                ctx.translate(obs.x, obs.y);
                ctx.rotate(obs.rotation);

                const pulse = 1.0 + Math.sin(Date.now() * 0.008) * 0.12;
                const mineR = obs.size * 0.65 * pulse;

                ctx.shadowBlur = 22;
                ctx.shadowColor = "#ff0044";

                // 1. Spikes / Hazard Prongs (8 sharp metallic spikes radiating outwards)
                ctx.fillStyle = "#ff0044";
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 1.5;

                for (let i = 0; i < 8; i++) {
                    const ang = (Math.PI * 2 * i) / 8;
                    const spikeLen = obs.size * 1.05;
                    ctx.save();
                    ctx.rotate(ang);
                    ctx.beginPath();
                    ctx.moveTo(-4, 0);
                    ctx.lineTo(0, -spikeLen);
                    ctx.lineTo(4, 0);
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();
                    ctx.restore();
                }

                // 2. Central Armored Octagonal Mine Shell (Sharper sci-fi look!)
                const mineGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, mineR);
                mineGrad.addColorStop(0, "#ffffff");
                mineGrad.addColorStop(0.35, "#ff0044");
                mineGrad.addColorStop(0.85, "#660018");
                mineGrad.addColorStop(1, "#220008");

                ctx.fillStyle = mineGrad;
                ctx.beginPath();
                for (let k = 0; k < 8; k++) {
                    const ang = (Math.PI * 2 * k) / 8;
                    const ox = Math.cos(ang) * mineR;
                    const oy = Math.sin(ang) * mineR;
                    if (k === 0) ctx.moveTo(ox, oy);
                    else ctx.lineTo(ox, oy);
                }
                ctx.closePath();
                ctx.fill();

                // 3. Rotating Inner Diamond Hazard Emblem
                ctx.strokeStyle = "#ffea00";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(0, -mineR * 0.7);
                ctx.lineTo(mineR * 0.7, 0);
                ctx.lineTo(0, mineR * 0.7);
                ctx.lineTo(-mineR * 0.7, 0);
                ctx.closePath();
                ctx.stroke();

                // 4. Central Warning Core
                ctx.fillStyle = "#ffffff";
                ctx.beginPath();
                ctx.moveTo(0, -mineR * 0.34);
                ctx.lineTo(mineR * 0.34, 0);
                ctx.lineTo(0, mineR * 0.34);
                ctx.lineTo(-mineR * 0.34, 0);
                ctx.closePath();
                ctx.fill();

                // 5. Electric arc spark flashes
                ctx.strokeStyle = "rgba(255, 234, 0, 0.7)";
                ctx.lineWidth = 1.5;
                for (let a = 0; a < 3; a++) {
                    const arcAngle = (Date.now() * 0.01 + a * 2.1) % (Math.PI * 2);
                    const arcDist = mineR * 1.35;
                    ctx.beginPath();
                    ctx.moveTo(Math.cos(arcAngle) * (mineR * 0.8), Math.sin(arcAngle) * (mineR * 0.8));
                    ctx.lineTo(Math.cos(arcAngle + 0.3) * arcDist, Math.sin(arcAngle + 0.3) * arcDist);
                    ctx.stroke();
                }
            }
            // D) Sine-Weaving Homing Patrol Drone (Sleek Hunter Wing + Laser Sight!)
            else if (obs.type === "drone") {
                const dw = obs.width;
                const dh = obs.height;
                ctx.shadowBlur = 22;
                ctx.shadowColor = "#ff2266";

                // Threat laser scanner beam ahead of drone
                ctx.strokeStyle = "rgba(255, 34, 102, 0.35)";
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(obs.x - dw * 0.5, obs.y);
                ctx.lineTo(obs.x - dw * 2.2, obs.y);
                ctx.stroke();

                // Sleek swept-wing chevron chassis pointing left
                ctx.fillStyle = "#ff0044";
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(obs.x - dw * 0.55, obs.y);
                ctx.lineTo(obs.x + dw * 0.35, obs.y - dh * 0.55);
                ctx.lineTo(obs.x + dw * 0.15, obs.y);
                ctx.lineTo(obs.x + dw * 0.35, obs.y + dh * 0.55);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Blazing yellow-white thruster eye
                ctx.fillStyle = "#ffcc00";
                ctx.beginPath();
                ctx.moveTo(obs.x - dw * 0.25, obs.y);
                ctx.lineTo(obs.x + dw * 0.05, obs.y - dh * 0.22);
                ctx.lineTo(obs.x + dw * 0.05, obs.y + dh * 0.22);
                ctx.closePath();
                ctx.fill();
            }

            if (obs.isLethal) {
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 3.5;
                ctx.shadowBlur = 24;
                ctx.shadowColor = "#ffffff";
                if (obs.type === "diamond") {
                    ctx.beginPath();
                    ctx.arc(0, 0, obs.size * 1.15, 0, Math.PI * 2);
                    ctx.stroke();
                } else if (obs.type === "drone") {
                    ctx.strokeRect(obs.x - obs.width * 0.55, obs.y - obs.height * 0.55, obs.width * 1.05, obs.height * 1.1);
                } else if (obs.type === "partition") {
                    ctx.strokeRect(obs.x - obs.width / 2 - 2, obs.wallY - 2, obs.width + 4, obs.wallHeight + 4);
                } else if (obsTypeIsBlock(obs.type)) {
                    const rectY = obs.isCeiling ? obs.y : (obs.y - obs.height);
                    ctx.strokeRect(obs.x - obs.width / 2 - 2, rectY - 2, obs.width + 4, obs.height + 4);
                }
            }

            ctx.restore();
        }

        // 8. Player Trail (Dynamic Unlocked Engine Trail!)
        for (let idx = 0; idx < player.trail.length; idx++) {
            const t = player.trail[idx];
            if (t.alpha <= 0) continue;
            ctx.save();
            ctx.globalAlpha = Math.max(0, t.alpha * 0.6);
            let trailColor = activeTheme.rail;
            if (t.isHyper) {
                trailColor = "#ff00aa";
            } else if (isSlowMo) {
                trailColor = "#00ffff";
            } else if (activeTrailId === "solar") {
                trailColor = idx % 2 === 0 ? "#ffcc00" : "#ff6600";
            } else if (activeTrailId === "crimson") {
                trailColor = idx % 2 === 0 ? "#ff0055" : "#ff55aa";
            } else if (activeTrailId === "quantum") {
                trailColor = `hsl(${(Date.now() * 0.4 + idx * 24) % 360}, 100%, 60%)`;
            }
            const taper = Math.max(0.18, 1 - (idx / Math.max(1, player.trail.length)));
            ctx.fillStyle = trailColor;
            ctx.beginPath();
            ctx.arc(t.x, t.y, player.size * 0.26 * taper, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // 9. Draw Player Craft (With Squash-Stretch Flip Juice & Hyper Warning!)
        if (state !== "GAMEOVER") {
            const isBlinking = invulnerableTimer > 0 && Math.floor(invulnerableTimer * 15) % 2 === 0;
            const hyperWarningBlink = isHyper && hyperTimer <= 1.0 && Math.floor(hyperTimer * 14) % 2 === 0;

            if (!isBlinking) {
                if (invulnerableTimer > 0) {
                    ctx.save();
                    ctx.strokeStyle = "rgba(0, 255, 136, 0.78)";
                    ctx.lineWidth = 2.5;
                    ctx.beginPath();
                    ctx.arc(player.x, player.y, player.size * 0.76, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.restore();
                } else if (isHyper) {
                    ctx.save();
                    ctx.strokeStyle = hyperWarningBlink ? "rgba(255, 0, 85, 0.9)" : "rgba(255, 234, 0, 0.75)";
                    ctx.lineWidth = hyperWarningBlink ? 3.5 : 2.5;
                    ctx.beginPath();
                    ctx.arc(player.x, player.y, player.size * 0.85, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.restore();
                }

                ctx.save();
                if (player.flipSquash > 0.01) {
                    ctx.translate(player.x, player.y);
                    ctx.scale(1 + player.flipSquash * 0.25, 1 - player.flipSquash * 0.22);
                    ctx.translate(-player.x, -player.y);
                }

                drawPlayerCraft(
                    ctx,
                    player.x,
                    player.y,
                    player.angle,
                    player.size,
                    isHyper && !hyperWarningBlink,
                    isSlowMo,
                    activeTheme,
                    SKINS[currentSkinIndex].id,
                    player.flipScale
                );
                ctx.restore();
            }
        }

        // Impact Shockwave Ring (On Damage / Death)
        if (impactRing) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, impactRing.life);
            ctx.strokeStyle = "#ff0055";
            ctx.lineWidth = 3.5;
            ctx.shadowBlur = 18;
            ctx.shadowColor = "#ff0055";
            ctx.beginPath();
            ctx.arc(impactRing.x, impactRing.y, impactRing.radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // 10. Deterministic Hyperspeed Lines (Zero Flicker!)
        if (gameSpeed >= 5.6 || isHyper) {
            ctx.save();
            ctx.strokeStyle = isHyper ? "rgba(255, 0, 170, 0.30)" : "rgba(255, 255, 255, 0.20)";
            ctx.lineWidth = 1.4;
            const limit = isHyper ? speedLines.length : 8;
            for (let i = 0; i < limit; i++) {
                const sl = speedLines[i];
                const ly = ceilingY + sl.yRatio * (floorY - ceilingY);
                ctx.beginPath();
                ctx.moveTo(sl.x, ly);
                ctx.lineTo(sl.x - sl.len, ly);
                ctx.stroke();
            }
            ctx.restore();
        }

        // 11. Chrono Slow-Mo & Hyper Overdrive Peripheral Edge Vignette
        if (timeScale < 0.96) {
            const slowStrength = Math.max(0, (1.0 - timeScale) * 2.0);
            ctx.save();
            ctx.strokeStyle = `rgba(0, 240, 255, ${(0.11 * slowStrength).toFixed(3)})`;
            ctx.lineWidth = 2;
            for (let y = 0; y < height; y += 10) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(width, y);
                ctx.stroke();
            }
            ctx.restore();
        }
        if (isHyper || timeScale < 0.96) {
            ctx.save();
            const vigGrad = ctx.createRadialGradient(
                width * 0.5, height * 0.5, Math.min(width, height) * 0.32,
                width * 0.5, height * 0.5, Math.max(width, height) * 0.72
            );
            vigGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
            vigGrad.addColorStop(1, isHyper ? "rgba(255, 0, 150, 0.22)" : "rgba(0, 220, 255, 0.16)");
            ctx.fillStyle = vigGrad;
            ctx.fillRect(0, 0, width, height);
            ctx.restore();
        }

        // 12. Floating Score Numbers Juice (+50, +100, SMASH! +200)
        for (let ft of floatingTexts) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, ft.life);
            ctx.font = width <= 500 ? "900 12px 'Orbitron', 'Segoe UI', sans-serif" : "900 15px 'Orbitron', 'Segoe UI', sans-serif";
            const tw = ctx.measureText(ft.text).width;
            const drawX = Math.max(12, Math.min(width - 12 - tw, ft.x));
            ctx.fillStyle = ft.color;
            ctx.strokeStyle = "#000000";
            ctx.lineWidth = 3;
            ctx.strokeText(ft.text, drawX, ft.y, width - 24);
            ctx.fillText(ft.text, drawX, ft.y, width - 24);
            ctx.restore();
        }

        // 13. Particles
        for (let p of particles) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // 14. In-Gameplay Non-Blocking Onboarding Prompt (Auto-hides after 2 flips or 5.5s)
        if (state === "PLAYING" && onboardingTimer > 0 && player.flipsCount < 2) {
            const alpha = Math.min(1, onboardingTimer / 1.2);
            ctx.save();
            ctx.globalAlpha = alpha * 0.92;
            const label = width <= 820 ? "TAP TOP / BOTTOM TO FLIP GRAVITY" : "SPACE / ↑ ↓ / CLICK TO FLIP GRAVITY";
            ctx.font = "900 13px 'Orbitron', 'Segoe UI', sans-serif";
            const tw = ctx.measureText(label).width;
            const bw = tw + 34;
            const bx = width * 0.5 - bw * 0.5;
            const by = floorY - 52;
            ctx.fillStyle = "rgba(6, 12, 34, 0.86)";
            ctx.strokeStyle = "#00f0ff";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(bx, by, bw, 32, 16);
            else ctx.rect(bx, by, bw, 32);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#ffffff";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(label, width * 0.5, by + 16);
            ctx.restore();
        }

        ctx.restore();
    }

    function loop(now) {
        const currentNow = typeof now === "number" ? now : performance.now();
        const rawMs = Math.max(1, currentNow - lastFrameTime);
        lastFrameTime = currentNow;
        const dtScale = Math.min(2.5, Math.max(0.2, rawMs / 16.6667));
        const dtSec = Math.min(0.045, rawMs / 1000);

        update(dtScale, dtSec);
        draw();
        requestAnimationFrame(loop);
    }

    function syncAudioUI() {
        if (!window.SoundManager) return;
        const muted = window.SoundManager.isMuted();
        const volPct = Math.round(window.SoundManager.getVolume() * 100);
        if (muteBtn) muteBtn.innerText = muted ? "🔇" : "🔊";
        if (volumeSlider) volumeSlider.value = muted ? 0 : volPct;
        if (volumeValueEl) volumeValueEl.innerText = muted ? "MUTE" : `${volPct}%`;
    }

    return {
        init: function () {
            if (hud) hud.classList.add("hidden");
            window.addEventListener("resize", resize);
            if (window.Renderer3D && typeof window.Renderer3D.init === "function") {
                window.Renderer3D.init();
            }
            resize();

            canvas.addEventListener("pointerdown", handlePointer);

            document.addEventListener("keydown", (e) => {
                if (state === "COUNTDOWN") {
                    e.preventDefault();
                    return; // Ignore all controls during countdown
                }

                if (e.code === "KeyE" || e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyC") {
                    if (e.repeat) return;
                    e.preventDefault();
                    if (state === "PLAYING") activateSlowMo();
                    return;
                }

                if (e.code === "KeyP" || e.code === "Escape") {
                    if (e.repeat) return;
                    if (e.code === "Escape" && hangarOverlay && hangarOverlay.classList.contains("active")) {
                        e.preventDefault();
                        window.SoundManager.playMenuClick();
                        closeHangar();
                        return;
                    }
                    if (e.code === "Escape" && tutorialOverlay.classList.contains("active")) {
                        e.preventDefault();
                        window.SoundManager.playMenuClick();
                        closeTutorial();
                        return;
                    }
                    if (state === "PLAYING") GameEngine.pause();
                    else if (state === "PAUSED") GameEngine.resume();
                    return;
                }

                if (state === "MENU" || state === "GAMEOVER") {
                    if (e.repeat) return;
                    if (tutorialOverlay.classList.contains("active")) {
                        if (e.code === "Escape") {
                            e.preventDefault();
                            closeTutorial();
                        }
                        return;
                    }
                    if (hangarOverlay && hangarOverlay.classList.contains("active")) {
                        if (e.code === "ArrowLeft") {
                            e.preventDefault();
                            window.SoundManager.playMenuClick();
                            selectSkin(currentSkinIndex - 1);
                        } else if (e.code === "ArrowRight") {
                            e.preventDefault();
                            window.SoundManager.playMenuClick();
                            selectSkin(currentSkinIndex + 1);
                        } else if (e.code === "Enter") {
                            e.preventDefault();
                            window.SoundManager.playMenuClick();
                            startGame();
                        }
                        return;
                    }
                    if (e.code === "ArrowLeft") {
                        e.preventDefault();
                        window.SoundManager.playMenuClick();
                        selectSkin(currentSkinIndex - 1);
                        return;
                    } else if (e.code === "ArrowRight") {
                        e.preventDefault();
                        window.SoundManager.playMenuClick();
                        selectSkin(currentSkinIndex + 1);
                        return;
                    }
                    if (e.code === "Space" || e.code === "Enter") {
                        // Prevent skipping the death impact debrief during the 420ms transition
                        if (state === "GAMEOVER" && !gameOverScreen.classList.contains("active")) {
                            return;
                        }
                        e.preventDefault();
                        window.SoundManager.playMenuClick();
                        startGame();
                    }
                    return;
                }

                if (state !== "PLAYING") return;

                if (e.repeat) return; // Never let key-hold auto-repeat double-flip the craft!

                if (e.code === "ArrowUp" || e.code === "KeyW") {
                    e.preventDefault();
                    goToCeiling();
                } else if (e.code === "ArrowDown" || e.code === "KeyS") {
                    e.preventDefault();
                    goToFloor();
                } else if (e.code === "Space") {
                    e.preventDefault();
                    toggleGravity();
                }
            });

            playBtn.addEventListener("click", () => {
                window.SoundManager.playMenuClick();
                gameMode = "ENDLESS";
                activeCampaignStage = null;
                startGame();
            });
            if (campaignBtn) {
                campaignBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    window.SoundManager.playMenuClick();
                    openCampaign();
                });
            }
            if (closeCampaignBtn) {
                closeCampaignBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    window.SoundManager.playMenuClick();
                    closeCampaign();
                });
            }
            if (tabCraftsBtn) {
                tabCraftsBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    window.SoundManager.playMenuClick();
                    setHangarTab("crafts");
                });
            }
            if (tabUpgradesBtn) {
                tabUpgradesBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    window.SoundManager.playMenuClick();
                    setHangarTab("upgrades");
                });
            }
            if (nextStageBtn) {
                nextStageBtn.addEventListener("click", () => {
                    window.SoundManager.playMenuClick();
                    if (activeCampaignStage && activeCampaignStage.id < CAMPAIGN_STAGES.length) {
                        startCampaignStage(activeCampaignStage.id + 1);
                    }
                });
            }
            if (replayStageBtn) {
                replayStageBtn.addEventListener("click", () => {
                    window.SoundManager.playMenuClick();
                    if (activeCampaignStage) startCampaignStage(activeCampaignStage.id);
                });
            }
            if (stagesMenuBtn) {
                stagesMenuBtn.addEventListener("click", () => {
                    window.SoundManager.playMenuClick();
                    if (stageClearScreen) {
                        stageClearScreen.classList.remove("active");
                        stageClearScreen.classList.add("hidden");
                    }
                    returnToHangar();
                    openCampaign();
                });
            }
            if (reviveAdBtn) {
                reviveAdBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    window.SoundManager.playMenuClick();
                    revivePlayer();
                });
            }
            if (doubleOrbsAdBtn) {
                doubleOrbsAdBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    window.SoundManager.playMenuClick();
                    doubleOrbsReward();
                });
            }
            retryBtn.addEventListener("click", () => {
                window.SoundManager.playMenuClick();
                startGame();
            });
            resumeBtn.addEventListener("click", () => {
                window.SoundManager.playMenuClick();
                GameEngine.resume();
            });
            restartFromPauseBtn.addEventListener("click", () => {
                window.SoundManager.playMenuClick();
                startGame();
            });
            if (hangarBtn) {
                hangarBtn.addEventListener("click", () => {
                    window.SoundManager.playMenuClick();
                    returnToHangar();
                    openHangar();
                });
            }
            if (openHangarBtn) {
                openHangarBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    window.SoundManager.playMenuClick();
                    openHangar();
                });
            }
            if (closeHangarBtn) {
                closeHangarBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    window.SoundManager.playMenuClick();
                    closeHangar();
                });
            }
            if (hangarPlayBtn) {
                hangarPlayBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    window.SoundManager.playMenuClick();
                    startGame();
                });
            }
            if (menuFromPauseBtn) {
                menuFromPauseBtn.addEventListener("click", () => {
                    window.SoundManager.playMenuClick();
                    returnToHangar();
                });
            }

            if (prevSkinBtn) {
                prevSkinBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    window.SoundManager.playMenuClick();
                    selectSkin(currentSkinIndex - 1);
                });
            }
            if (nextSkinBtn) {
                nextSkinBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    window.SoundManager.playMenuClick();
                    selectSkin(currentSkinIndex + 1);
                });
            }

            if (prevTrailBtn) {
                prevTrailBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    window.SoundManager.playMenuClick();
                    cycleTrail(-1);
                });
            }
            if (nextTrailBtn) {
                nextTrailBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    window.SoundManager.playMenuClick();
                    cycleTrail(1);
                });
            }
            if (trailActionBtn) {
                trailActionBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    handleTrailAction();
                });
            }

            if (slowMoBtn) {
                slowMoBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    slowMoBtn.blur();
                    activateSlowMo();
                });
            }

            tutorialBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                window.SoundManager.playMenuClick();
                openTutorial();
            });
            if (tutPrevBtn) {
                tutPrevBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    window.SoundManager.playMenuClick();
                    if (currentTutorialStep > 0) showTutorialStep(currentTutorialStep - 1);
                });
            }
            if (tutNextBtn) {
                tutNextBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    window.SoundManager.playMenuClick();
                    if (currentTutorialStep < tutorialSlides.length - 1) showTutorialStep(currentTutorialStep + 1);
                });
            }
            if (tutStartBtn) {
                tutStartBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    window.SoundManager.playMenuClick();
                    closeTutorial();
                    startGame();
                });
            }

            pauseBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                pauseBtn.blur();
                if (state === "PLAYING" || state === "COUNTDOWN") GameEngine.pause();
            });

            muteBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                muteBtn.blur();
                window.SoundManager.toggleMute();
                syncAudioUI();
            });

            if (volumeSlider) {
                volumeSlider.addEventListener("input", (e) => {
                    e.stopPropagation();
                    window.SoundManager.setVolume(parseFloat(volumeSlider.value) / 100);
                    syncAudioUI();
                });
            }

            // Load persisted scores, skins, audio settings & optional YouTube cloud data AFTER listeners bind
            syncAudioUI();
            try {
                if (window.YTPlayables && typeof window.YTPlayables.loadScore === "function") {
                    highScore = window.YTPlayables.loadScore();
                }
                loadSavedSkin();
                loadProgressionData();
                if (window.YTPlayables && typeof window.YTPlayables.loadCloudData === "function") {
                    window.YTPlayables.loadCloudData((cloud) => {
                        if (!cloud) return;
                        if (typeof cloud.highScore === "number" && Number.isFinite(cloud.highScore) && cloud.highScore > highScore) {
                            highScore = cloud.highScore;
                        }
                        if (typeof cloud.totalOrbs === "number" && Number.isFinite(cloud.totalOrbs) && cloud.totalOrbs > totalOrbs) {
                            totalOrbs = cloud.totalOrbs;
                        }
                        if (Array.isArray(cloud.unlockedTrails)) {
                            const validIds = TRAILS.map(t => t.id);
                            cloud.unlockedTrails.forEach(t => {
                                if (validIds.includes(t) && !unlockedTrails.includes(t)) unlockedTrails.push(t);
                            });
                        }
                        if (cloud.activeTrailId && unlockedTrails.includes(cloud.activeTrailId)) {
                            activeTrailId = cloud.activeTrailId;
                        }
                        if (cloud.skinId) {
                            const cloudSkinIdx = SKINS.findIndex(s => s.id === cloud.skinId);
                            if (cloudSkinIdx !== -1 && !sdkGetItem("neon_craft_skin")) {
                                currentSkinIndex = cloudSkinIdx;
                                updateSkinUI();
                            }
                        }
                        refreshHangarUI();
                    });
                }
            } catch (e) {}

            // Re-sync cloud progression & audio settings once CrazyGames SDK v3 finishes async init
            if (window.CrazyGamesSDK && typeof window.CrazyGamesSDK.onReady === "function") {
                window.CrazyGamesSDK.onReady((cgActive) => {
                    if (window.SoundManager && typeof window.SoundManager.setPlatformMuted === "function") {
                        window.SoundManager.setPlatformMuted(window.CrazyGamesSDK.isPlatformMuted());
                    }
                    syncAudioUI();
                    if (cgActive) {
                        try {
                            if (window.YTPlayables && typeof window.YTPlayables.loadScore === "function") {
                                const loadedHigh = window.YTPlayables.loadScore();
                                if (loadedHigh > highScore) highScore = loadedHigh;
                            }
                            loadSavedSkin();
                            loadProgressionData();
                        } catch (e) {}
                    }
                });
            }

            if (window.YTPlayables && typeof window.YTPlayables.notifyFirstFrame === "function") {
                window.YTPlayables.notifyFirstFrame();
            }
            setTimeout(() => {
                if (window.YTPlayables && typeof window.YTPlayables.notifyGameReady === "function") {
                    window.YTPlayables.notifyGameReady();
                }
            }, 300);

            lastFrameTime = performance.now();
            requestAnimationFrame(loop);
        },

        pause: function () {
            if (state === "PLAYING" || state === "COUNTDOWN") {
                if (countdownTimer) {
                    clearTimeout(countdownTimer);
                    countdownTimer = null;
                }
                if (countdownOverlay) {
                    countdownOverlay.classList.add("hidden");
                }
                state = "PAUSED";
                window.SoundManager.stopMusic();
                window.SoundManager.playPause();
                if (window.CrazyGamesSDK && typeof window.CrazyGamesSDK.gameplayStop === "function") {
                    window.CrazyGamesSDK.gameplayStop();
                }
                syncAudioUI();
                if (pauseScoreEl) pauseScoreEl.innerText = Math.floor(score).toLocaleString();
                if (pauseLevelEl) pauseLevelEl.innerText = `LVL ${currentLevel}`;
                if (pauseMotivationEl) pauseMotivationEl.innerText = pickRandomLine(PAUSE_MOTIVATIONS);
                pauseScreen.classList.remove("hidden");
                pauseScreen.classList.add("active");
            }
        },

        resume: function () {
            if (state === "PAUSED") {
                startResumeCountdown();
            }
        },

        selectSkin: selectSkin,
        activateSlowMo: activateSlowMo,
        getThemeForLevel: getThemeForLevel,
        syncAudioUI: syncAudioUI,

        get state() {
            return state;
        },

        get isHyper() {
            return isHyper;
        },

        get currentLevel() {
            return currentLevel;
        },

        get gameSpeed() {
            return gameSpeed;
        },

        get hyperScale() {
            return hyperScale;
        }
    };
})();

window.addEventListener("DOMContentLoaded", function () {
    window.GameEngine.init();
});
