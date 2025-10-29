#!/bin/bash

# Test script per verificare il funzionamento del sistema Amazon-Style di ArtistHub
# Autorun: chmod +x test-amazon-features.sh && ./test-amazon-features.sh

BASE_URL="${BASE_URL:-http://localhost:3003}"
AUTH_TOKEN="${AUTH_TOKEN:-mock-token}"

echo "🧪 Testing ArtistHub Amazon-Style Features"
echo "==========================================="
echo "Base URL: $BASE_URL"
echo ""

# Colori per output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Funzione per test API
test_api() {
    local method=$1
    local endpoint=$2
    local data=$3
    local description=$4
    
    echo -e "${YELLOW}Testing: ${NC}$description"
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\n%{http_code}" "$BASE_URL$endpoint")
    else
        response=$(curl -s -w "\n%{http_code}" -X "$method" \
            -H "Content-Type: application/json" \
            -H "Authorization: Bearer $AUTH_TOKEN" \
            -d "$data" \
            "$BASE_URL$endpoint")
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" -eq 200 ] || [ "$http_code" -eq 201 ]; then
        echo -e "${GREEN}✅ Success (HTTP $http_code)${NC}"
        echo "$body" | jq '.' 2>/dev/null || echo "$body"
    else
        echo -e "${RED}❌ Failed (HTTP $http_code)${NC}"
        echo "$body"
    fi
    echo ""
}

# ==========================================
# TESTS COMMISSIONI
# ==========================================

echo "📊 Testing Commission System"
echo "---------------------------"

# Test 1: Get available tiers
test_api "GET" "/api/commissions/tiers" "" "Get available commission tiers"

# Test 2: Calculate commission
test_api "POST" "/api/commissions/calculate" '{
    "tierId": "certified_artisan",
    "categoryId": "bijoux",
    "productPrice": 100.00
}' "Calculate commission for a product"

# Test 3: Create commission (mock - richiede auth reale)
# test_api "POST" "/api/commissions/create" '{
#     "orderId": "order_123",
#     "sellerId": "seller_456",
#     "sellerType": "casual_seller",
#     "productId": "prod_789",
#     "categoryId": "ceramica",
#     "productPrice": 45.00,
#     "quantity": 2,
#     "tierId": "casual_seller"
# }' "Create order commission"

# Test 4: Get seller earnings (mock)
# test_api "GET" "/api/commissions/earnings/seller_123?period=monthly" "" "Get seller earnings"

echo ""

# ==========================================
# TESTS RESI
# ==========================================

echo "🔄 Testing Returns System"
echo "--------------------------"

# Test 5: Create return request (mock - richiede auth reale)
# test_api "POST" "/api/returns" '{
#     "orderId": "order_123",
#     "orderItemId": "item_456",
#     "sellerId": "seller_789",
#     "productId": "prod_abc",
#     "reason": "changed_mind",
#     "quantity": 1,
#     "originalPrice": 45.00,
#     "reasonDetails": "Non mi piace il colore"
# }' "Create return request"

# Test 6: Get user returns (mock - richiede auth reale)
# test_api "GET" "/api/returns/user" "" "Get user returns"

# Test 7: Get seller returns (mock - richiede auth reale)
# test_api "GET" "/api/returns/seller" "" "Get seller returns"

echo ""

# ==========================================
# TESTS STRIPE CONNECT
# ==========================================

echo "💳 Testing Stripe Connect"
echo "--------------------------"

# Test 8: Create Connect account (mock - richiede Stripe configurato)
# test_api "POST" "/api/stripe-connect/create-account" '{
#     "email": "seller@example.com",
#     "country": "IT"
# }' "Create Stripe Connect account"

# Test 9: Get Connect account (mock)
# test_api "GET" "/api/stripe-connect/account/acc_123" "" "Get Connect account details"

echo ""

# ==========================================
# SUMMARY
# ==========================================

echo "=========================================="
echo "✅ Test completed!"
echo ""
echo "📝 Note:"
echo "- Tests marked with (mock) require authentication and actual database"
echo "- Configure AUTH_TOKEN environment variable for full testing"
echo "- Ensure server is running on $BASE_URL"
echo ""
echo "📚 Next steps:"
echo "1. Configure Stripe keys in server/.env"
echo "2. Run database migrations"
echo "3. Start server: npm run dev"
echo "4. Run this script again"

