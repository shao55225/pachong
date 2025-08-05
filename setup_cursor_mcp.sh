#!/bin/bash

echo "=== Cursor MCP 服務安裝和配置 ==="

# 顏色定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 檢查Node.js和npm
echo -e "${BLUE}1. 檢查Node.js環境${NC}"
if command -v node &> /dev/null; then
    echo -e "${GREEN}✓ Node.js已安裝${NC}"
    node --version
else
    echo -e "${RED}✗ Node.js未安裝${NC}"
    exit 1
fi

if command -v npm &> /dev/null; then
    echo -e "${GREEN}✓ npm已安裝${NC}"
    npm --version
else
    echo -e "${RED}✗ npm未安裝${NC}"
    exit 1
fi

# 檢查Python和pip
echo -e "\n${BLUE}2. 檢查Python環境${NC}"
if command -v python3 &> /dev/null; then
    echo -e "${GREEN}✓ Python已安裝${NC}"
    python3 --version
else
    echo -e "${RED}✗ Python未安裝${NC}"
    exit 1
fi

if command -v pip3 &> /dev/null; then
    echo -e "${GREEN}✓ pip已安裝${NC}"
    pip3 --version
else
    echo -e "${RED}✗ pip未安裝${NC}"
    exit 1
fi

# 安裝Playwright和MCP
echo -e "\n${BLUE}3. 安裝Playwright和MCP服務${NC}"
echo "安裝Python包..."
pip3 install playwright pytest-playwright python-mcp --user

echo "安裝Playwright瀏覽器驅動..."
playwright install

# 安裝Node.js MCP服務
echo -e "\n${BLUE}4. 安裝Node.js MCP服務${NC}"
echo "安裝Playwright MCP服務..."
npm install -g @executeautomation/playwright-mcp-server

echo "安裝Context7 MCP服務..."
npm install -g @upstash/context7-mcp@latest

# 創建Cursor配置目錄
echo -e "\n${BLUE}5. 配置Cursor MCP服務${NC}"
CURSOR_CONFIG_DIR="$HOME/Library/Application Support/Cursor/User"
mkdir -p "$CURSOR_CONFIG_DIR"

# 檢查是否已有settings.json
if [ -f "$CURSOR_CONFIG_DIR/settings.json" ]; then
    echo "發現現有的settings.json，將備份並更新..."
    cp "$CURSOR_CONFIG_DIR/settings.json" "$CURSOR_CONFIG_DIR/settings.json.backup"
    
    # 讀取現有配置並添加MCP服務
    python3 -c "
import json
import os

config_file = '$CURSOR_CONFIG_DIR/settings.json'
backup_file = '$CURSOR_CONFIG_DIR/settings.json.backup'

# 讀取現有配置
with open(backup_file, 'r') as f:
    config = json.load(f)

# 添加MCP服務配置
mcp_config = {
    'playwright': {
        'command': 'npx',
        'args': ['-y', '@executeautomation/playwright-mcp-server']
    },
    'context7': {
        'command': 'npx',
        'args': ['-y', '@upstash/context7-mcp@latest']
    }
}

# 如果沒有mcpServers，創建它
if 'mcpServers' not in config:
    config['mcpServers'] = {}

# 更新MCP服務配置
config['mcpServers'].update(mcp_config)

# 寫入新配置
with open(config_file, 'w') as f:
    json.dump(config, f, indent=2)

print('✓ Cursor MCP配置已更新')
"
else
    echo "創建新的settings.json..."
    cat > "$CURSOR_CONFIG_DIR/settings.json" << 'EOF'
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["-y", "@executeautomation/playwright-mcp-server"]
    },
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp@latest"]
    }
  }
}
EOF
    echo "✓ 新的settings.json已創建"
fi

# 測試安裝
echo -e "\n${BLUE}6. 測試安裝${NC}"
echo "測試Playwright..."
python3 -c "from playwright.sync_api import sync_playwright; print('✓ Playwright安裝成功')" 2>/dev/null && echo -e "${GREEN}✓ Playwright工作正常${NC}" || echo -e "${RED}✗ Playwright有問題${NC}"

echo "測試MCP..."
python3 -c "import mcp; print('✓ MCP安裝成功')" 2>/dev/null && echo -e "${GREEN}✓ MCP工作正常${NC}" || echo -e "${RED}✗ MCP有問題${NC}"

# 顯示配置信息
echo -e "\n${GREEN}=== 安裝完成 ===${NC}"
echo -e "${YELLOW}Cursor配置文件位置：${NC}"
echo "  $CURSOR_CONFIG_DIR/settings.json"
echo -e "\n${YELLOW}已安裝的MCP服務：${NC}"
echo "  • Playwright MCP Server"
echo "  • Context7 MCP Server"
echo -e "\n${BLUE}使用說明：${NC}"
echo "1. 重啟Cursor以加載新的MCP配置"
echo "2. 在Cursor中使用以下命令測試："
echo "   - /playwright 打開瀏覽器"
echo "   - /context7 使用上下文服務"
echo "3. 查看Cursor的MCP日誌以確認服務正常運行" 