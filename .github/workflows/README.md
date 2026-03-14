# GitHub Actions Workflows

This directory contains all GitHub Actions workflows for the HJM Dental Laboratory Management System.

## Workflows Overview

### 1. CI Pipeline (`ci.yml`)

**Trigger**: Push to main/develop, Pull requests, Manual trigger

**Purpose**: Runs continuous integration checks on every code change

**Jobs**:
- **Lint**: ESLint and Prettier checks
- **Test**: Unit tests with coverage reporting
- **Build**: Production build verification
- **Security Scan**: npm audit and Snyk scanning
- **Quality Gate**: Verifies all checks passed

**Duration**: ~5-10 minutes

**Artifacts**:
- Coverage reports (30 days)
- Build artifacts (5 days)

### 2. Deploy to Staging (`deploy-staging.yml`)

**Trigger**: Push to develop branch, Manual trigger

**Purpose**: Deploys to staging environment for testing

**Jobs**:
- Quality checks (lint, test, build)
- Docker image build and push
- Deploy to staging server
- Smoke tests
- Slack notification

**Duration**: ~10-15 minutes

**Requirements**:
- Staging server SSH access
- Docker registry credentials
- Slack webhook

### 3. Deploy to Production (`deploy-production.yml`)

**Trigger**: Push to main branch, Manual trigger

**Purpose**: Deploys to production environment

**Jobs**:
- Pre-deployment checks
- Docker image build and push
- GitHub release creation
- Deploy to production server
- Health checks
- Automatic rollback on failure
- Slack notification

**Duration**: ~15-20 minutes

**Requirements**:
- Production server SSH access
- Docker registry credentials
- Slack webhook
- Environment approval (optional)

### 4. Dependency Check (`dependency-check.yml`)

**Trigger**: Daily at 2 AM UTC, Push to package.json, Manual trigger

**Purpose**: Checks for outdated and vulnerable dependencies

**Jobs**:
- Check for outdated packages
- npm audit
- SBOM generation
- Slack notification on vulnerabilities

**Duration**: ~5 minutes

### 5. Maintenance (`maintenance.yml`)

**Trigger**: Weekly on Sunday at 3 AM UTC, Manual trigger

**Purpose**: Performs routine maintenance tasks

**Jobs**:
- Cleanup old artifacts
- Check for dependency updates
- Cleanup GitHub Actions cache
- Generate performance report
- Security audit
- Slack notification

**Duration**: ~10-15 minutes

## Workflow Status

View workflow status and logs:

1. Go to repository → Actions tab
2. Select workflow to view runs
3. Click run to see detailed logs

## Secrets Configuration

Required secrets for workflows to function:

### GitHub Secrets

```
GITHUB_TOKEN          # Automatically provided by GitHub
```

### Staging Secrets

```
STAGING_API_URL       # Backend API URL for staging
STAGING_HOST          # Staging server hostname/IP
STAGING_USER          # SSH username for staging
STAGING_SSH_KEY       # SSH private key for staging
```

### Production Secrets

```
PRODUCTION_API_URL    # Backend API URL for production
PRODUCTION_HOST       # Production server hostname/IP
PRODUCTION_USER       # SSH username for production
PRODUCTION_SSH_KEY    # SSH private key for production
```

### External Services

```
SLACK_WEBHOOK         # Slack webhook for notifications
SNYK_TOKEN            # Snyk security scanning token (optional)
```

## Setting Up Secrets

1. Go to repository Settings → Secrets and variables → Actions
2. Click "New repository secret"
3. Enter secret name and value
4. Click "Add secret"

For environment-specific secrets:

1. Go to Settings → Environments
2. Select environment (staging/production)
3. Add secrets under "Environment secrets"

## Workflow Triggers

### Push Triggers

Workflows trigger on push to specific branches:

- `main`: Production deployment
- `develop`: Staging deployment
- `feature/*`: CI pipeline only

### Pull Request Triggers

CI pipeline runs on all pull requests to main/develop

### Schedule Triggers

- Dependency check: Daily at 2 AM UTC
- Maintenance: Weekly on Sunday at 3 AM UTC

### Manual Triggers

All workflows can be triggered manually via Actions tab:

1. Go to Actions tab
2. Select workflow
3. Click "Run workflow"
4. Select branch
5. Click "Run workflow"

## Workflow Paths

Workflows only trigger on changes to specific paths:

- `frontend/**`: Frontend changes
- `.github/workflows/*.yml`: Workflow changes
- `package*.json`: Dependency changes

This prevents unnecessary workflow runs for unrelated changes.

## Monitoring Workflows

### View Logs

1. Go to Actions tab
2. Click workflow run
3. Click job to expand
4. Click step to view logs

### Download Artifacts

1. Go to workflow run
2. Scroll to "Artifacts" section
3. Click artifact to download

### View Annotations

Workflow annotations appear as:
- Errors (red)
- Warnings (yellow)
- Notices (blue)

## Troubleshooting

### Workflow Not Triggering

1. Check branch name matches trigger
2. Check file paths match trigger paths
3. Check workflow file syntax
4. Check workflow is enabled

### Build Fails

1. Check Node.js version compatibility
2. Check dependencies are installed
3. Check for TypeScript errors
4. Check for ESLint errors

### Deployment Fails

1. Check SSH credentials
2. Check Docker on server
3. Check disk space
4. Check network connectivity

### Tests Fail

1. Run tests locally
2. Check test output
3. Check for environment-specific issues
4. Check for flaky tests

## Best Practices

### Workflow Design

- Keep workflows focused and single-purpose
- Use job dependencies for ordering
- Use conditional steps for optional tasks
- Cache dependencies for faster builds

### Error Handling

- Use `continue-on-error` for non-critical steps
- Provide clear error messages
- Include troubleshooting steps in logs
- Send notifications on failures

### Performance

- Use matrix builds for parallel testing
- Cache dependencies and build artifacts
- Use smaller base images for Docker
- Optimize workflow steps

### Security

- Use secrets for sensitive data
- Rotate SSH keys regularly
- Use environment protection rules
- Audit workflow permissions

## Workflow Customization

### Adding New Workflows

1. Create new file in `.github/workflows/`
2. Define trigger events
3. Define jobs and steps
4. Test workflow locally
5. Commit and push

### Modifying Existing Workflows

1. Edit workflow file
2. Test changes locally
3. Commit and push
4. Monitor first run

### Disabling Workflows

1. Edit workflow file
2. Comment out or remove trigger events
3. Commit and push

Or disable via UI:

1. Go to Actions tab
2. Select workflow
3. Click "..." menu
4. Click "Disable workflow"

## Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Workflow Syntax](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions)
- [Actions Marketplace](https://github.com/marketplace?type=actions)
- [Workflow Examples](https://github.com/actions/starter-workflows)

## Support

For issues or questions:

1. Check workflow logs for error messages
2. Review GitHub Actions documentation
3. Check Actions Marketplace for similar workflows
4. Contact DevOps team
