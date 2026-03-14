# CI/CD Pipeline Setup Documentation

## Overview

This document describes the complete CI/CD pipeline setup for the HJM Dental Laboratory Management System frontend. The pipeline is built using GitHub Actions and supports multiple environments (staging and production).

## Architecture

### Workflow Files

1. **ci.yml** - Main CI pipeline (runs on push/PR)
2. **deploy-staging.yml** - Staging deployment (runs on develop branch)
3. **deploy-production.yml** - Production deployment (runs on main branch)
4. **dependency-check.yml** - Daily dependency vulnerability checks

### Environments

- **Development**: Local development environment
- **Staging**: Pre-production environment for testing
- **Production**: Live production environment

## CI Pipeline (ci.yml)

### Triggers

- Push to `main` or `develop` branches
- Pull requests to `main` or `develop` branches
- Changes to `frontend/**` or `.github/workflows/ci.yml`

### Jobs

#### 1. Lint Job
- **Purpose**: Check code quality and formatting
- **Steps**:
  - Checkout code
  - Setup Node.js 18
  - Install dependencies
  - Run ESLint
  - Check Prettier formatting
- **Failure**: Blocks merge if linting fails

#### 2. Test Job
- **Purpose**: Run unit and integration tests
- **Steps**:
  - Checkout code
  - Setup Node.js 18
  - Install dependencies
  - Run tests with coverage
  - Upload coverage to Codecov
  - Archive coverage reports
- **Coverage**: Minimum 80% required
- **Artifacts**: Coverage reports stored for 30 days

#### 3. Build Job
- **Purpose**: Build the production bundle
- **Dependencies**: Requires lint and test to pass
- **Steps**:
  - Checkout code
  - Setup Node.js 18
  - Install dependencies
  - Build with Vite
  - Archive build artifacts
- **Artifacts**: dist/ folder stored for 5 days

#### 4. Security Scan Job
- **Purpose**: Check for security vulnerabilities
- **Steps**:
  - Checkout code
  - Setup Node.js 18
  - Install dependencies
  - Run npm audit
  - Run Snyk security scan
- **Note**: Continues on error to not block pipeline

#### 5. Quality Gate Job
- **Purpose**: Verify all checks passed
- **Dependencies**: Requires all jobs to complete
- **Actions**:
  - Checks all job statuses
  - Comments on PR with results
  - Fails if any critical job failed

## Staging Deployment (deploy-staging.yml)

### Triggers

- Push to `develop` branch
- Manual trigger via workflow_dispatch

### Environment

- **URL**: https://staging.hjm-dental.example.com
- **API**: Configured via `STAGING_API_URL` secret

### Deployment Steps

1. **Checkout & Setup**: Get code and setup Node.js
2. **Quality Checks**: Run lint, tests, and build
3. **Docker Build**: Build and push Docker image to GHCR
4. **Deploy**: SSH into staging server and deploy
5. **Smoke Tests**: Run basic health checks
6. **Notifications**: Send Slack notification

### Required Secrets

```
STAGING_API_URL          # Backend API URL for staging
STAGING_HOST             # Staging server hostname/IP
STAGING_USER             # SSH username
STAGING_SSH_KEY          # SSH private key
SLACK_WEBHOOK            # Slack webhook for notifications
```

## Production Deployment (deploy-production.yml)

### Triggers

- Push to `main` branch
- Manual trigger via workflow_dispatch

### Environment

- **URL**: https://hjm-dental.example.com
- **API**: Configured via `PRODUCTION_API_URL` secret
- **Protection**: Requires environment approval

### Deployment Steps

1. **Pre-Deploy Checks**: Lint, test, coverage, build
2. **Docker Build**: Build and push Docker image
3. **GitHub Release**: Create release tag
4. **Deploy**: SSH into production server
5. **Health Check**: Verify service is healthy
6. **Notifications**: Send Slack notification
7. **Rollback**: Automatic rollback on failure

### Required Secrets

```
PRODUCTION_API_URL       # Backend API URL for production
PRODUCTION_HOST          # Production server hostname/IP
PRODUCTION_USER          # SSH username
PRODUCTION_SSH_KEY       # SSH private key
SLACK_WEBHOOK            # Slack webhook for notifications
```

## Dependency Check (dependency-check.yml)

### Triggers

- Daily at 2 AM UTC
- Push to package.json files
- Manual trigger

### Checks

- Outdated packages
- Security vulnerabilities (npm audit)
- SBOM generation (Software Bill of Materials)

### Notifications

- Slack alert on vulnerabilities

## Docker Setup

### Dockerfile

Multi-stage build for optimized image:

1. **Builder Stage**:
   - Node 18 Alpine base
   - Install dependencies
   - Build application

2. **Production Stage**:
   - Node 18 Alpine base
   - Copy built application
   - Non-root user for security
   - Health check endpoint
   - Serve on port 3000

### Docker Compose

#### Staging (docker-compose.staging.yml)

```yaml
Services:
  - frontend: Node app on port 3000
  - nginx: Reverse proxy on ports 80/443
```

#### Production (docker-compose.production.yml)

```yaml
Services:
  - frontend: Node app with resource limits
  - nginx: Reverse proxy with caching
```

## Nginx Configuration

### Staging (nginx/nginx.staging.conf)

- SSL/TLS with staging certificates
- Rate limiting: 10 req/s general, 30 req/s API
- Gzip compression
- Security headers
- Cache for static assets (1 day)

