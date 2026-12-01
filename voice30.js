/* ================= CarReviews v30 – additions to voice.html =================
   loaded by voice.html AFTER voice29.js. Changes the list on the "הקלטות" page:
   - areas (ivr v22): 33 places became part of an area and are no longer said on the phone,
     so they are taken off the list (27 areas stay).
   - menu (ivr v21): the main menu is said in two halves, with "press 4" between them.
     The old one-piece "menu" sentence is taken off the list, so it cannot be recorded by mistake
     (a one-piece recording would put "press 4" back at the end).   */
if (typeof IVR_CLIPS !== 'undefined') {
  const GONE30 = ['place_kensington', 'place_midwood', 'place_spring_valley', 'place_kaser', 'place_wesley_hills', 'place_airmont', 'place_viola', 'place_chestnut_ridge', 'place_pomona', 'place_new_city', 'place_suffern', 'place_nanuet', 'place_nyack', 'place_monroe', 'place_highland_mills', 'place_woodbury', 'place_blooming_grove', 'place_chester', 'place_middletown', 'place_goshen', 'place_kiamesha_lake', 'place_rock_hill', 'place_south_fallsburg', 'place_woodridge', 'place_mountaindale', 'place_hurleyville', 'place_loch_sheldrake', 'place_swan_lake', 'place_parksville', 'place_napanoch', 'place_kerhonkson', 'place_spring_glen', 'place_far_rockaway'];
  for (let i = IVR_CLIPS.length - 1; i >= 0; i--) if (GONE30.includes(IVR_CLIPS[i].k)) IVR_CLIPS.splice(i, 1);
  const MENU30 = [
    {"k": "menuA", "g": "main", "en": "To listen to reviews, press 1. To leave a review, press 2. To find the best company, by rating or by price, press 3.", "yi": "צו הערן רעוויוס, דרוקט 1. צו לאזן א רעוויו, דרוקט 2. צו געפינען די בעסטע קאמפאני, לויט רעיטינג אדער לויט פרייז, דרוקט 3.", "note": "v21: ערשטע העלפט פון הויפט-מעניו (דערנאך קומט \"דרוקט 4\")"},
    {"k": "menuB", "g": "main", "en": "To hear our welcome message again, press 0. To leave a message for the admin, press 9. At any time, press star to go back.", "yi": "צו הערן נאכאמאל אונזער באגריסונג, דרוקט 0. צו לאזן א מעסעדזש פארן אדמין, דרוקט 9. אין יעדער צייט, דרוקט שטערן צוריקצוגיין.", "note": "v21: צווייטע העלפט פון הויפט-מעניו (נאך \"דרוקט 4\")"}
  ].filter(c => !IVR_CLIPS.some(x => x.k === c.k));
  const at30 = IVR_CLIPS.findIndex(c => c.k === 'menu');
  if (at30 >= 0) IVR_CLIPS.splice(at30, 1, ...MENU30); else IVR_CLIPS.push(...MENU30);
}
