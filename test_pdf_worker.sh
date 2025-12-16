#!/bin/bash
# Test PDF worker accessibility

echo "=== Testing PDF Worker File ==="
echo ""

# Check if file exists
if [ -f /var/www/Interview_chat/frontend/dist/pdf.worker.min.mjs ]; then
    echo "✓ PDF worker file exists"
    ls -lh /var/www/Interview_chat/frontend/dist/pdf.worker.min.mjs
else
    echo "✗ PDF worker file NOT found"
    exit 1
fi

echo ""
echo "=== Testing via HTTP ==="
echo ""

# Test if nginx serves it
echo "Testing: curl -I http://localhost/pdf.worker.min.mjs"
curl -I http://localhost/pdf.worker.min.mjs 2>&1 | head -15

echo ""
echo "=== Checking Nginx Config ==="
echo ""

# Check if .mjs location block exists
if grep -q "\.mjs" /etc/nginx/sites-available/interview-frontend; then
    echo "✓ Nginx config has .mjs handling"
    grep -A 5 "\.mjs" /etc/nginx/sites-available/interview-frontend
else
    echo "✗ Nginx config missing .mjs handling"
    echo ""
    echo "Add this to your nginx config BEFORE the /api location block:"
    echo ""
    echo "    location ~ \.mjs$ {"
    echo "        add_header Content-Type application/javascript;"
    echo "        expires 1y;"
    echo "        add_header Cache-Control \"public, immutable\";"
    echo "    }"
fi