### Production (nginx/nginx.production.conf)

- SSL/TLS with production certificates
- Rate limiting: 20 req/s general, 50 req/s API
- Gzip compression
- Enhanced security headers with CSP
- Proxy caching for static assets (7 days)
- OCSP stapling
- Deny access to sensitive files

## Environment Variables

### Frontend Environment Variables

```
VITE_API_URL          # Backend API URL
VITE_ENV              # Environment (dev, staging, production)
NODE_ENV              # Node environment (production)
```

### GitHub Secrets

```
GITHUB_TOKEN          # Automatically provided by GitHub
SNYK_TOKEN            # Snyk security scanning token
SLACK_WEBHOOK         # Slack webhook URL
STAGING_*             # Staging environment secrets
PRODUCTION_*          # Production environment secrets
```

## Setup Instructions

### 1. GitHub Secrets

Add the following secrets to your GitHub repository:

```bash
# Staging
STAGING_API_URL=https://api-staging.example.com
STAGING_HOST=staging.example.com
STAGING_USER=deploy
STAGING_SSH_KEY=<private-key>

# Production
PRODUCTION_API_URL=https://api.example.com
PRODUCTION_HOST=production.example.com
PRODUCTION_USER=deploy
PRODUCTION_SSH_KEY=<private-key>

# Notifications
SLACK_WEBHOOK=https://hooks.slack.com/services/...

# Security
SNYK_TOKEN=<snyk-token>
```

### 2. SSH Key Setup

Generate SSH keys for deployment:

```bash
ssh-keygen -t ed25519 -f deploy_key -N ""
```

Add public key to server's `~/.ssh/authorized_keys`

### 3. SSL Certificates

Place SSL certificates in `nginx/ssl/`:

```
nginx/ssl/
├── staging.crt
├── staging.key
├── production.crt
└── production.key
```

### 4. Server Setup

On staging and production servers:

```bash
# Install Docker and Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Create deployment directory
mkdir -p /app/hjm-dental
cd /app/hjm-dental

# Copy docker-compose files
scp docker-compose.*.yml user@server:/app/hjm-dental/
scp -r nginx/ user@server:/app/hjm-dental/
```

### 5. GitHub Actions Configuration

1. Go to repository Settings → Environments
2. Create `staging` environment
3. Create `production` environment
4. Add required secrets to each environment
5. Configure deployment protection rules for production

## Monitoring and Troubleshooting

### View Workflow Runs

1. Go to repository → Actions tab
2. Select workflow to view runs
3. Click run to see detailed logs

### Common Issues

#### Build Fails

- Check Node.js version compatibility
- Verify all dependencies are installed
- Check for TypeScript errors: `npm run build`

#### Tests Fail

- Run tests locally: `npm run test:run`
- Check coverage: `npm run test:coverage`
- Review test output for specific failures

#### Deployment Fails

- Check SSH connectivity to server
- Verify Docker is running on server
- Check disk space: `df -h`
- Review Docker logs: `docker logs hjm-frontend-staging`

#### Health Check Fails

- Verify service is running: `docker ps`
- Check service logs: `docker logs hjm-frontend-staging`
- Test endpoint: `curl http://localhost:3000/health`

### Logs

#### GitHub Actions Logs

- Available in Actions tab for each workflow run
- Stored for 90 days

#### Server Logs

```bash
# Docker logs
docker logs hjm-frontend-staging
docker logs hjm-nginx-staging

# Nginx logs
docker exec hjm-nginx-staging tail -f /var/log/nginx/access.log
docker exec hjm-nginx-staging tail -f /var/log/nginx/error.log
```

## Performance Optimization

### Build Optimization

- Code splitting by feature
- Lazy loading for routes
- Tree shaking for unused code
- CSS minification
- JavaScript minification

### Runtime Optimization

- Gzip compression
- Static asset caching
- Proxy caching
- Rate limiting
- Resource limits (CPU, memory)

## Security Best Practices

### Code Security

- ESLint for code quality
- npm audit for vulnerabilities
- Snyk for security scanning
- SBOM generation for tracking

### Deployment Security

- Non-root Docker user
- SSL/TLS encryption
- Security headers
- Rate limiting
- Input validation

### Secret Management

- GitHub Secrets for sensitive data
- SSH keys for deployment
- No secrets in code or logs
- Regular key rotation

## Maintenance

### Regular Tasks

- Update dependencies: `npm update`
- Review security advisories: `npm audit`
- Monitor disk space on servers
- Review and rotate SSH keys
- Update SSL certificates before expiration

### Scheduled Tasks

- Daily dependency checks (2 AM UTC)
- Weekly security scans
- Monthly performance reviews
- Quarterly security audits

## Rollback Procedures

### Automatic Rollback

Production deployment includes automatic rollback on failure:

1. Deployment fails
2. Rollback job triggered
3. Previous Docker image pulled
4. Service restarted with previous version
5. Slack notification sent

### Manual Rollback

```bash
# SSH into production server
ssh user@production.example.com

# Stop current version
docker-compose -f docker-compose.production.yml down

# Pull previous image
docker pull ghcr.io/hjm-dental/frontend:previous-tag

# Update docker-compose.yml with previous tag
# Then restart
docker-compose -f docker-compose.production.yml up -d
```

## References

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Docker Documentation](https://docs.docker.com/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Vite Documentation](https://vitejs.dev/)
- [Jest Documentation](https://jestjs.io/)
