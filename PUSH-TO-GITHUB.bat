@echo off
cd /d "%~dp0"

echo [1/4] Copying all 13 SSP HOTEL images into public\images...
node scripts\sync-images.mjs

echo [2/4] Staging all project files and images...
git add .

echo [3/4] Creating commit...
git commit -m "SSP Hotel website with images"

echo [4/4] Pushing to GitHub (origin main)...
git branch -M main
git push -u origin main

echo.
echo Finished! Check above output for confirmation.
pause
