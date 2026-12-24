# مصادر الأصول والتراخيص

كل الأصول المستخدمة في «حرب الأعداء» إما شغل أصلي داخل المشروع أو مكتبة مفتوحة الترخيص. مفيش أي أصل غير مرخّص.

## محرك ثلاثي الأبعاد
| الأصل | المصدر | الترخيص |
| --- | --- | --- |
| three.js r160 (`js/vendor/three.module.min.js`) | https://threejs.org — unpkg.com/three@0.160.0 | MIT (نص الترخيص محفوظ في رأس الملف) |

## مجسمات المعركة 3D (`js/battle3d.js`)
- الجنود (مشاة، رماحين، رماة، فرسان)، الحصان، الأسلحة، الدروع، الخيام، الأسوار، الأعلام، النخيل، الصخور، الأرضية والسماء: **مبنية بالكود بالكامل داخل المشروع** (Geometry + Materials من three.js). مفيش أي موديل خارجي مستورد.
- التوليد إجرائي (procedural): كل الأشكال من صناديق وكبسولات وأقماع ومجسمات عشرية الوجوه.

## رسومات المعركة 2D (`assets/units`, `assets/foes`, `assets/bases`, `assets/bg`)
- أُنشئت داخل المشروع بأداة توليد صور، وتم تنظيفها وقصها محليًا (`tools/art.py`). مش مستوردة من أي موقع.

## الخطوط
| الأصل | المصدر | الترخيص |
| --- | --- | --- |
| Cairo (`fonts/cairo-*.woff2`) | Google Fonts | SIL Open Font License 1.1 |

## الأيقونات
- أيقونات SVG داخل `js/*.js` مرسومة يدويًا في المشروع.

## موديلات 3D مجسّمة (هياكل عظمية وحركات) — `assets/models/`
كل الموديلات من **Ultimate Animated Character Pack** للمؤلف **Quaternius**، منشور على OpenGameArt برخصة **CC0 1.0 (Public Domain)**.

- المصدر: https://opengameart.org/content/animated-characters-pack
- الترخيص: CC0 — https://creativecommons.org/publicdomain/zero/1.0/
- الملفات المستخدمة (FBX، فيها الهيكل العظمي والحركات: Idle / Walk / Punch / Shoot_OneHanded / RecieveHit / Defeat / Victory):
  - `Knight_Male.fbx` — مشاة الحليف
  - `Soldier_Male.fbx` — رماحين الحليف
  - `Elf.fbx` — رماة الحليف + رماة العدو
  - `Pirate_Male.fbx` — غزاة العدو + فرسان العدو
  - `Viking_Male.fbx` — أشدّاء العدو + القائد
- ألوان الجيشين (رملّي/أخضر للحليف وأحمر غامق للعدو) مش جوه الموديل: بتتطبق بالكود في `js/battle3d.js` حسب اسم المادة (Skin / Armor / Clothes …) فالموديل الأصلي ما اتعدلش.
- الملفات محفوظة بصيغة FBX الأصلية (مش GLB) لأن الباكيدج مش بينشر GLB؛ بنحمّلها بـ FBXLoader بتاع three.js.

### مكتبات مساعدة
| الملف | المصدر | الترخيص |
| --- | --- | --- |
| `js/vendor/three/examples/jsm/loaders/FBXLoader.js` | three.js r160 examples | MIT |
| `js/vendor/three/examples/jsm/utils/SkeletonUtils.js` | three.js r160 examples | MIT |
| `js/vendor/three/examples/jsm/curves/NURBSCurve.js` + `NURBSUtils.js` | three.js r160 examples | MIT |
| `js/vendor/three/examples/jsm/libs/fflate.module.js` | fflate (MIT) عبر three.js | MIT |
