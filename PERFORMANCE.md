# تقرير اختبار الأداء

اتعمل الاختبار على Chromium (headless، رسم بالـ CPU من غير كارت شاشة) بشاشة تابلت 1280×800، مع **تبطيء المعالج** بـ CDP (`Emulation.setCPUThrottlingRate`).

المعالج اللي اتعمل عليه الاختبار Intel Xeon 8370C، وهو تقريبًا أسرع بـ ٣٫٧ مرة من Snapdragon 662 اللي في Tab A7 (تقدير مبني على أرقام Geekbench المنشورة، مش قياس على الجهاز نفسه). عشان كده:
- تبطيء ×4 ≈ أداء Tab A7 تقريبًا
- تبطيء ×37 ≈ جهاز أضعف من Tab A7 بحوالي ١٠ مرات
- تبطيء ×74 ≈ جهاز أضعف من Tab A7 بحوالي ٢٠ مرة

> الأرقام دي للـ main thread (الـ rAF). على الجهاز الحقيقي فيه GPU، فالحركة (اللي معمولة بـ transform) غالبًا هتبقى أنعم من القياس ده. **الاختبار ماتعملش على Tab A7 حقيقي.**

## ×4 (≈ Tab A7) – المؤثرات كاملة
```
== CPU throttle x4 | lite=False | ready by 1826ms (DOMContentLoaded 1238ms)
  open lesson (push anim)    fps= 41.9 median= 16.7ms p95=  50.0ms max= 133.3ms frames>50ms=3/65 longtasks=6 maxLT=108ms
  scroll lesson content      fps= 43.0 median= 16.7ms p95=  50.1ms max=  83.3ms frames>50ms=9/114 longtasks=5 maxLT=72ms
  back (pop anim)            fps= 41.4 median= 16.7ms p95=  66.7ms max=  83.3ms frames>50ms=5/58 longtasks=4 maxLT=81ms
  switch tab -> quiz         fps= 48.4 median= 16.7ms p95=  50.0ms max=  66.6ms frames>50ms=2/46 longtasks=2 maxLT=87ms
  open quiz setup            fps= 45.2 median= 16.7ms p95=  50.0ms max=  66.7ms frames>50ms=3/64 longtasks=1 maxLT=66ms
  start quiz                 fps= 48.0 median= 16.7ms p95=  50.0ms max=  66.8ms frames>50ms=3/72 longtasks=5 maxLT=62ms
  answer question            fps= 51.0 median= 16.7ms p95=  33.4ms max=  66.7ms frames>50ms=2/51 longtasks=0 maxLT=0ms
  next question              fps= 55.0 median= 16.7ms p95=  33.3ms max=  33.4ms frames>50ms=0/55 longtasks=0 maxLT=0ms
  tap->feedback painted      ≈ 58ms
  switch tab -> summaries    fps= 40.4 median= 16.7ms p95=  50.1ms max= 100.1ms frames>50ms=3/37 longtasks=2 maxLT=92ms
  search typing              fps= 42.1 median= 16.7ms p95=  66.6ms max= 183.3ms frames>50ms=5/80 longtasks=2 maxLT=79ms
  [visual] push lesson         painted frames=9 over 610ms, biggest gap=109ms
  [visual] pop lesson          painted frames=9 over 530ms, biggest gap=99ms
  errors: []
```
## ×37 (≈ أضعف ١٠ مرات) – وضع توفير الأداء
```
== CPU throttle x37 | lite=True | ready by 13409ms (DOMContentLoaded 10358ms)
  open lesson (push anim)    fps=  1.0 median=958.3ms p95= 133.3ms max=1783.3ms frames>50ms=2/2 longtasks=4 maxLT=1511ms
  scroll lesson content      fps= 13.6 median= 50.0ms p95= 200.0ms max= 650.0ms frames>50ms=26/62 longtasks=28 maxLT=644ms
  back (pop anim)            fps= 10.5 median= 33.3ms p95= 316.6ms max= 550.0ms frames>50ms=6/17 longtasks=6 maxLT=327ms
switch tab -> quiz no frames
  open quiz setup            fps=  3.1 median=216.6ms p95= 383.3ms max= 750.0ms frames>50ms=5/5 longtasks=7 maxLT=400ms
  start quiz                 fps=  2.3 median=350.0ms p95= 383.3ms max=1016.6ms frames>50ms=3/4 longtasks=6 maxLT=747ms
  answer question            fps=  3.7 median=175.0ms p95= 250.0ms max= 633.3ms frames>50ms=4/4 longtasks=4 maxLT=503ms
  next question              fps= 15.7 median= 33.4ms p95=  83.4ms max= 416.7ms frames>50ms=7/17 longtasks=6 maxLT=311ms
  tap->feedback painted      ≈ 667ms
  switch tab -> summaries    fps=  1.7 median=600.0ms p95=  83.4ms max=1116.7ms frames>50ms=2/2 longtasks=2 maxLT=868ms
  search typing              fps=  2.6 median=200.0ms p95= 716.6ms max=1183.3ms frames>50ms=10/10 longtasks=11 maxLT=774ms
  [visual] push lesson frames=1
  [visual] pop lesson          painted frames=12 over 880ms, biggest gap=376ms
  errors: []
```
## ×74 (≈ أضعف ٢٠ مرة) – وضع توفير الأداء
```
== CPU throttle x74 | lite=True | ready by 22678ms (DOMContentLoaded 17852ms)
  open lesson (push anim)    fps=  0.8 median=466.6ms p95= 466.6ms max=3149.8ms frames>50ms=3/3 longtasks=3 maxLT=2617ms
  scroll lesson content      fps= 10.5 median= 83.2ms p95= 233.2ms max= 983.3ms frames>50ms=42/72 longtasks=31 maxLT=999ms
  back (pop anim)            fps=  1.9 median=383.4ms p95= 383.4ms max= 966.6ms frames>50ms=3/3 longtasks=6 maxLT=620ms
  switch tab -> quiz         fps=  5.5 median=183.4ms p95= 183.4ms max= 183.4ms frames>50ms=1/1 longtasks=3 maxLT=2108ms
  open quiz setup            fps=  1.1 median=666.7ms p95= 666.7ms max=1816.5ms frames>50ms=3/3 longtasks=5 maxLT=1123ms
  start quiz                 fps=  1.4 median=708.3ms p95= 100.0ms max=1316.7ms frames>50ms=2/2 longtasks=3 maxLT=1093ms
  answer question            fps=  1.3 median=799.9ms p95= 400.0ms max=1199.9ms frames>50ms=2/2 longtasks=3 maxLT=904ms
  next question              fps=  4.0 median=149.9ms p95= 266.7ms max= 900.0ms frames>50ms=7/7 longtasks=7 maxLT=608ms
  tap->feedback painted      ≈ 750ms
  switch tab -> summaries    fps= 10.0 median=100.1ms p95= 100.1ms max= 100.1ms frames>50ms=1/1 longtasks=3 maxLT=2260ms
  search typing              fps=  1.0 median=400.0ms p95=2150.0ms max=4116.5ms frames>50ms=13/13 longtasks=14 maxLT=2188ms
  [visual] push lesson frames=1
  [visual] pop lesson frames=0
  errors: []
```
