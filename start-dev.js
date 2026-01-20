const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting HJM Dental Laboratory development environment...\n');

// Start backend
console.log('📦 Starting backend server (port 3000)...');
const backend = spawn('npm', ['start'], {
  cwd: path.join(__dirname, 'backend'),
  stdio: 'inherit',
  shell: true,
});

// Start frontend after a small delay
setTimeout(() => {
  console.log('\n📦 Starting frontend dev server (port 5173)...');
  const frontend = spawn('npm', ['run', 'dev'], {
    cwd: path.join(__dirname, 'frontend'),
    stdio: 'inherit',
    shell: true,
  });

  // Handle frontend process exit
  frontend.on('exit', (code) => {
    console.log(`Frontend process exited with code ${code}`);
    backend.kill();
    process.exit(code);
  });
}, 1000);

// Handle backend process exit
backend.on('exit', (code) => {
  console.log(`Backend process exited with code ${code}`);
  process.exit(code);
});

// Handle parent process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down servers...');
  backend.kill();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down servers...');
  backend.kill();
  process.exit(0);
});
