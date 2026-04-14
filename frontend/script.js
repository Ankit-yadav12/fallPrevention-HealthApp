// ==================== APP STATE ====================

const AppState = {
    isMonitoring: false,
    isWarning: false,
    isFall: false,
    isEmergency: false,
    fallThreshold: 30,
    warningThreshold: 15,
    lastAcceleration: 9.8, // gravity baseline
    emergencyContact: null,
    accelerationHistory: [],
    countdownInterval: null,
    currentCountdown: 10,
    sensorMode: 'auto', // 'real', 'simulated', 'auto'
    motionUpdateInterval: null,
    hasRealSensors: false
};

// ==================== DOM ELEMENTS ====================

const screens = {
    monitoring: document.getElementById('monitoringScreen'),
    warning: document.getElementById('warningScreen'),
    fall: document.getElementById('fallScreen'),
    emergency: document.getElementById('emergencyScreen')
};

const elements = {
    statusBadge: document.getElementById('statusBadge'),
    statusText: document.getElementById('statusText'),
    subStatusText: document.getElementById('subStatusText'),
    accelerationValue: document.getElementById('accelerationValue'),
    contactInfo: document.getElementById('contactInfo'),
    emergencyContactBox: document.getElementById('emergencyContactBox'),
    toggleMonitoring: document.getElementById('toggleMonitoring'),
    setupContactBtn: document.getElementById('setupContactBtn'),
    simulateInstability: document.getElementById('simulateInstability'),
    simulateFall: document.getElementById('simulateFall'),
    dismissWarning: document.getElementById('dismissWarning'),
    continueFall: document.getElementById('continueFall'),
    cancelFall: document.getElementById('cancelFall'),
    emergencyDismiss: document.getElementById('emergencyDismiss'),
    contactModal: document.getElementById('contactModal'),
    contactForm: document.getElementById('contactForm'),
    contactName: document.getElementById('contactName'),
    contactPhone: document.getElementById('contactPhone'),
    contactEmail: document.getElementById('contactEmail'),
    closeModal: document.getElementById('closeModal'),
    cancelContact: document.getElementById('cancelContact'),
    countdownText: document.getElementById('countdownText'),
    countdownProgress: document.getElementById('countdownProgress'),
    pulseCircle: document.getElementById('pulseCircle'),
    warningAcceleration: document.getElementById('warningAcceleration'),
    fallTimestamp: document.getElementById('fallTimestamp'),
    locationText: document.getElementById('locationText'),
    callingIcon: document.getElementById('callingIcon'),
    callingLabel: document.getElementById('callingLabel'),
    callingText: document.getElementById('callingText'),
    contactingIcon: document.getElementById('contactingIcon')
};

// ==================== INITIALIZATION ====================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    loadEmergencyContact();
    requestNotificationPermission();
    handleAllEventListeners();
});

function initializeApp() {
    // Check if device supports motion sensors
    if ('DeviceMotionEvent' in window) {
        if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
            // iOS 13+
            elements.toggleMonitoring.textContent = '📱 Request Sensor Access';
            elements.toggleMonitoring.addEventListener('click', requestSensorPermission);
        } else {
            // Non-iOS / older iOS / Desktop - will use simulation mode
            startMonitoringSetup();
        }
    } else {
        // No motion sensors - use simulation mode
        startMonitoringSetup();
    }
}

async function requestSensorPermission() {
    try {
        const permission = await DeviceMotionEvent.requestPermission();
        if (permission === 'granted') {
            AppState.hasRealSensors = true;
            startMonitoringSetup();
        } else {
            AppState.hasRealSensors = false;
            startMonitoringSetup(); // Fall back to simulation
        }
    } catch (error) {
        console.error('Sensor permission error:', error);
        AppState.hasRealSensors = false;
        startMonitoringSetup(); // Fall back to simulation
    }
}

function startMonitoringSetup() {
    if (AppState.isMonitoring) {
        stopMonitoring();
    } else {
        startMonitoring();
    }
}

function startMonitoring() {
    AppState.isMonitoring = true;
    updateStatusBadge('● Monitoring Active', 'success');
    elements.statusText.textContent = 'Monitoring Active';

    // Try real sensors first
    if (AppState.hasRealSensors || (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission !== 'function')) {
        elements.subStatusText.textContent = 'Using device sensors';
        AppState.sensorMode = 'real';
        window.addEventListener('devicemotion', handleDeviceMotion);
    } else {
        // Switch to simulation mode
        elements.subStatusText.textContent = 'Simulation Mode (tap buttons to test)';
        AppState.sensorMode = 'simulated';
    }

    // Start real-time acceleration updates (every 100ms)
    startRealtimeMonitoring();
    elements.toggleMonitoring.textContent = '⏹️ Stop Monitoring';
    showScreen('monitoring');
}

