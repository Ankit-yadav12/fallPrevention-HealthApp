#!/bin/bash
# =============================================================================
# Script to Deploy SafeGuard to Production
# Usage: bash deploy.sh
# =============================================================================

echo "╔═══════════════════════════════════════════════════════════╗"
echo "║   SafeGuard Deployment Helper                             ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Step 1: Check for API URLs that need updating${NC}"
echo ""

# Find all localhost references in frontend files
echo "Files with localhost references:"
echo ""

echo -e "${YELLOW}Frontend (frontend/script.js):${NC}"
grep -n "localhost:5000" frontend/script.js || echo "  ✓ No localhost references found"

echo ""
echo -e "${YELLOW}Dashboard (dashboard/dashboard.js):${NC}"
grep -n "localhost:5000" dashboard/dashboard.js || echo "  ✓ No localhost references found"

echo ""
echo -e "${YELLOW}Step 2: Before deploying, enter your backend URL:${NC}"
echo ""
echo "Your backend URL will be shown when you deploy to Railway."
echo "Format: https://your-app-name.up.railway.app"
echo ""
read -p "Enter your backend URL (or press Enter to skip): " BACKEND_URL

if [ -z "$BACKEND_URL" ]; then
    echo -e "${YELLOW}Skipping URL replacement. Remember to update manually!${NC}"
else
    echo ""
    echo -e "${GREEN}Updating frontend API URLs to: $BACKEND_URL${NC}"

    # Backup files
    cp frontend/script.js frontend/script.js.backup
    cp dashboard/dashboard.js dashboard/dashboard.js.backup

    # Replace URLs (macOS compatible)
    sed -i '' "s|http://localhost:5000/api|$BACKEND_URL/api|g" frontend/script.js
    sed -i '' "s|http://localhost:5000|$BACKEND_URL|g" frontend/script.js
    sed -i '' "s|'http://localhost:5000/api'|'$BACKEND_URL/api'|g" dashboard/dashboard.js

    echo -e "${GREEN}✓ Updated frontend/script.js${NC}"
    echo -e "${GREEN}✓ Updated dashboard/dashboard.js${NC}"
    echo ""
    echo -e "${YELLOW}Backups created:${NC}"
    echo "  - frontend/script.js.backup"
    echo "  - dashboard/dashboard.js.backup"
fi

echo ""
echo -e "${YELLOW}Step 3: Deployment Checklist${NC}"
echo ""
echo "Before pushing to GitHub:"
echo "  [ ] Updated localhost URLs to production backend"
echo "  [ ] Created MongoDB Atlas cluster"
echo "  [ ] Prepared Railway environment variables"
echo "  [ ] CORS_ORIGIN includes your Vercel domain"
echo ""
echo -e "${GREEN}Next steps:${NC}"
echo "  1. git add ."
echo "  2. git commit -m 'Production deployment setup'"
echo "  3. git push"
echo "  4. Deploy to Railway: https://railway.app"
echo "  5. Deploy to Vercel: https://vercel.com"
echo ""
echo -e "${GREEN}Then test:${NC}"
echo "  • Open PWA in mobile browser"
echo "  • Test fall detection"
echo "  • Check dashboard for alerts"
echo ""
