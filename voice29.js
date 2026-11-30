/* ================= CarReviews v29 – additions to voice.html =================
   loaded by voice.html AFTER voice28.js.
   Adds the new hotline sentences to the "הקלטות" page, so they can be recorded in Yiddish:
   - ivr v20, menu 4: tell us about a new company, or about a change in a company (9 sentences)
   - ivr v19: the "press pound to skip" hint (was missing from the list)
   Until a sentence is recorded, the phone says it in English.   */
if (typeof IVR_CLIPS !== 'undefined') {
  const NEW29 = [
    {"k": "skipHint", "g": "main", "en": "You do not have to answer everything. At every question, you can press pound to skip it.", "yi": "איר מוזט נישט ענטפערן אויף אלעס. ביי יעדע פראגע קענט איר דרוקן פאונד כדי זי איבערצוהיפן.", "note": "v19: נאכן אויסקלייבן א קורצע אדער לאנגע רעוויו"},
    {"k": "menu4", "g": "main", "en": "To tell us about a new company, or about a change in a company, press 4.", "yi": "צו מעלדן א נייע קאמפאני, אדער אן ענדערונג אין א קאמפאני, דרוקט 4.", "note": "v20: ווערט געשפילט גלייך נאכן הויפט-מעניו"},
    {"k": "rKind", "g": "main", "en": "To tell us about a new company, press 1. To tell us about a change in a company, for example a new phone number, or a company that closed, press 2.", "yi": "צו מעלדן א נייע קאמפאני, דרוקט 1. צו מעלדן אן ענדערונג אין א קאמפאני, למשל א נייער טעלעפאן נומער, אדער א קאמפאני וואס האט זיך פארמאכט, דרוקט 2.", "note": "v20: נאכן דרוקן 4"},
    {"k": "rPhone", "g": "main", "en": "Enter the ten digit phone number of the new company, then press pound.", "yi": "דרוקט אריין דעם טעלעפאן נומער פון דער נייער קאמפאני, צען ציפערן, און דערנאך דרוקט פאונד.", "note": "v20: נייע קאמפאני"},
    {"k": "rBadPhone", "g": "main", "en": "That is not a ten digit phone number. Please try again.", "yi": "דאס איז נישט קיין טעלעפאן נומער פון צען ציפערן. ביטע פרובירט נאכאמאל.", "note": "v20: ווען דער נומער האט נישט 10 ציפערן"},
    {"k": "rExists", "g": "main", "en": "This company is already on our list.", "yi": "די קאמפאני איז שוין אויף אונזער ליסטע.", "note": "v20: ווען דער נומער איז שוין פון א קאמפאני אויף דער ליסטע (דערנאך קומט דער נאמען פון דער קאמפאני)"},
    {"k": "rNoCode", "g": "main", "en": "If you do not know them, just press pound.", "yi": "אויב איר ווייסט זיי נישט, דרוקט נאר פאונד.", "note": "v20: ענדערונג, ווערט געשפילט נאך \"דרוקט אריין דעם קאד פון דער קאמפאני\""},
    {"k": "rSayNew", "g": "main", "en": "After the beep, say the name of the company, and press pound when you are done. If you do not know the name, just press pound. To go back, press star.", "yi": "נאכן ביפ, זאגט דעם נאמען פון דער קאמפאני, און דרוקט פאונד ווען איר זענט פארטיג. אויב איר ווייסט נישט דעם נאמען, דרוקט נאר פאונד. צוריקצוגיין, דרוקט שטערן.", "note": "v20: פארן אויפנעמען, נייע קאמפאני"},
    {"k": "rSayChange", "g": "main", "en": "After the beep, tell us what changed. Press pound when you are done. To go back, press star.", "yi": "נאכן ביפ, זאגט וואס האט זיך געטוישט. דרוקט פאונד ווען איר זענט פארטיג. צוריקצוגיין, דרוקט שטערן.", "note": "v20: פארן אויפנעמען, ענדערונג"},
    {"k": "rSent", "g": "main", "en": "Thank you. Your report was sent to the admin.", "yi": "א דאנק. אייער מעלדונג איז געשיקט געווארן צום אדמין.", "note": "v20: נאכן אויפנעמען"}
  ];
  // "skipHint" goes after the quick/detailed question, the rest after the admin-message sentences
  const after = (key) => { const i = IVR_CLIPS.findIndex(c => c.k === key); return i < 0 ? IVR_CLIPS.length : i + 1; };
  let at = after('adminNone');
  NEW29.forEach(c => {
    if (IVR_CLIPS.some(x => x.k === c.k)) return;
    if (c.k === 'skipHint') { IVR_CLIPS.splice(after('isLong'), 0, c); at = after('adminNone'); }
    else IVR_CLIPS.splice(at++, 0, c);
  });
}
