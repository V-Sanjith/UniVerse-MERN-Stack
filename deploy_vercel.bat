@echo off
title UniVerse Vercel Deployment
echo ===================================================
echo   UniVerse MERN App - One-Click Vercel Deployment
echo ===================================================
echo.
cd /d "d:\MERN"
set PATH=%PATH%;C:\Program Files\nodejs
call npx vercel
pause
