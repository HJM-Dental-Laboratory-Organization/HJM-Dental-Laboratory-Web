const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting HJM Dental Laboratory development environment...\n');

let backend;

// Start frontend first (so proxy auto-detection sees it)
console.log('📦 Starting frontend dev server (port 5173)...');
const frontend = spawn('npm', ['run', 'dev'], {
  cwd: path.join(__dirname, 'frontend'),
  stdio: 'inherit',
  shell: true,
});

// Start backend after frontend is ready
setTimeout(() => {
  console.log('\n📦 Starting backend server (port 3000)...');
  backend = spawn('npm', ['start'], {
    cwd: path.join(__dirname, 'backend'),
    stdio: 'inherit',
    shell: true,
  });

  // Handle backend process exit
  backend.on('exit', (code) => {
    console.log(`Backend process exited with code ${code}`);
    frontend.kill();
    process.exit(code);
  });
}, 2000);

// Handle frontend process exit
frontend.on('exit', (code) => {
  console.log(`Frontend process exited with code ${code}`);
  if (backend) backend.kill();
  process.exit(code);
});

// Handle parent process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down servers...');
  frontend.kill();
  if (backend) backend.kill();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down servers...');
  frontend.kill();
  if (backend) backend.kill();
  process.exit(0);
});
