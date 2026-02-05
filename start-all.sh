# 酒店管理系统 - 快速启动脚本
# 运行前请确保已安装: Docker, Maven, Node.js

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  酒店管理系统 - 快速启动脚本${NC}"
echo -e "${GREEN}========================================${NC}"

# 检查命令是否存在
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# 步骤1: 启动基础设施
echo -e "\n${YELLOW}步骤1: 启动基础设施 (Nacos, MySQL, Redis)...${NC}"
cd docker || exit

# 检查docker-compose是否存在
if command_exists docker-compose; then
    docker-compose up -d nacos mysql redis
elif command_exists docker; then
    docker compose up -d nacos mysql redis
else
    echo -e "${RED}错误: Docker 未安装${NC}"
    exit 1
fi

# 等待Nacos启动
echo -e "${YELLOW}等待Nacos启动 (约30秒)...${NC}"
sleep 30

# 检查Nacos是否健康
echo -e "${YELLOW}检查Nacos状态...${NC}"
curl -s http://localhost:8848/nacos/v1/ns/operator/metrics | grep -q "status" && echo -e "${GREEN}Nacos运行正常${NC}" || echo -e "${RED}Nacos可能未启动，请检查${NC}"

cd ..

# 步骤2: 编译后端项目
echo -e "\n${YELLOW}步骤2: 编译后端项目...${NC}"
cd backend || exit

if command_exists mvn; then
    mvn clean install -DskipTests
    if [ $? -ne 0 ]; then
        echo -e "${RED}编译失败，请检查错误信息${NC}"
        exit 1
    fi
else
    echo -e "${RED}错误: Maven 未安装${NC}"
    exit 1
fi

echo -e "${GREEN}编译成功!${NC}"

# 步骤3: 启动服务函数
start_service() {
    local service_name=$1
    local service_port=$2
    
    echo -e "\n${YELLOW}启动 $service_name (端口: $service_port)...${NC}"
    
    # 在后台启动服务
    mvn spring-boot:run -pl $service_name > logs/$service_name.log 2>&1 &
    
    # 等待服务启动
    sleep 15
    
    # 检查服务是否启动
    if lsof -i:$service_port > /dev/null 2>&1; then
        echo -e "${GREEN}$service_name 启动成功${NC}"
        return 0
    else
        echo -e "${RED}$service_name 启动失败，请查看 logs/$service_name.log${NC}"
        return 1
    fi
}

# 创建日志目录
mkdir -p logs

# 启动网关
echo -e "\n${YELLOW}========== 启动核心服务 ==========${NC}"
start_service "gateway-service" 8080

# 启动认证服务
start_service "auth-service" 8081

# 启动房间服务
start_service "room-service" 8082

echo -e "\n${YELLOW}========== 其他服务（可选） ==========${NC}"
echo -e "${YELLOW}继续启动其他服务? (y/n)${NC}"
read -r continue_start

if [ "$continue_start" = "y" ]; then
    start_service "order-service" 8083
    start_service "customer-service" 8084
    start_service "employee-service" 8085
    start_service "finance-service" 8086
fi

# 步骤4: 启动前端
echo -e "\n${YELLOW}步骤4: 启动前端应用...${NC}"
cd ../frontend || exit

if command_exists npm; then
    echo -e "${YELLOW}安装前端依赖...${NC}"
    npm install
    
    echo -e "${YELLOW}启动前端开发服务器...${NC}"
    echo -e "${GREEN}前端应用将在 http://localhost:5173 启动${NC}"
    npm run dev
else
    echo -e "${RED}错误: Node.js 未安装${NC}"
    exit 1
fi

echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}启动完成!${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "前端地址: http://localhost:5173"
echo -e "网关地址: http://localhost:8080"
echo -e "Nacos地址: http://localhost:8848/nacos"
echo -e "默认账号: admin / admin"
