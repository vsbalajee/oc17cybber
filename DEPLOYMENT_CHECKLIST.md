# Deployment Checklist

## Pre-Deployment

### Code Quality
- [ ] All tests passing (≥70% coverage)
- [ ] Linting checks passing
- [ ] No critical security vulnerabilities
- [ ] Code review completed
- [ ] All pages/routes validated
- [ ] Sample content reviewed

### Configuration
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] Database schema verified (correct naming)
- [ ] RLS policies enabled and tested
- [ ] CORS settings configured

### Pages & Navigation
- [ ] All expected routes accessible
- [ ] Navigation links working
- [ ] 404 error pages configured
- [ ] Page content populated
- [ ] Mobile responsive design verified

### Security
- [ ] Input validation on all forms
- [ ] Authentication working correctly
- [ ] Authorization rules tested
- [ ] Rate limiting enabled
- [ ] Security headers configured
- [ ] Secrets not in codebase

### Database
- [ ] Supabase project created
- [ ] Migrations applied in order
- [ ] RLS policies tested
- [ ] Sample data inserted
- [ ] Backup strategy configured

### Performance
- [ ] Build optimized for production
- [ ] Static assets cached
- [ ] Images optimized
- [ ] Load time < 3 seconds
- [ ] Core Web Vitals passing

## Deployment

### Initial Deployment
- [ ] DNS configured
- [ ] SSL certificate issued
- [ ] Environment variables set on platform
- [ ] Health checks configured
- [ ] Monitoring enabled

### Post-Deployment
- [ ] All pages accessible
- [ ] Forms submitting correctly
- [ ] Database connections working
- [ ] Authentication functional
- [ ] Search working
- [ ] Admin dashboard accessible

### Final Verification
- [ ] Smoke tests passed
- [ ] Error rates acceptable
- [ ] Performance metrics tracked
- [ ] User analytics configured
- [ ] Deployment documented

## Rollback Plan

If issues occur:
1. Check error logs
2. Verify environment variables
3. Test database connectivity
4. Review recent changes
5. Roll back if necessary
6. Document issue and resolution
