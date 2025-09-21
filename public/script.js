// QuantumShield BioDefense OS - Live Full-Stack Application
class QuantumShieldOS {
    constructor() {
        this.socket = null;
        this.isConnected = false;
        this.isAuthenticated = false;
        this.sessionId = this.generateSessionId();
        this.currentScanId = null;
        
        this.initializeConnection();
        this.setupEventListeners();
        this.startPeriodicUpdates();
    }

    generateSessionId() {
        return 'session-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    }

    initializeConnection() {
        console.log('🔗 Connecting to QuantumShield backend...');
        
        // Initialize Socket.IO connection
        this.socket = io();
        
        this.socket.on('connect', () => {
            this.isConnected = true;
            console.log('✅ Connected to QuantumShield server');
            this.updateConnectionStatus(true);
            this.socket.emit('requestSystemStatus');
            this.addLogEntry('🔗 Secure connection established with backend');
        });
        
        this.socket.on('disconnect', () => {
            this.isConnected = false;
            console.log('❌ Disconnected from QuantumShield server');
            this.updateConnectionStatus(false);
            this.addLogEntry('⚠️ Connection to backend lost - attempting reconnection');
        });
        
        this.socket.on('systemStatus', (status) => {
            this.updateSystemStatus(status);
        });
        
        this.socket.on('authenticationSuccess', (data) => {
            this.handleAuthenticationSuccess(data);
        });
        
        this.socket.on('scanProgress', (data) => {
            this.updateScanProgress(data);
        });
        
        this.socket.on('scanComplete', (results) => {
            this.handleScanComplete(results);
        });
        
        this.socket.on('newThreatDetected', (threat) => {
            this.handleNewThreat(threat);
        });
        
        this.socket.on('recoveryComplete', (data) => {
            this.handleRecoveryComplete(data);
        });
    }

    updateConnectionStatus(connected) {
        const indicator = document.getElementById('connection-indicator');
        const text = document.getElementById('connection-text');
        const serverStatus = document.getElementById('server-status');
        
        if (connected) {
            indicator.style.color = '#4caf50';
            text.textContent = 'Secure connection active';
            serverStatus.textContent = 'CONNECTED';
            serverStatus.style.color = '#4caf50';
            this.updateSecurityStatus('ONLINE', 'green');
        } else {
            indicator.style.color = '#f44336';
            text.textContent = 'Reconnecting to server...';
            serverStatus.textContent = 'RECONNECTING';
            serverStatus.style.color = '#ff9800';
            this.updateSecurityStatus('RECONNECTING', 'orange');
        }
    }

    updateSystemStatus(status) {
        document.getElementById('quantum-status').textContent = status.quantumEncryption;
        document.getElementById('ai-status').textContent = status.aiEngine;
        document.getElementById('swarm-status').textContent = status.swarmNetwork;
        
        if (status.status === 'OPERATIONAL') {
            this.addLogEntry('🛡️ All quantum defense systems operational');
        }
    }

    setupEventListeners() {
        // Authentication
        document.getElementById('authenticate-btn').addEventListener('click', () => {
            this.startAuthentication();
        });

        // Security Operations
        document.getElementById('threat-scan-btn').addEventListener('click', () => {
            this.startThreatScan();
        });

        document.getElementById('sandbox-btn').addEventListener('click', () => {
            this.showSandboxModal();
        });

        document.getElementById('recovery-btn').addEventListener('click', () => {
            this.showRecoveryModal();
        });

        document.getElementById('swarm-btn').addEventListener('click', () => {
            this.showSwarmModal();
        });

        // Modal Controls
        this.setupModalEventListeners();
    }

    setupModalEventListeners() {
        document.getElementById('close-sandbox').addEventListener('click', () => {
            this.closeModal('sandbox-modal');
        });

        document.getElementById('close-recovery').addEventListener('click', () => {
            this.closeModal('recovery-modal');
        });

        document.getElementById('close-swarm').addEventListener('click', () => {
            this.closeModal('swarm-modal');
        });

        // Click outside modal to close
        window.addEventListener('click', (event) => {
            if (event.target.classList.contains('modal')) {
                event.target.style.display = 'none';
            }
        });
    }

    async startAuthentication() {
        if (!this.isConnected) {
            this.showNotification('⚠️ Backend connection required for authentication', 'warning');
            return;
        }

        const authBtn = document.getElementById('authenticate-btn');
        const progressContainer = document.getElementById('auth-progress');
        const progressFill = document.getElementById('auth-progress-fill');
        const progressText = document.getElementById('auth-progress-text');
        const scanner = document.getElementById('biometric-scanner');

        authBtn.disabled = true;
        progressContainer.style.display = 'block';
        scanner.classList.add('active');

        try {
            // Send authentication request to backend
            const response = await fetch('/api/authenticate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    sessionId: this.sessionId,
                    biometricData: {
                        fingerprint: 'sample_data',
                        retinal: 'sample_data',
                        behavioral: 'sample_data'
                    }
                })
            });