function stopMonitoring() {
    AppState.isMonitoring = false;
    updateStatusBadge('● Standby', 'default');
    elements.statusText.textContent = 'Monitoring Inactive';
    elements.subStatusText.textContent = 'Click Start to begin';
    elements.toggleMonitoring.textContent = '📡 Start Monitoring';

    window.removeEventListener('devicemotion', handleDeviceMotion);

    // Stop real-time updates
    if (AppState.motionUpdateInterval) {
        clearInterval(AppState.motionUpdateInterval);
        AppState.motionUpdateInterval = null;
    }
}

// ==================== DEVICE MOTION HANDLING ====================

function handleDeviceMotion(event) {
    try {
        const accel = event.accelerationIncludingGravity;

        if (accel && accel.x !== null && accel.y !== null && accel.z !== null) {
            const acceleration = Math.sqrt(
                accel.x ** 2 + accel.y ** 2 + accel.z ** 2
            );

            AppState.lastAcceleration = acceleration;
            AppState.accelerationHistory.push(acceleration);

            // Keep history to 10 samples (last 1 second at 10Hz)
            if (AppState.accelerationHistory.length > 10) {
                AppState.accelerationHistory.shift();
            }

            // Detect fall or warning only if monitoring
            if (AppState.isMonitoring && !AppState.isFall && !AppState.isWarning) {
                if (acceleration > AppState.fallThreshold) {
                    triggerFall();
                } else if (acceleration > AppState.warningThreshold) {
                    triggerWarning();
                }
            }
        }
    } catch (error) {
        console.error('Error processing device motion:', error);
    }
}

// Real-time acceleration monitoring loop
function startRealtimeMonitoring() {
    if (AppState.motionUpdateInterval) {
        clearInterval(AppState.motionUpdateInterval);
    }

    AppState.motionUpdateInterval = setInterval(() => {
        if (!AppState.isMonitoring) return;

        // Update UI with current acceleration
        updateAccelerationDisplay();

        // For simulation mode, generate realistic motion data
        if (AppState.sensorMode === 'simulated' && AppState.isMonitoring && !AppState.isFall && !AppState.isWarning) {
            simulateNormalMotion();
        }
    }, 100); // Update every 100ms = 10Hz
}

function updateAccelerationDisplay() {
    // Update the UI element
    if (elements.accelerationValue) {
        elements.accelerationValue.textContent = AppState.lastAcceleration.toFixed(2) + ' m/s²';
    }

    // Log to console for debugging
    console.log(`Acceleration: ${AppState.lastAcceleration.toFixed(2)} m/s² | Avg: ${getAverageAcceleration().toFixed(2)} m/s²`);
}

function getAverageAcceleration() {
    if (AppState.accelerationHistory.length === 0) return 9.8;
    const sum = AppState.accelerationHistory.reduce((a, b) => a + b, 0);
    return sum / AppState.accelerationHistory.length;
}

// Simulate realistic baseline motion when not falling
function simulateNormalMotion() {
    // Baseline gravity (9.8 m/s²) + small random variations
    const baselineVariation = 9.8 + (Math.random() - 0.5) * 2; // 8.8 - 10.8
    AppState.lastAcceleration = baselineVariation;
}

// ==================== FALL & WARNING DETECTION ====================

function triggerWarning() {
    if (AppState.isWarning) return;

    AppState.isWarning = true;
    showScreen('warning');
    updateStatusBadge('⚠️ Warning', 'warning');
    playWarningSound();
    vibrateDevice([200, 100, 200]);
    showNotification('⚠️ Unstable Motion Detected', 'Please be careful and find support nearby');
}

function triggerFall() {
    if (AppState.isFall) return;

    AppState.isFall = true;
    AppState.isWarning = false;
    showScreen('fall');
    updateStatusBadge('🚨 Fall Detected', 'danger');
    playFallSound();
    vibrateDevice([500, 200, 500, 200, 1000]);

    // Start countdown
    AppState.currentCountdown = 10;
    startFallCountdown();
}

function startFallCountdown() {
    const countdownCircle = elements.countdownProgress;
    const startTime = Date.now();
    const duration = 10000; // 10 seconds

    const updateCountdown = () => {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, 10 - Math.floor(elapsed / 1000));

        elements.countdownText.textContent = remaining;

        // Update circle progress
        const progress = (elapsed / duration) * 345;
        countdownCircle.style.strokeDashoffset = Math.max(0, 345 - progress);

        if (remaining > 0) {
            AppState.countdownInterval = requestAnimationFrame(updateCountdown);
        } else {
            // Countdown finished - send emergency alert
            triggerEmergencyAlert();
        }
    };

    updateCountdown();
}

