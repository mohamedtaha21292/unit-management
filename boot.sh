#!/bin/sh
cd /tmp/ums
nohup python3 -m http.server 8123 --directory /tmp/ums >/tmp/srv.log 2>&1 &
nohup google-chrome --headless=new --remote-debugging-port=9333 --remote-allow-origins='*' --window-size=390,844 --no-sandbox --disable-gpu about:blank >/tmp/chrome.log 2>&1 &
sleep 5
