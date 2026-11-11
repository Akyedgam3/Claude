#!/usr/bin/env bash
# FiveM Arabic vRP 2 - تجهيز وتشغيل بضغطة واحدة (Linux)
# يحتاج: curl, tar, xz, unzip, وخادم MariaDB/MySQL يعمل محلياً.
set -euo pipefail

cd "$(dirname "$0")"
ROOT="$PWD"
CACHE="$ROOT/.cache"
DB_NAME="vrp"
DB_PORT=3306
mkdir -p "$CACHE"

step() { printf '\n==> %s\n' "$1"; }
warn() { printf '[!] %s\n' "$1" >&2; }

# ---------------------------------------------------------------- FXServer
if [ ! -f server/run.sh ]; then
  step "تنزيل FXServer (النسخة الموصى بها)"
  info="$(curl -fsSL https://changelogs-live.fivem.net/api/changelog/versions/linux/server)"
  url="$(printf '%s' "$info" | grep -o '"recommended_download":"[^"]*"' | cut -d'"' -f4)"
  [ -n "$url" ] || url="$(printf '%s' "$info" | grep -o '"latest_download":"[^"]*"' | cut -d'"' -f4)"
  [ -n "$url" ] || { warn "تعذّر تحديد رابط تنزيل FXServer"; exit 1; }
  curl -fSL "$url" -o "$CACHE/fx.tar.xz"
  mkdir -p server
  tar -xJf "$CACHE/fx.tar.xz" -C server
fi

# ------------------------------------------------- الموارد الافتراضية
CFX_DIR="resources/[cfx-default]"
if [ ! -f "$CFX_DIR/[managers]/spawnmanager/fxmanifest.lua" ]; then
  step "تنزيل الموارد الافتراضية (mapmanager, spawnmanager, ...)"
  rm -rf "$CACHE/cfx-server-data"
  curl -fSL https://github.com/citizenfx/cfx-server-data/archive/refs/heads/master.zip -o "$CACHE/cfx-server-data.zip"
  unzip -q "$CACHE/cfx-server-data.zip" -d "$CACHE/cfx-server-data"
  src="$CACHE/cfx-server-data/cfx-server-data-master/resources"
  mkdir -p "$CFX_DIR/[system]"
  cp -r "$src/[managers]" "$src/[gamemodes]" "$CFX_DIR/"
  cp -r "$src/[system]/baseevents" "$CFX_DIR/[system]/"
fi

# ------------------------------------------------------------- oxmysql
OX_DIR="resources/[standalone]/oxmysql"
if [ ! -f "$OX_DIR/fxmanifest.lua" ]; then
  step "تنزيل oxmysql"
  curl -fSL https://github.com/CommunityOx/oxmysql/releases/latest/download/oxmysql.zip -o "$CACHE/oxmysql.zip"
  mkdir -p "resources/[standalone]"
  unzip -q -o "$CACHE/oxmysql.zip" -d "resources/[standalone]"
fi

# ------------------------------------------------------------ قاعدة البيانات
if ! (exec 3<>"/dev/tcp/127.0.0.1/$DB_PORT") 2>/dev/null; then
  warn "لا يوجد خادم MySQL/MariaDB على المنفذ $DB_PORT."
  warn "ثبّته وشغّله أولاً، مثال (Debian/Ubuntu): sudo apt install mariadb-server && sudo systemctl start mariadb"
  exit 1
fi

client="$(command -v mariadb || command -v mysql || true)"
if [ -n "$client" ]; then
  "$client" -uroot -h127.0.0.1 -P"$DB_PORT" \
    -e "CREATE DATABASE IF NOT EXISTS $DB_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci" \
    || warn "تعذّر إنشاء القاعدة '$DB_NAME' بمستخدم root بدون كلمة مرور؛ أنشئها يدوياً وعدّل mysql_connection_string في server.cfg."
else
  warn "لا يوجد عميل mysql؛ تأكد من وجود قاعدة باسم '$DB_NAME'."
fi

# ------------------------------------------------------------- الترخيص
if [ ! -f license.cfg ]; then
  step "تحتاج مفتاح ترخيص (مجاني): https://portal.cfx.re -> Server Keys -> Generate"
  read -r -p "الصق مفتاح الترخيص (cfxk_...): " key
  [ -n "$key" ] || { warn "لم يتم إدخال مفتاح"; exit 1; }
  printf 'sv_licenseKey "%s"\n' "$key" > license.cfg
fi

# --------------------------------------------------------------- التشغيل
step "تشغيل السيرفر - اتصل من FiveM عبر F8: connect localhost"
exec bash server/run.sh +set onesync on +exec server.cfg
