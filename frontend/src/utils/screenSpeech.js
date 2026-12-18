// Builds the sentence that the Voice button reads for the current screen.
export function buildScreenMessage({ screen, lang, todayList, stock, draft, loc }) {
  const pick = (en, hi, mr) => (lang === 'hi' ? hi : lang === 'mr' ? mr : en);

  switch (screen) {
    case 'today': {
      const due = todayList.find((m) => m.status === 'due');
      const missed = todayList.find((m) => m.status === 'missed');
      const dueLine = due
        ? pick(
            `Due now at ${due.time}: ${due.name}, ${due.dose}, ${due.food}.`,
            `अभी ${loc(due.timeLocal)}, ${loc(due.nameLocal)}, ${loc(due.doseLocal)}, ${loc(due.foodLocal)} लेनी है।`,
            `आत्ता ${loc(due.timeLocal)}, ${loc(due.nameLocal)}, ${loc(due.doseLocal)}, ${loc(due.foodLocal)} घ्यायचे आहे.`
          )
        : '';
      const missedLine = missed
        ? pick(
            `Missed earlier: ${missed.name} at ${missed.time}.`,
            `सुबह की ${loc(missed.nameLocal)} छूट गई है।`,
            `सकाळची ${loc(missed.nameLocal)} चुकली आहे.`
          )
        : '';
      return `${pick('Good morning, Dadaji.', 'सुप्रभात दादाजी।', 'सुप्रभात आजोबा.')} ${dueLine} ${missedLine}`;
    }
    case 'add':
      return pick(
        'Add Medicine. Choose Take a photo of prescription, Speak it, or Type it.',
        'नई दवाई जोड़ें। पर्चे की फोटो लें, बोलकर बताएं, या खुद लिखें।',
        'नवीन औषध जोडा. चिठ्ठीचा फोटो काढा, बोलून सांगा, किंवा स्वतः लिहा.'
      );
    case 'confirm':
      return pick(
        `Confirm details: ${draft.name}, ${draft.dose}, ${draft.food}. Please verify highlighted fields.`,
        `कृपया जांचें: ${draft.name}, ${draft.dose}।`,
        `कृपया तपासा: ${draft.name}, ${draft.dose}.`
      );
    case 'medicines':
      return pick(
        `My Medicines. You have ${stock.length} medicines. Metformin and Vitamin D3 are running low.`,
        `आपकी कुल ${stock.length} दवाइयां हैं। मेटफॉर्मिन और विटामिन डी3 कम हो रही हैं।`,
        `तुमची एकूण ${stock.length} औषधे आहेत. मेटफॉर्मिन आणि व्हिटॅमिन डी३ संपत आले आहेत.`
      );
    case 'history':
      return pick(
        'Weekly Report. 86 percent of medicines taken this week.',
        'साप्ताहिक रिपोर्ट। इस सप्ताह 86 प्रतिशत दवाइयां समय पर ली गई हैं।',
        'साप्ताहिक अहवाल. या आठवड्यात ८६ टक्के औषधे वेळेवर घेतली आहेत.'
      );
    case 'caregiver':
      return pick(
        'Caregiver Dashboard. Alert: Dadaji missed 8:00 AM Amlodipine. Metformin is running low.',
        'परिवार स्क्रीन। दादाजी की सुबह 8 बजे की बीपी की गोली छूट गई है।',
        'कुटुंब स्क्रीन. आजोबांची सकाळी ८ वाजताची बीपीची गोळी चुकली आहे.'
      );
    default:
      return pick(
        'Settings. Change text size, voice language, reminder sound, or caregiver link.',
        'सेटिंग्स। अक्षरों का आकार, अपनी भाषा और अलार्म की आवाज बदलें।',
        'सेटिंग्ज. अक्षरांचा आकार, तुमची भाषा आणि अलार्मचा आवाज बदला.'
      );
  }
}