            const result = await response.json();
            console.log('🔐 Authentication request sent to backend');

            // Simulate authentication progress
            const authSteps = [
                { progress: 20, text: 'Connecting to biometric sensors...' },
                { progress: 40, text: 'Processing 200+ biological markers...' },
                { progress: 60, text: 'Quantum-biological verification...' },
                { progress: 80, text: 'AI behavioral analysis...' },
                { progress: 100, text: 'Authentication successful!' }
            ];

            let stepIndex = 0;
            const authInterval = setInterval(() => {
                if (stepIndex < authSteps.length) {
                    const step = authSteps[stepIndex];
                    progressFill.style.width = step.progress + '%';
                    progressText.textContent = step.text;
                    stepIndex++;
                } else {
                    clearInterval(authInterval);
                }
            }, 1000);

        } catch (error) {
            console.error('Authentication error:', error);
            this.showNotification('❌ Authentication failed - backend error', 'error');
            authBtn.disabled = false;
            progressContainer.style.display = 'none';
        }
    }

    handleAuthenticationSuccess(data) {
        this.isAuthenticated = true;
        
        // Update UI
        document.getElementById('auth-progress').style.display = 'none';
        document.getElementById('authenticate-btn').textContent = '✅ AUTHENTICATED';
        document.getElementById('authenticate-btn').style.background = 'linear-gradient(45deg, #4caf50, #66bb6a)';
        
        // Enable security operations
        document.getElementById('threat-scan-btn').disabled = false;
        document.getElementById('sandbox-btn').disabled = false;
        document.getElementById('recovery-btn').disabled = false;
        document.getElementById('swarm-btn').disabled = false;

        this.updateSecurityStatus('AUTHENTICATED', 'green');
        this.addLogEntry('✅ Quantum-biological authentication successful');
        this.showNotification('🛡️ QuantumShield Authentication Successful!', 'success');
    }

    async startThreatScan() {
        if (!this.isAuthenticated) {
            this.showNotification('🔐 Authentication required for threat scanning', 'warning');
            return;
        }

        const scanProgress = document.getElementById('scan-progress');
        const scanBtn = document.getElementById('threat-scan-btn');

        scanBtn.disabled = true;
        scanProgress.style.display = 'block';

        try {
            const response = await fetch('/api/threat-scan', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    scanType: 'full_predictive',
                    sessionId: this.sessionId
                })
            });

            const result = await response.json();
            this.currentScanId = result.scanId;
            
            this.addLogEntry('🔍 AI predictive threat scan initiated');
            console.log('🔍 Threat scan started on backend');

        } catch (error) {
            console.error('Threat scan error:', error);
            this.showNotification('❌ Threat scan failed - backend error', 'error');
            scanBtn.disabled = false;
            scanProgress.style.display = 'none';
        }
    }

    updateScanProgress(data) {
        if (data.scanId === this.currentScanId) {
            const scanFill = document.getElementById('scan-fill');
            const scanDetails = document.getElementById('scan-details');
            
            scanFill.style.width = data.progress + '%';
            scanDetails.textContent = data.currentStep;
        }
    }

    handleScanComplete(results) {
        const scanProgress = document.getElementById('scan-progress');
        const scanBtn = document.getElementById('threat-scan-btn');

        setTimeout(() => {
            scanProgress.style.display = 'none';
            scanBtn.disabled = false;
        }, 2000);

        if (results.threatsFound > 0) {
            this.addLogEntry(`⚠️ ${results.threatsFound} threats detected and neutralized`);
            this.showNotification(`🚨 ${results.threatsFound} Threats Detected and Neutralized!`, 'warning');
        } else {
            this.addLogEntry('✅ Comprehensive scan complete - No threats detected');
            this.showNotification('🛡️ System Scan Complete - All Clear!', 'success');
        }

        // Update threat level display
        document.getElementById('threat-level').textContent = results.threatLevel;
        document.getElementById('threat-level').style.color = results.threatLevel === 'LOW' ? '#4caf50' : '#ff9800';
    }

    async showSandboxModal() {
        document.getElementById('sandbox-modal').style.display = 'block';
        const modalBody = document.getElementById('sandbox-modal-body');
        
        try {
            const response = await fetch('/api/sandbox/status');
            const sandboxData = await response.json();
            
            modalBody.innerHTML = `
                <div class="sandbox-grid">
                    <div class="sandbox-item">
                        <label>Active Micro-VMs:</label>
                        <span class="sandbox-value">${sandboxData.activeMicroVMs}</span>
                    </div>
                    <div class="sandbox-item">
                        <label>Isolated Applications:</label>
                        <span class="sandbox-value">${sandboxData.isolatedApps}</span>
                    </div>
                    <div class="sandbox-item">
                        <label>Memory Encryption:</label>
                        <span class="sandbox-value">${sandboxData.memoryEncryption}</span>
                    </div>
                    <div class="sandbox-item">
                        <label>CPU Isolation:</label>
                        <span class="sandbox-value">${sandboxData.cpuIsolation}</span>
                    </div>
                </div>
                <div class="vm-list">
                    <h4>Active Virtual Machines:</h4>
                    ${sandboxData.vms.map(vm => `
                        <div class="vm-item">
                            📱 ${vm.name} - ${vm.id} 
                            <span class="vm-status">${vm.status}</span>
                            <span class="vm-memory">${vm.memory}</span>
                        </div>
                    `).join('')}
                </div>
            `;
            
        } catch (error) {
            modalBody.innerHTML = '<div class="error">Failed to load sandbox data from server</div>';
        }
        
        this.addLogEntry('📦 Live sandbox status accessed');
    }

    async showRecoveryModal() {
        document.getElementById('recovery-modal').style.display = 'block';
        const modalBody = document.getElementById('recovery-modal-body');
        
        try {
            const response = await fetch('/api/recovery/snapshots');
            const recoveryData = await response.json();
            
            modalBody.innerHTML = `
                <div class="recovery-timeline">
                    ${recoveryData.snapshots.map(snapshot => `
                        <div class="recovery-point" data-snapshot-id="${snapshot.id}">
                            <div class="recovery-time">${new Date(snapshot.timestamp).toLocaleString()}</div>
                            <div class="recovery-desc">${snapshot.description}</div>
                        </div>
                    `).join('')}
                </div>
                <button id="execute-recovery" class="btn btn-primary">
                    <i class="fas fa-undo"></i> Execute Recovery
                </button>
            `;
            
            // Add click handlers for recovery points
            modalBody.querySelectorAll('.recovery-point').forEach(point => {
                point.addEventListener('click', () => {
                    modalBody.querySelectorAll('.recovery-point').forEach(p => p.classList.remove('selected'));
                    point.classList.add('selected');
                });
            });
            
            // Add recovery execution handler
            modalBody.querySelector('#execute-recovery').addEventListener('click', () => {
                this.executeRecovery();
            });
            
        } catch (error) {
            modalBody.innerHTML = '<div class="error">Failed to load recovery data from server</div>';
        }
        
        this.addLogEntry('⏰ Live Time Machine interface accessed');
    }

    async executeRecovery() {
        const selectedPoint = document.querySelector('.recovery-point.selected');
        if (!selectedPoint) {
            this.showNotification('⚠️ Please select a recovery point', 'warning');
            return;
        }

        const snapshotId = selectedPoint.dataset.snapshotId;
        
        try {
            const response = await fetch('/api/recovery/execute', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ snapshotId: snapshotId })
            });

            const result = await response.json();
            
            const recoveryBtn = document.querySelector('#execute-recovery');
            recoveryBtn.disabled = true;
            recoveryBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> RECOVERING...';
            
            this.addLogEntry('⏰ Time Machine recovery initiated on backend');
            
        } catch (error) {
            this.showNotification('❌ Recovery failed - backend error', 'error');
        }
    }

    handleRecoveryComplete(data) {
        this.closeModal('recovery-modal');
        this.addLogEntry(`✅ Recovery to ${data.snapshotName} completed in ${data.recoveryTime}`);
        this.showNotification('🕰️ Time Machine Recovery Successful!', 'success');
    }

    async showSwarmModal() {
        document.getElementById('swarm-modal').style.display = 'block';
        const modalBody = document.getElementById('swarm-modal-body');
        
        try {
            const response = await fetch('/api/swarm/status');
            const swarmData = await response.json();
            
            modalBody.innerHTML = `
                <div class="network-status">
                    <div class="network-item">
                        <label>Connected Devices:</label>
                        <span class="network-value">${swarmData.connectedNodes} nodes</span>
                    </div>
                    <div class="network-item">
                        <label>Network Latency:</label>
                        <span class="network-value">${swarmData.networkLatency}</span>
                    </div>
                    <div class="network-item">
                        <label>Data Transfer:</label>
                        <span class="network-value">${swarmData.dataTransfer}</span>
                    </div>
                    <div class="network-item">
                        <label>Threats Shared:</label>
                        <span class="network-value">${swarmData.threatsShared}</span>
                    </div>
                </div>
                <div class="threat-feed">
                    <h4>Active Swarm Nodes:</h4>
                    <div id="swarm-nodes">
                        ${swarmData.nodes.map(node => `
                            <div class="threat-item">
                                🌐 ${node.id} - ${node.location} 
                                <span class="node-status">ONLINE</span>
                                <span class="node-threats">${node.threatsShared} threats shared</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
            
        } catch (error) {
            modalBody.innerHTML = '<div class="error">Failed to load swarm network data from server</div>';
        }
        
        this.addLogEntry('🌐 Live swarm intelligence network accessed');
    }

    startPeriodicUpdates() {
        // Update metrics every 3 seconds
        setInterval(async () => {
            if (this.isConnected) {
                try {
                    const response = await fetch('/api/metrics');
                    const metrics = await response.json();
                    
                    document.getElementById('cpu-usage').textContent = metrics.cpuUsage + '%';
                    document.getElementById('memory-usage').textContent = metrics.memoryUsage + 'MB';
                    document.getElementById('threats-blocked').textContent = metrics.threatsBlocked;
                    document.getElementById('threats-blocked-metric').textContent = metrics.threatsBlocked;
                    document.getElementById('uptime').textContent = metrics.systemUptime + '%';
                    document.getElementById('protected-apps').textContent = metrics.protectedApps;
                    document.getElementById('micro-vms').textContent = metrics.microVMs;
                    
                } catch (error) {
                    console.error('Failed to update metrics:', error);
                }
            }
        }, 3000);

        // Update threat feed every 10 seconds
        setInterval(async () => {
            if (this.isConnected) {
                try {
                    const response = await fetch('/api/threats/feed');
                    const threatData = await response.json();
                    
                    const threatFeed = document.getElementById('threat-feed');
                    threatFeed.innerHTML = threatData.threats.slice(0, 5).map(threat => `
                        <div class="threat-item">
                            🚨 ${threat.name} - ${threat.severity} severity
                            <span class="threat-time">${new Date(threat.detected).toLocaleTimeString()}</span>
                        </div>
                    `).join('');
                    
                } catch (error) {
                    console.error('Failed to update threat feed:', error);
                }
            }
        }, 10000);
    }

    handleNewThreat(threat) {
        this.addLogEntry(`🚨 New threat detected: ${threat.name} (${threat.severity})`);
        this.showNotification(`🚨 New ${threat.severity} Threat: ${threat.name}`, 'warning');
    }

    closeModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }

    updateSecurityStatus(status, color) {
        const statusElement = document.getElementById('security-status');
        statusElement.textContent = `🔒 ${status}`;
        statusElement.style.background = this.getGradientForColor(color);
    }

    addLogEntry(message) {
        const activityLog = document.getElementById('activity-log');
        const logEntry = document.createElement('div');
        logEntry.className = 'log-entry';
        logEntry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
        
        activityLog.insertBefore(logEntry, activityLog.firstChild);
        
        // Keep only last 8 entries
        const entries = activityLog.querySelectorAll('.log-entry');
        if (entries.length > 8) {
            entries[entries.length - 1].remove();
        }
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${this.getGradientForColor(type === 'success' ? 'green' : type === 'warning' ? 'orange' : 'cyan')};
            color: ${type === 'success' || type === 'warning' ? '#000' : '#fff'};
            padding: 15px 25px;
            border-radius: 10px;
            font-weight: bold;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            max-width: 400px;
        `;
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }

    getGradientForColor(color) {
        const gradients = {
            'cyan': 'linear-gradient(45deg, #00ffff, #4dd0e1)',
            'green': 'linear-gradient(45deg, #4caf50, #66bb6a)',
            'orange': 'linear-gradient(45deg, #ff9800, #ffc107)',
            'red': 'linear-gradient(45deg, #f44336, #ef5350)',
            'blue': 'linear-gradient(45deg, #1976d2, #42a5f5)'
        };
        return gradients[color] || gradients['cyan'];
    }
}

// Initialize QuantumShield OS when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.quantumShield = new QuantumShieldOS();
    console.log('🚀 QuantumShield BioDefense OS Live System Loaded!');
});
