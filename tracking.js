// tracking.js - Handles all analytics and cookie consent
// This file is separate so it keeps our HTML clean and organized!

/**
 * Main function that runs all scripts based on consent status
 * consent_status can be: true (accepted), false (declined), or null (not decided yet)
 */
function run_scripts(consent_status) {
    if (consent_status === null) {
        // User hasn't decided yet - show the banner and DON'T load GA4 yet
        document.getElementById('cookieBanner').style.display = 'block';
        console.log('No consent - showing banner, GA4 not loaded');
        return;
    }
    
    // User has made a choice - load GA4 with their consent status
    console.log('Loading GA4 with consent: ' + (consent_status ? 'granted' : 'denied'));
    
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){dataLayer.push(arguments);}    
    // Set consent based on user's choice
    window.gtag('consent', 'default', {
        'analytics_storage': consent_status ? 'granted' : 'denied',
        'ad_storage': consent_status ? 'granted' : 'denied'
    });
    
    // Initialize GA4
    window.gtag('js', new Date());
    window.gtag('config', 'G-8XQ8RV05DJ', {
        'anonymize_ip': true
    });
    
    // Load the GA4 script - it will process the queued commands above
    var script = document.createElement('script');
    script.src = 'https://www.googletagmanager.com/gtag/js?id=G-8XQ8RV05DJ';
    script.async = true;
    document.head.appendChild(script);
    
    console.log('GA4 script added');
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
function handleConsent(preference) {
    // Save consent with today's date
    var today = new Date().toISOString().split('T')[0];
    setCookie('consent_given', preference + '|' + today, 365);
    
    // Hide banner
    document.getElementById('cookieBanner').style.display = 'none';
    
    console.log('Consent ' + (preference ? 'accepted' : 'declined'));
    
    // Now load GA4 with the user's consent choice
    run_scripts(preference);
}

// Check for existing consent and run scripts when page loads
(function() {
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
})();