function triggerEmergencyAlert() {
    AppState.isFall = false;
    AppState.currentCountdown = 0;
    showScreen('emergency');

    // Send alert to backend
    sendEmergencyAlert();

    // Simulate alert sequence
    setTimeout(() => {
        updateEmergencyStep('location', true);
        elements.locationText.textContent = 'Location shared with emergency contact';
    }, 1000);

    setTimeout(() => {
        updateEmergencyStep('calling', true);
        elements.callingLabel.textContent = `Calling ${AppState.emergencyContact.name}`;
        elements.callingText.textContent = `Calling ${AppState.emergencyContact.phone}...`;
        playCallSound();
    }, 2500);

    setTimeout(() => {
        elements.callingText.textContent = 'Call initiated - emergency contact notified';
        playSuccessSound();
    }, 4500);

    showNotification('🚨 Emergency Alert Sent', `Alert sent to ${AppState.emergencyContact.name}`);
}

function updateEmergencyStep(step, complete) {
    const iconMap = {
        location: elements.contactingIcon,
        calling: elements.callingIcon
    };

    if (iconMap[step]) {
        const icon = iconMap[step].parentElement.querySelector('.step-icon');
        if (complete) {
            icon.classList.add('complete');
            icon.classList.remove('active');
            icon.style.background = 'var(--success)';
            icon.style.borderColor = 'var(--success)';
        }
    }
}

// ==================== SCREEN NAVIGATION ====================

function showScreen(screenName) {
    // Hide all screens
    Object.values(screens).forEach(screen => {
        screen.classList.remove('active');
    });

    // Show target screen
    if (screens[screenName]) {
        screens[screenName].classList.add('active');
    }
}

// ==================== EMERGENCY CONTACT ====================

function loadEmergencyContact() {
    const saved = localStorage.getItem('emergencyContact');
    if (saved) {
        AppState.emergencyContact = JSON.parse(saved);
        displayContact();
    }
}

function displayContact() {
    if (AppState.emergencyContact) {
        elements.contactInfo.innerHTML = `
            <strong>${AppState.emergencyContact.name}</strong>
            <p style="font-size: 14px; color: #6b7280; margin-top: 4px;">${AppState.emergencyContact.phone}</p>
        `;
    }
}

function openContactModal() {
    if (AppState.emergencyContact) {
        elements.contactName.value = AppState.emergencyContact.name;
        elements.contactPhone.value = AppState.emergencyContact.phone;
        elements.contactEmail.value = AppState.emergencyContact.email || '';
    }
    elements.contactModal.classList.add('active');
}

function closeContactModal() {
    elements.contactModal.classList.remove('active');
}

function saveContact(e) {
    e.preventDefault();

    const contact = {
        name: elements.contactName.value.trim(),
        phone: elements.contactPhone.value.trim(),
        email: elements.contactEmail.value.trim()
    };

    if (!contact.name || !contact.phone) {
        alert('Please fill in name and phone');
        return;
    }

    AppState.emergencyContact = contact;
    localStorage.setItem('emergencyContact', JSON.stringify(contact));
    displayContact();
    closeContactModal();
    playSuccessSound();
}

// ==================== DEMO MODE ====================

function simulateInstability() {
    if (!AppState.isMonitoring) {
        alert('Please start monitoring first');
        return;
    }

    // Gradually increase acceleration to warning threshold
    let acceleration = AppState.lastAcceleration;
    const targetAcceleration = AppState.warningThreshold + 3;

    const simulationInterval = setInterval(() => {
        acceleration += (targetAcceleration - acceleration) * 0.3;
        AppState.lastAcceleration = acceleration;
        AppState.accelerationHistory.push(acceleration);

        if (AppState.accelerationHistory.length > 10) {
            AppState.accelerationHistory.shift();
        }

        if (acceleration >= AppState.warningThreshold) {
            clearInterval(simulationInterval);
            triggerWarning();
        }
    }, 100);
}

function simulateFall() {
    if (!AppState.isMonitoring) {
        alert('Please start monitoring first');
        return;
    }

    // Rapidly increase acceleration to fall threshold
    let acceleration = AppState.lastAcceleration;
    const targetAcceleration = AppState.fallThreshold + 8;

    const simulationInterval = setInterval(() => {
        acceleration += (targetAcceleration - acceleration) * 0.4;
        AppState.lastAcceleration = acceleration;
        AppState.accelerationHistory.push(acceleration);

        if (AppState.accelerationHistory.length > 10) {
            AppState.accelerationHistory.shift();
        }

        if (acceleration >= AppState.fallThreshold) {
            clearInterval(simulationInterval);
            triggerFall();
        }
    }, 100);
}

// ==================== EVENT LISTENERS ====================

