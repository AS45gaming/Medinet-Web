
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}


const pythonServices = [
    {
        name: 'Doctor Panel AI',
        path: path.join(__dirname, '..', '..', '..', 'Chatbot', 'doctorpanelAi-simple.py'),
        port: 5002,
        env: 'PYTHON_API_URL'
    },
    {
        name: 'Cancer Detection',
        path: path.join(__dirname, '..', '..', '..', 'Chatbot', 'cancer_detection', 'cancer_detector_simple.py'),
        port: 5003,
        env: 'CANCER_API_URL'
    }
];

function checkPythonServices() {
    log('\n🔍 Checking Python AI Services...', 'yellow');
    
    let allServicesAvailable = true;
    
    pythonServices.forEach(service => {
        if (fs.existsSync(service.path)) {
            log(`✅ ${service.name} - Found at ${service.path}`, 'green');
        } else {
            log(`❌ ${service.name} - Not found at ${service.path}`, 'red');
            allServicesAvailable = false;
        }
    });
    
    return allServicesAvailable;
}

function startPythonService(service) {
    return new Promise((resolve, reject) => {
        log(`🚀 Starting ${service.name} (Port ${service.port})...`, 'cyan');
        
        const pythonProcess = spawn('python', [service.path], {
            stdio: ['pipe', 'pipe', 'pipe'],
            cwd: path.dirname(service.path),
            shell: true
        });
        
        let output = '';
        let errorOutput = '';
        
        pythonProcess.stdout.on('data', (data) => {
            output += data.toString();
        });
        
        pythonProcess.stderr.on('data', (data) => {
            errorOutput += data.toString();
        });
        
        pythonProcess.on('close', (code) => {
            if (code === 0) {
                log(`✅ ${service.name} started successfully!`, 'green');
                resolve({ success: true, output });
            } else {
                log(`❌ ${service.name} failed to start (exit code: ${code})`, 'red');
                if (errorOutput) {
                    log(`Error: ${errorOutput}`, 'red');
                }
                resolve({ success: false, error: errorOutput });
            }
        });
        
        pythonProcess.on('error', (error) => {
            log(`❌ Failed to start ${service.name}: ${error.message}`, 'red');
            reject(error);
        });
        
        // Set timeout
        setTimeout(() => {
            pythonProcess.kill();
            resolve({ success: false, error: 'Startup timeout' });
        }, 10000);
    });
}

async function startAllPythonServices() {
    log('\n🚀 Starting All Python AI Services...', 'cyan');
    
    const results = [];
    
    for (const service of pythonServices) {
        try {
            const result = await startPythonService(service);
            results.push({ ...service, ...result });
            
            // Wait a moment between services
            await new Promise(resolve => setTimeout(resolve, 2000));
        } catch (error) {
            results.push({ ...service, success: false, error: error.message });
        }
    }
    
    return results;
}

function showServiceStatus(results) {
    log('\n📊 Service Status Summary:', 'bright');
    log('================================', 'cyan');
    
    results.forEach(result => {
        const status = result.success ? '✅ ONLINE' : '❌ OFFLINE';
        const color = result.success ? 'green' : 'red';
        log(`${status} ${result.name} (Port ${result.port})`, color);
    });
    
    log('================================', 'cyan');
    
    const onlineCount = results.filter(r => r.success).length;
    const totalCount = results.length;
    
    if (onlineCount === totalCount) {
        log(`\n🎉 All ${totalCount} Python AI services are running!`, 'green');
    } else {
        log(`\n⚠️  ${onlineCount}/${totalCount} services are running`, 'yellow');
    }
}

function showNextSteps() {
    log('\n📋 Next Steps:', 'bright');
    log('================================', 'cyan');
    log('1. Main Server: npm start (Port 8000)', 'white');
    log('2. Frontend: cd doctor && npm run dev (Port 5174)', 'white');
    log('3. Test the Doctor Panel AI in the frontend', 'white');
    log('================================', 'cyan');
    
    log('\n🔗 Available Endpoints:', 'bright');
    log('- Main Server: http://localhost:8000/api/doctor-panel/*', 'white');
    log('- Doctor Panel AI: http://localhost:5000', 'white');
    log('- Cancer Detection: http://localhost:5001', 'white');
    log('================================', 'cyan');
}

async function main() {
    log('', 'reset');
    log('🏥 Doctor Panel AI System Startup', 'cyan');
    log('================================', 'cyan');
    
    // Check if Python services exist
    if (!checkPythonServices()) {
        log('\n❌ Some Python services are missing. Please check the file paths.', 'red');
        process.exit(1);
    }
    
    // Start all Python services
    const results = await startAllPythonServices();
    
    // Show status
    showServiceStatus(results);
    
    // Show next steps
    showNextSteps();
    
    log('\n✨ Startup script completed!', 'green');
    log('   You can now start the main server and frontend.', 'white');
}

// Handle process termination
process.on('SIGINT', () => {
    log('\n🛑 Shutting down startup script...', 'yellow');
    process.exit(0);
});

process.on('SIGTERM', () => {
    log('\n🛑 Shutting down startup script...', 'yellow');
    process.exit(0);
});

// Run the main function
main().catch(error => {
    console.error('Startup script error:', error);
    process.exit(1);
});
