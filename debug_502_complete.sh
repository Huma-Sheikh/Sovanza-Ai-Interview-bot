#!/bin/bash
echo "=== 1. Test backend directly ==="
echo "Testing /health endpoint:"
curl -v https://interviewrep-backend-64tjy.ondigitalocean.app/health
echo ""
echo "Testing /api/health endpoint:"
curl -v https://interviewrep-backend-64tjy.ondigitalocean.app/api/health
echo ""
echo ""

echo "=== 2. Check nginx error logs ==="
sudo tail -30 /var/log/nginx/error.log
echo ""

echo "=== 3. View current nginx config ==="
cat /etc/nginx/sites-available/interview-frontend
echo ""

echo "=== 4. Test backend root ==="
curl https://interviewrep-backend-64tjy.ondigitalocean.app/