function handleAllEventListeners() {
    elements.toggleMonitoring.addEventListener('click', startMonitoringSetup);
    elements.setupContactBtn.addEventListener('click', openContactModal);
    elements.closeModal.addEventListener('click', closeContactModal);
    elements.cancelContact.addEventListener('click', closeContactModal);
    elements.contactForm.addEventListener('submit', saveContact);

    // Warning screen
    elements.dismissWarning.addEventListener('click', () => {
        AppState.isWarning = false;
        showScreen('monitoring');
        updateStatusBadge('● Monitoring Active', 'success');
    });

    elements.continueFall.addEventListener('click', () => {
        AppState.isWarning = false;
        showScreen('monitoring');
    });

    // Fall screen
    elements.cancelFall.addEventListener('click', () => {
        if (AppState.countdownInterval) {
            cancelAnimationFrame(AppState.countdownInterval);
        }
        AppState.isFall = false;
        showScreen('monitoring');
        updateStatusBadge('● Monitoring Active', 'success');
        playSuccessSound();
    });

    // Emergency screen
    elements.emergencyDismiss.addEventListener('click', () => {
        showScreen('monitoring');
        updateStatusBadge('● Monitoring Active', 'success');
    });

    // Demo buttons
    elements.simulateInstability.addEventListener('click', simulateInstability);
    elements.simulateFall.addEventListener('click', simulateFall);

    // Close modal on background click
    elements.contactModal.addEventListener('click', (e) => {
        if (e.target === elements.contactModal) {
            closeContactModal();
        }
    });
}

// ==================== BACKEND INTEGRATION ====================

async function sendEmergencyAlert() {
    if (!AppState.emergencyContact) {
        console.warn('No emergency contact set');
        return;
    }

    try {
        const response = await fetch('http://localhost:5000/api/alerts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: 'Fall detected',
                timestamp: new Date().toISOString(),
                contact: AppState.emergencyContact,
                location: 'Device GPS (simulated)',
                acceleration: {
                    x: AppState.lastAcceleration,
                    y: 0,
                    z: 0,
                    magnitude: AppState.lastAcceleration
                }
            })
        });

        if (response.ok) {
            const data = await response.json();
            console.log('Alert sent successfully:', data.alert);
        } else {
            console.error('Server responded with error:', response.status);
        }
    } catch (error) {
        console.error('Failed to send alert:', error);
        // Fail silently - demo should work offline
    }
}

// ==================== UI HELPERS ====================

function updateStatusBadge(text, type = 'default') {
    elements.statusBadge.textContent = text;
    elements.statusBadge.className = 'status-badge';
    if (type !== 'default') {
        elements.statusBadge.classList.add(type);
    }
}

function showNotification(title, options = {}) {
    if ('Notification' in window && Notification.permission === 'granted') {
        try {
            new Notification(title, {
                icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect fill="%2310b981" width="192" height="192"/><text x="96" y="120" font-size="100" font-weight="bold" fill="white" text-anchor="middle">S</text></svg>',
                body: typeof options === 'string' ? options : options.body,
                tag: 'safeguard-alert',
                ...options
            });
        } catch (e) {
            console.log('Notification not supported');
        }
    }
}

async function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

// ==================== VIBRATION & SOUND ====================

function vibrateDevice(pattern) {
    if ('vibrate' in navigator) {
        navigator.vibrate(pattern);
    }
}

function playWarningSound() {
    playSound(440, 200, 0.3); // A4
}

function playFallSound() {
    playSound(200, 100, 0.5); // Low frequency
    setTimeout(() => playSound(200, 100, 0.5), 150);
}

function playCallSound() {
    playSound(800, 200, 0.2); // High frequency
}

function playSuccessSound() {
    playSound(600, 150, 0.3);
    setTimeout(() => playSound(800, 150, 0.3), 200);
}

function playSound(frequency, duration, volume) {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;

        const context = new AudioContext();
        const osc = context.createOscillator();
        const gain = context.createGain();

        osc.frequency.value = frequency;
        osc.connect(gain);
        gain.connect(context.destination);
        gain.gain.setValueAtTime(volume, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, context.currentTime + duration / 1000);

        osc.start(context.currentTime);
        osc.stop(context.currentTime + duration / 1000);
    } catch (e) {
        console.log('Audio not supported');
    }
}

// ==================== SERVICE WORKER & PWA ====================

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('SW registered'))
            .catch(err => console.log('SW registration failed'));
    });
}

// ==================== PWA INSTALL PROMPT ====================

let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    // Could show an "Install" button here if desired
});

// ==================== OFFLINE DETECTION ====================

window.addEventListener('online', () => {
    updateStatusBadge('● Online', 'success');
});

window.addEventListener('offline', () => {
    updateStatusBadge('● Offline (Demo Mode)', 'warning');
});
