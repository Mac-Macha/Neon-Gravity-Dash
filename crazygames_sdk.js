/**
 * CrazyGames HTML5 SDK v3 Integration Layer
 * - Initializes window.CrazyGames.SDK safely (ignores "disabled" environment)
 * - Reports loadingStart() / loadingStop() and gameplayStart() / gameplayStop()
 * - Integrates SDK Data Module (cloud save for logged-in users, localStorage fallback)
 * - Enforces platform muteAudio & addSettingsChangeListener priority over in-game audio
 */

(function () {
    let sdkAvailable = false;
    let sdkInitialized = false;
    let sdkActive = false; // true only when env is "crazygames" or "local"
    let isGameplayActive = false;
    let platformMuted = false;
    const readyCallbacks = [];

    function safeLocalGet(key, fallback) {
        try {
            const v = localStorage.getItem(key);
            return v !== null ? v : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function safeLocalSet(key, val) {
        try {
            localStorage.setItem(key, val);
        } catch (e) {}
    }

    function applyPlatformMute(muted) {
        platformMuted = Boolean(muted);
        if (window.SoundManager && typeof window.SoundManager.setPlatformMuted === "function") {
            window.SoundManager.setPlatformMuted(platformMuted);
        } else if (window.SoundManager && typeof window.SoundManager.setMuted === "function") {
            window.SoundManager.setMuted(platformMuted, false);
        }
        if (window.GameEngine && typeof window.GameEngine.syncAudioUI === "function") {
            window.GameEngine.syncAudioUI();
        }
    }

    function flushReadyCallbacks() {
        while (readyCallbacks.length > 0) {
            const cb = readyCallbacks.shift();
            try {
                cb(sdkActive);
            } catch (e) {
                console.warn("[CrazyGamesSDK] onReady callback error:", e);
            }
        }
    }

    window.CrazyGamesSDK = {
        get isActive() {
            return sdkActive;
        },

        get isInitialized() {
            return sdkInitialized;
        },

        isPlatformMuted: function () {
            return platformMuted;
        },

        init: async function () {
            if (sdkInitialized) return sdkActive;

            sdkAvailable = Boolean(
                typeof window.CrazyGames !== "undefined" &&
                window.CrazyGames !== null &&
                window.CrazyGames.SDK
            );

            if (!sdkAvailable) {
                sdkInitialized = true;
                sdkActive = false;
                flushReadyCallbacks();
                return false;
            }

            try {
                await window.CrazyGames.SDK.init();
                const env = window.CrazyGames.SDK.environment;
                sdkActive = (env === "crazygames" || env === "local");
                sdkInitialized = true;

                if (!sdkActive) {
                    console.log("[CrazyGamesSDK] Environment is '" + env + "'; SDK calls disabled, using localStorage.");
                    flushReadyCallbacks();
                    return false;
                }

                console.log("[CrazyGamesSDK] Initialized (environment=" + env + ")");

                if (window.CrazyGames.SDK.game) {
                    try {
                        window.CrazyGames.SDK.game.loadingStart();
                    } catch (e) {}

                    // Enforce CrazyGames platform muteAudio setting & listen for live changes
                    try {
                        const settings = window.CrazyGames.SDK.game.settings;
                        if (settings && typeof settings.muteAudio === "boolean") {
                            applyPlatformMute(settings.muteAudio);
                        }
                        if (typeof window.CrazyGames.SDK.game.addSettingsChangeListener === "function") {
                            window.CrazyGames.SDK.game.addSettingsChangeListener(function (newSettings) {
                                if (newSettings && typeof newSettings.muteAudio === "boolean") {
                                    applyPlatformMute(newSettings.muteAudio);
                                }
                            });
                        }
                    } catch (e) {
                        console.warn("[CrazyGamesSDK] Audio settings hook error:", e);
                    }

                    try {
                        window.CrazyGames.SDK.game.loadingStop();
                    } catch (e) {}
                }
            } catch (err) {
                console.warn("[CrazyGamesSDK] Init failed, falling back to localStorage:", err);
                sdkInitialized = true;
                sdkActive = false;
            }

            flushReadyCallbacks();
            return sdkActive;
        },

        onReady: function (cb) {
            if (typeof cb !== "function") return;
            if (sdkInitialized) {
                try { cb(sdkActive); } catch (e) {}
            } else {
                readyCallbacks.push(cb);
            }
        },

        getItem: function (key) {
            if (sdkActive && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.data) {
                try {
                    const val = window.CrazyGames.SDK.data.getItem(key);
                    if (val !== null && val !== undefined) {
                        return val;
                    }
                } catch (e) {}
            }
            return safeLocalGet(key, null);
        },

        setItem: function (key, value) {
            const strVal = String(value);
            safeLocalSet(key, strVal);
            if (sdkActive && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.data) {
                try {
                    window.CrazyGames.SDK.data.setItem(key, strVal);
                } catch (e) {}
            }
        },

        removeItem: function (key) {
            try { localStorage.removeItem(key); } catch (e) {}
            if (sdkActive && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.data) {
                try {
                    window.CrazyGames.SDK.data.removeItem(key);
                } catch (e) {}
            }
        },

        gameplayStart: function () {
            if (isGameplayActive) return;
            isGameplayActive = true;
            if (sdkActive && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game) {
                try {
                    window.CrazyGames.SDK.game.gameplayStart();
                } catch (e) {}
            }
        },

        gameplayStop: function () {
            if (!isGameplayActive) return;
            isGameplayActive = false;
            if (sdkActive && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game) {
                try {
                    window.CrazyGames.SDK.game.gameplayStop();
                } catch (e) {}
            }
        },

        happytime: function () {
            if (sdkActive && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game) {
                try {
                    window.CrazyGames.SDK.game.happytime();
                } catch (e) {}
            }
        },

        requestRewardedAd: function (onSuccess, onFailure) {
            if (sdkActive && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad) {
                try {
                    window.CrazyGames.SDK.ad.requestAd("rewarded", {
                        adStarted: function () {
                            // Mute strictly when ad actually starts playing (per CrazyGames docs)
                            if (window.SoundManager && typeof window.SoundManager.setPlatformMuted === "function") {
                                window.SoundManager.setPlatformMuted(true);
                            }
                        },
                        adFinished: function () {
                            if (window.SoundManager && typeof window.SoundManager.setPlatformMuted === "function") {
                                window.SoundManager.setPlatformMuted(platformMuted);
                            }
                            if (typeof onSuccess === "function") onSuccess();
                        },
                        adError: function (err) {
                            console.warn("[CrazyGamesSDK] Rewarded ad error:", err);
                            if (window.SoundManager && typeof window.SoundManager.setPlatformMuted === "function") {
                                window.SoundManager.setPlatformMuted(platformMuted);
                            }
                            if (typeof onFailure === "function") onFailure(err);
                        }
                    });
                    return;
                } catch (e) {
                    console.warn("[CrazyGamesSDK] requestRewardedAd exception:", e);
                }
            }
            // Fallback outside CrazyGames (local / itch.io / Vercel): grant reward smoothly
            setTimeout(function () {
                if (typeof onSuccess === "function") onSuccess();
            }, 350);
        }
    };

    // Start async SDK init immediately
    window.CrazyGamesSDK.init();
})();
