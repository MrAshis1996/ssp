@echo off
setlocal
set "SRC=C:\Users\hp\.gemini\antigravity\brain\918425fd-0553-4e5e-ae8d-cae8648db0a1"
set "DST=%~dp0public\images"

echo Creating public\images folder...
if not exist "%DST%" mkdir "%DST%"

echo Copying SSP HOTEL photos into public\images...
copy /Y "%SRC%\hero_hotel_1798442071238.jpg" "%DST%\hero-hotel.jpg" >nul
copy /Y "%SRC%\hero_dish_1798442074837.jpg" "%DST%\hero-dish.jpg" >nul
copy /Y "%SRC%\gallery_interior_1798442066789.jpg" "%DST%\gallery-interior.jpg" >nul
copy /Y "%SRC%\gallery_suite_1798442075253.jpg" "%DST%\gallery-suite.jpg" >nul
copy /Y "%SRC%\gallery_restaurant_1798442070519.jpg" "%DST%\gallery-restaurant.jpg" >nul
copy /Y "%SRC%\gallery_family_1798442068602.jpg" "%DST%\gallery-family.jpg" >nul
copy /Y "%SRC%\luxury_banquet_hall_wedding_1798442189691.jpg" "%DST%\gallery-events.jpg" >nul
copy /Y "%SRC%\masala_dosa_editorial_1798442189549.jpg" "%DST%\food-breakfast.jpg" >nul
copy /Y "%SRC%\michelin_tandoori_platter_1798442199785.jpg" "%DST%\food-starters.jpg" >nul
copy /Y "%SRC%\butter_chicken_dal_makhani_editorial_1798442193086.jpg" "%DST%\food-main-course.jpg" >nul
copy /Y "%SRC%\schezwan_noodles_honey_chilli_paneer_1798442191713.jpg" "%DST%\food-chinese.jpg" >nul
copy /Y "%SRC%\luxury_bar_cocktails_editorial_1798442193876.jpg" "%DST%\food-beverage.jpg" >nul
copy /Y "%SRC%\gulab_jamun_cheesecake_kulfi_1798442199450.jpg" "%DST%\food-dessert.jpg" >nul

echo.
echo Done! Files inside public\images:
dir /B "%DST%"
echo.
echo Now commit and push public\images to your server / Vercel:
echo   git add public/images
echo   git commit -m "Add SSP Hotel images"
echo   git push
pause
