# Test HJM Backend API
Write-Host "🧪 Testing HJM Backend API" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host ""

Start-Sleep -Seconds 2

# Test 1: Login
Write-Host "1️⃣ Testing Login Endpoint" -ForegroundColor Yellow
$headers = @{"Content-Type"="application/json"}
$loginBody = '{"email":"admin@hjmclinic.com","password":"admin123"}'

try {
    $loginResp = Invoke-WebRequest -Uri "http://localhost:3000/api/auth/login" `
        -Method POST -Headers $headers -Body $loginBody -ErrorAction Stop
    
    $loginJson = $loginResp.Content | ConvertFrom-Json
    Write-Host "✅ Login SUCCESS" -ForegroundColor Green
    Write-Host "   Email: $($loginJson.user.email)"
    Write-Host "   Role: $($loginJson.user.role)"
    Write-Host "   UserID: $($loginJson.user.userID)"
    $token = $loginJson.token
    Write-Host ""
} catch {
    Write-Host "❌ Login FAILED: $_" -ForegroundColor Red
    exit 1
}

# Test 2: Get Clients (requires token)
Write-Host "2️⃣ Testing Get Clients Endpoint" -ForegroundColor Yellow
$authHeaders = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
}

try {
    $clientsResp = Invoke-WebRequest -Uri "http://localhost:3000/api/clients" `
        -Method GET -Headers $authHeaders -ErrorAction Stop
    
    $clientsJson = $clientsResp.Content | ConvertFrom-Json
    Write-Host "✅ Get Clients SUCCESS" -ForegroundColor Green
    Write-Host "   Total Clients: $($clientsJson.Count)"
    if ($clientsJson.value.Count -gt 0) {
        Write-Host "   Sample Client: $($clientsJson.value[0].clientName)"
    }
    Write-Host ""
} catch {
    Write-Host "❌ Get Clients FAILED: $_" -ForegroundColor Red
}

# Test 3: Get Clinics
Write-Host "3️⃣ Testing Get Clinics Endpoint" -ForegroundColor Yellow
try {
    $clinicsResp = Invoke-WebRequest -Uri "http://localhost:3000/api/clinics" `
        -Method GET -Headers $authHeaders -ErrorAction Stop
    
    $clinicsJson = $clinicsResp.Content | ConvertFrom-Json
    Write-Host "✅ Get Clinics SUCCESS" -ForegroundColor Green
    Write-Host "   Total Clinics: $($clinicsJson.Count)"
    if ($clinicsJson.value.Count -gt 0) {
        Write-Host "   Sample Clinic: $($clinicsJson.value[0].clinicName)"
    }
    Write-Host ""
} catch {
    Write-Host "❌ Get Clinics FAILED: $_" -ForegroundColor Red
}

# Test 4: Get Job Orders
Write-Host "4️⃣ Testing Get Job Orders Endpoint" -ForegroundColor Yellow
try {
    $jobOrdersResp = Invoke-WebRequest -Uri "http://localhost:3000/api/joborders" `
        -Method GET -Headers $authHeaders -ErrorAction Stop
    
    $jobOrdersJson = $jobOrdersResp.Content | ConvertFrom-Json
    Write-Host "✅ Get Job Orders SUCCESS" -ForegroundColor Green
    Write-Host "   Total Job Orders: $($jobOrdersJson.Count)"
    if ($jobOrdersJson.value.Count -gt 0) {
        Write-Host "   Sample Job: $($jobOrdersJson.value[0].patientName)"
    }
    Write-Host ""
} catch {
    Write-Host "❌ Get Job Orders FAILED: $_" -ForegroundColor Red
}

# Test 5: Get Dashboard Stats
Write-Host "5️⃣ Testing Dashboard Stats Endpoint" -ForegroundColor Yellow
try {
    $statsResp = Invoke-WebRequest -Uri "http://localhost:3000/api/stats/dashboard" `
        -Method GET -Headers $authHeaders -ErrorAction Stop
    
    $statsJson = $statsResp.Content | ConvertFrom-Json
    Write-Host "✅ Dashboard Stats SUCCESS" -ForegroundColor Green
    Write-Host "   Total Clients: $($statsJson.totalClients)"
    Write-Host "   Total Clinics: $($statsJson.totalClinics)"
    Write-Host "   Active Orders: $($statsJson.activeOrders)"
    Write-Host ""
} catch {
    Write-Host "❌ Dashboard Stats FAILED: $_" -ForegroundColor Red
}

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "✅ ALL TESTS COMPLETED" -ForegroundColor Green
Write-Host ""
