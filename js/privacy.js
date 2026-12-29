const CONSENT_KEY = "tnf-analytics-consent";
const DISMISSAL_EXPIRY = "cookies-dismissal-expiration";
const consentBanner = document.getElementById("privacy-consent");

let analyticsStarted = false;
let consentReturnFocus = null;

function showConsentBanner() {
    consentBanner.style.display = "block";
}

function hideConsentBanner() {
    const focusWasInside = consentBanner.contains(document.activeElement);
    consentBanner.style.display = "none";

    if (consentReturnFocus?.isConnected) {
        consentReturnFocus.focus();
    } else if (focusWasInside) {
        document.getElementById("main")?.focus();
    }
    consentReturnFocus = null;
}

function dismissConsentBanner() {
    if (getConsentPreference() === "unset") {
        const currentTime = Date.now();
        const DAY_IN_MILLISECONDS = 86400000;
        const dismissalExpiration = currentTime + DAY_IN_MILLISECONDS;

        localStorage.setItem(DISMISSAL_EXPIRY, dismissalExpiration.toString());
    }

    hideConsentBanner();
}

function getConsentPreference() {
    const preference = localStorage.getItem(CONSENT_KEY);

    if (preference === "accepted" || preference === "declined") {
        return preference;
    }

    return "unset";
}

function setConsentPreference(preference) {
    if (preference !== "accepted" && preference !== "declined") {
        return;
    }

    localStorage.setItem(CONSENT_KEY, preference);
}

function withdrawAnalyticsConsent() {
    window["ga-disable-G-GSK09E6DTZ"] = true;

    gtag("consent", "update", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied"
    });

    document.cookie = "_ga=; Max-Age=0; path=/";
    document.cookie = "_ga=; Max-Age=0; path=/; domain=tnfwoodwork.com";
    document.cookie = "_ga_GSK09E6DTZ=; Max-Age=0; path=/";
    document.cookie = "_ga_GSK09E6DTZ=; Max-Age=0; path=/; domain=tnfwoodwork.com";

    window.location.reload();
}

function initializePrivacy() {
    const storedExpiration = Number.parseInt(localStorage.getItem(DISMISSAL_EXPIRY));
    const timerExpiration = Number.isInteger(storedExpiration) ? storedExpiration : 0;
    const currentTime = Date.now();

    if (getConsentPreference() === "unset" && currentTime > timerExpiration) {
        showConsentBanner();
    }

    initializePrivacyPreferences();

    initializeConsentButtons();

    initializeConsentSync();

    loadAnalytics();
}

function initializePrivacyPreferences() {
    const privacyPreferencesButton = document.getElementById("privacy-preferences");

    if (privacyPreferencesButton) {
        privacyPreferencesButton.addEventListener("click", () => {
            consentReturnFocus = privacyPreferencesButton;
            showConsentBanner();
            document.getElementById("privacy-close").focus();
        });
    }
}

function initializeConsentButtons() {
    const privacyDeclineButton = document.getElementById("privacy-decline");
    const privacyAcceptButton = document.getElementById("privacy-accept");
    const privacyCloseButton = document.getElementById("privacy-close");

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && consentBanner.style.display === "block") {
            dismissConsentBanner();
        }
    });
    privacyCloseButton.addEventListener("click", () => {
        dismissConsentBanner();
    });
    privacyDeclineButton.addEventListener("click", () => {
        setConsentPreference("declined");
        localStorage.removeItem(DISMISSAL_EXPIRY);
        if (analyticsStarted === true) {
            hideConsentBanner();
            withdrawAnalyticsConsent();
        } else {
            hideConsentBanner();
        }
    });
    privacyAcceptButton.addEventListener("click", () => {
        setConsentPreference("accepted");
        localStorage.removeItem(DISMISSAL_EXPIRY);
        hideConsentBanner();
        loadAnalytics();
    });
}

function initializeConsentSync() {
    window.addEventListener("storage", (event) => {
        if (event.storageArea !== localStorage) {
            return;
        }

        if (event.key === CONSENT_KEY || event.key === null) {
            const preference = getConsentPreference();

            if (preference === "accepted") {
                hideConsentBanner();
                loadAnalytics();
            } else if (preference === "declined") {
                hideConsentBanner();
                if (analyticsStarted) {
                    withdrawAnalyticsConsent();
                }
            } else if (analyticsStarted) {
                withdrawAnalyticsConsent();
            } else if (Number.parseInt(localStorage.getItem(DISMISSAL_EXPIRY)) > Date.now()) {
                hideConsentBanner();
            } else {
                showConsentBanner();
            }
        } else if (event.key === DISMISSAL_EXPIRY &&
            getConsentPreference() === "unset" &&
            Number.parseInt(localStorage.getItem(DISMISSAL_EXPIRY)) > Date.now()) {
            hideConsentBanner();
        }
    });
}

function gtag(){
    window.dataLayer.push(arguments);
}

function loadAnalytics() {
    if (analyticsStarted || getConsentPreference() !== "accepted") {
        return;
    }

    analyticsStarted = true;
    window.dataLayer = window.dataLayer || [];
    gtag("consent", "default", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied"
    });
    gtag('js', new Date());
    gtag('config', 'G-GSK09E6DTZ');

    const googleAnalyticsTagSource = document.createElement("script");

    googleAnalyticsTagSource.src = "https://www.googletagmanager.com/gtag/js?id=G-GSK09E6DTZ";
    googleAnalyticsTagSource.async = true;

    document.head.appendChild(googleAnalyticsTagSource);
}

initializePrivacy();