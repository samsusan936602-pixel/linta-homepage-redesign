set -euo pipefail
release=/var/www/anhzorvena.com/releases/20260921-2
[ -f /var/www/anhzorvena.com/build/.next/standalone/server.js ]
mkdir -p "$release"
cp -a /var/www/anhzorvena.com/build/.next/standalone/. "$release/"
cp -a /var/www/anhzorvena.com/build/.next/static "$release/.next/static"
cp -a /var/www/anhzorvena.com/build/public "$release/public"
mkdir -p "$release/.next/cache"
chown -R root:anhzorvena "$release"
chmod -R u=rwX,g=rX,o= "$release"
chown -R anhzorvena:anhzorvena "$release/.next/cache"
ln -sfn "$release" /var/www/anhzorvena.com/current
cat > /etc/systemd/system/anhzorvena.service <<'UNIT'
[Unit]
Description=ANH ZORVENA storefront
After=network.target
[Service]
Type=simple
User=anhzorvena
Group=anhzorvena
WorkingDirectory=/var/www/anhzorvena.com/current
Environment=NODE_ENV=production
Environment=HOSTNAME=127.0.0.1
Environment=PORT=3232
Environment=NODE_OPTIONS=--max-old-space-size=256
ExecStart=/opt/anhzorvena/node/bin/node server.js
Restart=on-failure
RestartSec=5
UMask=0027
NoNewPrivileges=true
PrivateTmp=true
ProtectHome=true
ProtectSystem=strict
ReadWritePaths=/var/www/anhzorvena.com/current/.next/cache
MemoryMax=512M
TasksMax=128
[Install]
WantedBy=multi-user.target
UNIT
cat > /etc/nginx/conf.d/anhzorvena.com.conf <<'NGINX'
server {
 listen 80;
 listen [::]:80;
 server_name anhzorvena.com www.anhzorvena.com;
 server_tokens off;
 location ^~ /.well-known/acme-challenge/ { root /var/www/anhzorvena.com/acme; try_files $uri =404; }
 location / { return 301 https://anhzorvena.com$request_uri; }
}
server {
 listen 443 ssl http2;
 listen [::]:443 ssl http2;
 server_name www.anhzorvena.com;
 ssl_certificate /etc/letsencrypt/live/anhzorvena.com/fullchain.pem;
 ssl_certificate_key /etc/letsencrypt/live/anhzorvena.com/privkey.pem;
 ssl_protocols TLSv1.2 TLSv1.3;
 return 301 https://anhzorvena.com$request_uri;
}
server {
 listen 443 ssl http2;
 listen [::]:443 ssl http2;
 server_name anhzorvena.com;
 server_tokens off;
 ssl_certificate /etc/letsencrypt/live/anhzorvena.com/fullchain.pem;
 ssl_certificate_key /etc/letsencrypt/live/anhzorvena.com/privkey.pem;
 ssl_protocols TLSv1.2 TLSv1.3;
 ssl_session_cache shared:AnhzorvenaTLS:5m;
 ssl_session_tickets off;
 access_log /var/log/nginx/anhzorvena.com.access.log;
 error_log /var/log/nginx/anhzorvena.com.error.log warn;
 client_max_body_size 16k;
 add_header X-Content-Type-Options nosniff always;
 add_header X-Frame-Options SAMEORIGIN always;
 add_header Referrer-Policy strict-origin-when-cross-origin always;
 add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
 add_header Strict-Transport-Security "max-age=31536000" always;
 gzip on;
 gzip_types text/css application/javascript application/json application/xml text/plain image/svg+xml;
 location ^~ /.well-known/acme-challenge/ { root /var/www/anhzorvena.com/acme; try_files $uri =404; }
 location ~ /\. { deny all; }
 location / {
  proxy_pass http://127.0.0.1:3232;
  proxy_http_version 1.1;
  proxy_set_header Host anhzorvena.com;
  proxy_set_header X-Real-IP $remote_addr;
  proxy_set_header X-Forwarded-For $remote_addr;
  proxy_set_header X-Forwarded-Proto https;
  proxy_set_header Connection "";
  proxy_read_timeout 60s;
 }
}
NGINX
cat > /etc/systemd/system/anhzorvena-cert-renew.service <<'UNIT'
[Unit]
Description=Renew ANH ZORVENA HTTPS certificate
[Service]
Type=oneshot
ExecStart=/opt/certbot/bin/certbot renew --cert-name anhzorvena.com --quiet --deploy-hook "/usr/sbin/nginx -t && /usr/bin/systemctl reload nginx"
UNIT
cat > /etc/systemd/system/anhzorvena-cert-renew.timer <<'UNIT'
[Unit]
Description=Check ANH ZORVENA HTTPS renewal twice daily
[Timer]
OnCalendar=*-*-* 03,15:25:00
RandomizedDelaySec=3600
Persistent=true
[Install]
WantedBy=timers.target
UNIT
nginx -t
systemctl daemon-reload
systemctl enable --now anhzorvena.service anhzorvena-cert-renew.timer
systemctl restart anhzorvena.service
for n in $(seq 1 15); do if curl -fsS http://127.0.0.1:3232/ -o /dev/null; then break; fi; sleep 1; done
curl -fsS http://127.0.0.1:3232/ -o /dev/null
systemctl reload nginx
sha256sum -c /root/anhzorvena-backups/existing-configs.sha256
systemctl is-active anhzorvena.service johnvarelix.service nginx
curl -fsSI --resolve anhzorvena.com:443:127.0.0.1 https://anhzorvena.com/