@echo off
rem Abre o Portugal Royale numa janela propria (Edge). Se nao houver Edge, usa o browser normal.
start "" msedge --app="file:///%~dp0index.html" --start-maximized 2>nul || start "" "%~dp0index.html"
