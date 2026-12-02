rumiyo-vrm.js manbasi. Qayta yig'ish:
  npm i three@0.170.0 @pixiv/three-vrm@3.4.0 @pixiv/three-vrm-animation@3.4.0 esbuild@0.24
  npx esbuild rumiyo-vrm.src.js --bundle --minify --format=iife --global-name=RumiyoVRM --outfile=../../vrm/rumiyo-vrm.js
Harakatlar (vrm/anim):
  idle.vrma, bow.vrma, greet.vrma (VRMA_02), pose.vrma (VRMA_06), vsign.vrma (VRMA_03): VRoid (pixiv) rasmiy VRMA harakatlari
  idle2.vrma: Desktop Homunculus (@hmcs/assets, CC-BY-4.0, muallif notelm)
  idle3, talk, cheer, victory, thanks, salute, hello2, lookaway, dismiss, crazy, handup, reach: claudes-body paketidan (Mixamo nomlari), siqilgan
  showoff, shoot, spin, squat: VRoid VRMA_01/04/05/07
  clap, think, shrug, yes, no, cheeks, facepalm, dance, wave1, point: kod ichida (SYN), fayl yo'q
Siqish: scratchpad/vrmatool/compact.py (keraksiz baytlarni olib, 24-30 kadr/s)
