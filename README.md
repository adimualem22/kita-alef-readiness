# הדרך לכיתה א' – מוכנות ובשלות (PWA)

Static React + Vite + Tailwind PWA for assessing, tracking and practicing first-grade readiness (Israeli MoE end-of-Gan-Hova, ages 5–6). All user-facing text is Hebrew (RTL).

- `npm install && npm run dev` – local development
- `npm run build` – production build into `dist/` (`base: './'`, so it works on GitHub Pages sub-paths and Netlify)
- Data: IndexedDB (profile, assessment runs, plan, practice logs); preferences in localStorage; full JSON backup/restore in Parent Area → Settings (the Gemini key is never exported)
- Icons: `node scripts/make-icons.mjs` regenerates `public/icons/*`


## מסע הדינוזאור (Dinosaur Journey)

- **בחירת חבר למסע**: 7 דינוזאורים (טי־רקס, טריצרטופס, ברכיוזאור ועוד), נשמרת בפרופיל (`profile.character`). אפשר להחליף באוסף שלי.
- **קודם אותיות**: המסע נפתח בזוגות של תחנות לכל קבוצת אותיות: *מכירים* (שומעים, אומרים בקול ומחפשים) ו*כותבים*. רק אחרי כל 22 האותיות מגיעים הברות, חרוזים וצלילים. התחנות אינן מדורגות.
- **משחק לבד**: האפליקציה מקשיבה מעצמה (זיהוי הדיבור של הדפדפן, he-IL) וממשיכה כששמעה את שם האות. אחרי 4 ניסיונות ממשיכים והאות מסומנת להורה לתרגול. בכרום הקול נשלח לשירות הזיהוי של Google, ולכן נדרשים אינטרנט ואישור מיקרופון. גם לוח האותיות ואמירת האלף־בית ברצף פועלים כך, וההורה יכול לתקן את הסימון. *הוראות בחדר* הוא משחק במערה של הדינוזאור: הילד שומע הוראה של 2–3 שלבים ומבצע אותה בהקשות לפי הסדר (`roomRounds.js`); אפשר גם לבצע בחדר אמיתי עם הורה.
- **ביצי הדינוזאורים** (`EggNest.jsx`, `Valley.jsx`): תחנות *מכירים* הן עמק מצויר על מסך מלא. ביצה עם אות עולה מהקן, הילד אומר את האות, והביצה נסדקת ובוקע ממנה תינוק דינוזאור. עם כל תינוק חוזרים הצבעים לעמק. אחר כך מחפשים כל אות בין ארבע ביצים. הציורים (`src/assets/dino`) נוצרו ב-Gemini; לפני שימוש מסחרי יש לבדוק את תנאי הרישיון.
- **מפת המסע** (`JourneyMap.jsx`): שביל אבנים אחד עובר בחמש ארצות באחו מצויר. שער עם שלט פותח כל ארץ, התחנה הבאה זוהרת בזהב, ותחנה שהושלמה מתכסה בצמחים ובכוכב. נגיעה בתינוק דינוזאור מקפיצה אותו.
- **כתיבת אותיות**: הילד מצייר את האות באצבע והקו הופך לאבנים בנהר, והדמות קופצת עליהן אל תינוק דינוזאור שמחכה בצד השני. שלושה שלבים לכל אות: קו ברור עם נקודה מובילה, נקודות חלשות, וכתיבה לבד. הבדיקה נעשית במכשיר (`traceMatch.js`).
- **מפת עולמות**: כל תחום הוא ארץ (יער האותיות, הר המספרים, נחל היצירה, גן הלבבות, כפר החברים). מפה מפותלת אחת: הדמות הולכת מתחנה לתחנה, ואחרי כל משימה חוזרים למפה והיא הולכת הלאה. בתוך משימה היא מתקדמת אבן אחרי אבן. בכניסה לארץ חדשה מופיע כרטיס הגעה מוקרא.
- **פרסים ואוסף**: כל כוכב מקדם פתיחה של אביזרים (כובעים, כתר…) וקישוטי בית. החגיגה מוצגת רק במסכים רגועים, לעולם לא באמצע משימה.
- **חבר שעוזר**: אחרי ניסיון לא מוצלח הדינוזאור מעודד ("כמעט! ננסה עוד פעם"), ובתרגול גם מקריא ונותן רמז מנצנץ. אין X אדום, ציונים או צליל שגיאה.
- **הקלטת קול**: בפריטי חריזה אחרי תשובה נכונה: "עכשיו תגידו בקול". הקלטה עד 5 שניות עם השמעה חזרה, נשמרת ב-IndexedDB (`voiceClips`) במכשיר בלבד, ללא הערכה אוטומטית. אזור ההורים מאפשר האזנה ומחיקה. ההקלטות אינן נכללות בגיבוי. אם אין מיקרופון או הרשאה, המשחק ממשיך כרגיל.
- **סיפור יומי**: פרק חדש בכל יום תרגול (10 פרקים במחזור), מוקרא בניקוד ומוצג באיות מלא.
- "מדברים בקול" (המשימות שלי → top card): the child says their name, counts 1–10, and names a number and a color. Uses the browser's Hebrew speech recognition (`he-IL`, Chrome on Android, needs internet and microphone permission); lenient matching lives in `src/utils/speechMatch.js`. A wrong answer gets a gentle, specific hint and another try; a parent can confirm by ear, and without recognition the stage runs in parent-listens mode.
