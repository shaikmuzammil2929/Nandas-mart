#!/usr/bin/env bash
set -e

echo "=== Nandas Mart EC2 Ubuntu Setup ==="
sudo apt-get update -y
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs git nginx

sudo npm install -g pm2

if [ ! -d "Nandas-mart" ]; then
  git clone https://github.com/shaikmuzammil2929/Nandas-mart.git
fi

cd Nandas-mart
git pull origin main
npm install
npm run build

cd server
npm install

if [ ! -f ".env" ]; then
  cp .env.example .env
  echo ">>> IMPORTANT: Edit server/.env with your AWS S3 and Razorpay keys before restarting PM2!"
fi

pm2 delete nandas-mart-api 2>/dev/null || true
pm2 start index.js --name nandas-mart-api
pm2 save
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u $USER --hp $HOME || true

echo "=== Configuring Nginx Reverse Proxy (Port 80 -> 5000) ==="
sudo tee /etc/nginx/sites-available/nandasmart > /dev/null <<'EOF'
server {
    listen 80 default_server;
    server_name _;

    client_max_body_size 25M;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

sudo ln -sf /etc/nginx/sites-available/nandasmart /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx

echo "=== Deployment Complete! Backend & Frontend live on Port 80 & 5000 ==="
