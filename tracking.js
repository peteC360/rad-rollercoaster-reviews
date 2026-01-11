// tracking.js - Handles all analytics and cookie consent
// This file is separate so it keeps our HTML clean and organized!

// Our Google Analytics ID
const GA_MEASUREMENT_ID = 'G-8XQ8RV05DJ';

/**
 * Main function that runs all scripts based on consent status
 * consent_status can be: true (accepted), false (declined), or null (not decided yet)
 */
function run_scripts(consent_status) {
    // Set up Google Analytics data layer (this is where GA stores information)
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    
    if (consent_status === null) {
        // User hasn't decided yet - show the banner
        document.getElementById('cookieBanner').style.display = 'block';
        // Set consent to denied by default (privacy-first!)
        gtag('consent', 'default', {
            'analytics_storage': 'denied',
            'ad_storage': 'denied'
        });
    } else if (consent_status === true) {
        // User accepted - grant consent
        gtag('consent', 'default', {
            'analytics_storage': 'granted',
            'ad_storage': 'denied'  // We still don't use ad cookies
        });
    } else {
        // User declined - deny consent
        gtag('consent', 'default', {
            'analytics_storage': 'denied',
            'ad_storage': 'denied'
        });
    }
    
    // Load Google Analytics script
    var script = document.createElement('script');
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_MEASUREMENT_ID;
    script.async = true;
    document.head.appendChild(script);
    
    // Initialize GA4
    gtag('js', new Date());
    gtag('config', GA_MEASUREMENT_ID, {
        'anonymize_ip': true  // Privacy-friendly: hides part of IP address
    });
}

/**
 * Gets a cookie by name
 */
function getCookie(name) {
    var nameEQ = name + "=";
    var cookies = document.cookie.split(';');
    for(var i = 0; i < cookies.length; i++) {
        var cookie = cookies[i].trim();
        if (cookie.indexOf(nameEQ) == 0) {
            return cookie.substring(nameEQ.length);
        }
    }
    return null;
}

/**
 * Sets a cookie
 */
function setCookie(name, value, days) {
    var expires = "";
    if (days) {
        var date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + value + expires + "; path=/";
}

/**
 * Handles when user clicks Accept or Decline
 */
function handleConsent(granted) {
    // Save consent with today's date
    var today = new Date().toISOString().split('T')[0];
    setCookie('consent_given', granted + '|' + today, 365);
    
    // Hide banner
    document.getElementById('cookieBanner').style.display = 'none';
    
    // Update GA4 consent
    if (typeof gtag !== 'undefined') {
        gtag('consent', 'update', {
            'analytics_storage': granted ? 'granted' : 'denied'
        });
    }
    
    console.log('Consent ' + (granted ? 'accepted' : 'declined'));
}

/**
 * Check for existing consent and run scripts
 * This runs when the page loads
 */
function initTracking() {
    var consentCookie = getCookie('consent_given');
    var consent_status = null;
    
    if (consentCookie) {
        // Cookie exists - parse it (format is "true|2026-01-11")
        var granted = consentCookie.split('|')[0] === 'true';
        consent_status = granted;
        console.log('Found existing consent: ' + (granted ? 'granted' : 'denied'));
    } else {
        console.log('No consent found - will show banner');
    }
    
    // Run all scripts with the consent status
    run_scripts(consent_status);
}

// Run when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTracking);
} else {
    initTracking();
}
