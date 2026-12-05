export type TarotArcana = 'major' | 'minor';
export type TarotSuit = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles';
export type TarotElement = 'Fire' | 'Water' | 'Air' | 'Earth' | 'Spirit';
export type TarotYesNo = 'Yes' | 'No' | 'Maybe';

export interface TarotCardSpec {
  id: string;
  number: number;
  name: string;
  nameHi: string;
  arcana: TarotArcana;
  suit: TarotSuit;
  element: TarotElement;
  astrology: string;
  rulingPlanetId?: string;
  yesNo: TarotYesNo;
  timing: string;
  keywords: string[];
  uprightEn: string;
  uprightHi: string;
  reversedEn: string;
  reversedHi: string;
  remedyEn: string;
  remedyHi: string;
}

export const MAJOR_ARCANA_CARDS: ReadonlyArray<TarotCardSpec> = [
  {
    id: 'major-0-fool', number: 0, name: 'The Fool', nameHi: 'मूर्ख / नव-आरंभ (0)',
    arcana: 'major', suit: 'major', element: 'Air', astrology: 'Uranus · Air', rulingPlanetId: 'Rahu',
    yesNo: 'Yes', timing: 'Sudden / Spring', keywords: ['New Beginnings', 'Faith', 'Leap', 'Spontaneity'],
    uprightEn: 'A fresh chapter opens with boundless potential; trust your instincts and take a bold, joyful step forward.',
    uprightHi: 'नया अध्याय शुरू हो रहा है; सहज विश्वास के साथ निडर होकर नया कदम बढ़ाएं।',
    reversedEn: 'Recklessness, naivety, or fear of stepping into the unknown; pause to verify facts before committing.',
    reversedHi: 'अविवेक या अज्ञात का भय; निर्णय लेने से पहले तथ्यों की जांच करें।',
    remedyEn: 'Clear mental clutter, breathe fresh morning air, and take one small calculated risk today.',
    remedyHi: 'प्रातःकाल स्वच्छ हवा में टहलें और एक छोटा सुविचारित कदम उठाएं।',
  },
  {
    id: 'major-1-magician', number: 1, name: 'The Magician', nameHi: 'जादूगर / सिद्धि (I)',
    arcana: 'major', suit: 'major', element: 'Air', astrology: 'Mercury', rulingPlanetId: 'Mercury',
    yesNo: 'Yes', timing: 'Fast · Within days', keywords: ['Manifestation', 'Skill', 'Willpower', 'Action'],
    uprightEn: 'All tools and skills are already in your hands; channel focused willpower to turn ideas into reality.',
    uprightHi: 'सफलता के सभी साधन आपके पास हैं; एकाग्र इच्छाशक्ति से विचार को कर्म में बदलें।',
    reversedEn: 'Scattered energy, self-doubt, or manipulation; beware of empty promises or ungrounded plans.',
    reversedHi: 'बिखरी ऊर्जा, आत्म-संदेह या छलावा; खोखले वादों से सावधान रहें।',
    remedyEn: 'Write down 1 clear goal and act on it immediately; wear green or keep a green aventurine on desk.',
    remedyHi: 'एक स्पष्ट लक्ष्य लिखें और तुरंत कार्य शुरू करें; हरा रंग या पन्ना/एवेंट्यूरिन पास रखें।',
  },
  {
    id: 'major-2-high-priestess', number: 2, name: 'The High Priestess', nameHi: 'महापुजारिन / अंतर्ज्ञान (II)',
    arcana: 'major', suit: 'major', element: 'Water', astrology: 'Moon', rulingPlanetId: 'Moon',
    yesNo: 'Maybe', timing: 'Lunar cycle · 28 days', keywords: ['Intuition', 'Mystery', 'Inner Voice', 'Secrets'],
    uprightEn: 'Hidden truths are unfolding beneath the surface; listen to your dreams, gut instinct, and quiet wisdom.',
    uprightHi: 'गूढ़ सत्य भीतर से प्रकट हो रहे हैं; अपने अंतर्ज्ञान और स्वप्न संकेतों पर ध्यान दें।',
    reversedEn: 'Ignoring inner warning signs, gossip, or emotional repression; do not force answers prematurely.',
    reversedHi: 'अंतर्ज्ञान की अनदेखी या भावनात्मक दमन; उत्तर जानने में जल्दबाज़ी न करें।',
    remedyEn: 'Practice 10 minutes of silent meditation before sleep and keep Moonstone or a glass of water by bedside.',
    remedyHi: 'सोने से पहले 10 मिनट मौन ध्यान करें और चंद्रमा की शांति हेतु मूनस्टोन पास रखें।',
  },
  {
    id: 'major-3-empress', number: 3, name: 'The Empress', nameHi: 'महारानी / समृद्धि (III)',
    arcana: 'major', suit: 'major', element: 'Earth', astrology: 'Venus', rulingPlanetId: 'Venus',
    yesNo: 'Yes', timing: 'Friday / Taurus–Libra', keywords: ['Abundance', 'Fertility', 'Nurturing', 'Beauty'],
    uprightEn: 'Rich abundance, creative blossoming, domestic warmth, and material comfort flow naturally toward you.',
    uprightHi: 'समृद्धि, रचनात्मकता, पारिवारिक सुख और भौतिक वैभव का स्वाभाविक प्रवाह हो रहा है।',
    reversedEn: 'Creative block, over-giving without receiving, or neglecting self-care.',
    reversedHi: 'रचनात्मक अवरोध या स्वयं की देखभाल की उपेक्षा।',
    remedyEn: 'Tend living plants (Tulsi/Rose), wear clean pastel attire on Friday, and honor maternal figures.',
    remedyHi: 'शुक्रवार को स्वच्छ हल्के वस्त्र पहनें, पौधों की सेवा करें और मातृ-तुल्य स्त्रियों का सम्मान करें।',
  },
  {
    id: 'major-4-emperor', number: 4, name: 'The Emperor', nameHi: 'सम्राट / अनुशासन (IV)',
    arcana: 'major', suit: 'major', element: 'Fire', astrology: 'Aries', rulingPlanetId: 'Sun',
    yesNo: 'Yes', timing: 'Sunday / Aries season', keywords: ['Authority', 'Structure', 'Leadership', 'Stability'],
    uprightEn: 'Strong leadership, discipline, and solid foundations bring lasting authority, promotion, and protection.',
    uprightHi: 'दृढ़ नेतृत्व, अनुशासन और मजबूत नींव से पदोन्नति, प्रतिष्ठा व सुरक्षा प्राप्त होगी।',
    reversedEn: 'Rigidity, ego clashes, or lack of structure; soften control and delegate wisely.',
    reversedHi: 'कठोरता, अहंकार टकराव या व्यवस्था की कमी; नियंत्रण थोड़ा लचीला रखें।',
    remedyEn: 'Offer water to the rising Sun (Surya Arghya) and organize your workspace facing East.',
    remedyHi: 'प्रातः सूर्य को अर्घ्य दें और कार्यस्थल को व्यवस्थित रखें।',
  },
  {
    id: 'major-5-hierophant', number: 5, name: 'The Hierophant', nameHi: 'गुरु / परंपरा (V)',
    arcana: 'major', suit: 'major', element: 'Earth', astrology: 'Taurus', rulingPlanetId: 'Jupiter',
    yesNo: 'Yes', timing: 'Thursday / Taurus', keywords: ['Tradition', 'Mentor', 'Blessings', 'Marriage'],
    uprightEn: 'Guidance from a wise mentor, traditional blessings, higher learning, or formal commitment brings success.',
    uprightHi: 'गुरु/वरिष्ठ का मार्गदर्शन, पारंपरिक आशीर्वाद, उच्च शिक्षा या शुभ विवाह/अनुबंध सफल होगा।',
    reversedEn: 'Outdated dogma or rebelling against rigid rules; seek authentic spiritual truth.',
    reversedHi: 'पुरानी रूढ़ियों से टकराव; वास्तविक आध्यात्मिक सत्य की खोज करें।',
    remedyEn: 'Seek blessings from teachers/elders on Thursday and apply a mild saffron/turmeric tilak.',
    remedyHi: 'गुरुवार को गुरुजनों का आशीर्वाद लें और केसर/हल्दी का तिलक लगाएं।',
  },
  {
    id: 'major-6-lovers', number: 6, name: 'The Lovers', nameHi: 'प्रेमी युगल / चयन (VI)',
    arcana: 'major', suit: 'major', element: 'Air', astrology: 'Gemini', rulingPlanetId: 'Venus',
    yesNo: 'Yes', timing: 'Gemini / Friday', keywords: ['Love', 'Harmony', 'Alignment', 'Choice'],
    uprightEn: 'Deep heart-to-heart harmony, soul partnership, and an aligned moral choice lead to lasting union.',
    uprightHi: 'हृदय का गहरा सामंजस्य, प्रेम संबंध में प्रगाढ़ता और सही नैतिक निर्णय सुख देगा।',
    reversedEn: 'Disharmony, mixed signals, or indecision between two paths; communicate honestly.',
    reversedHi: 'असमंजस, संवाद की कमी या दो विकल्पों में उलझन; स्पष्ट बात करें।',
    remedyEn: 'Keep Rose Quartz or a Radha-Krishna image in SW/bedroom and speak gently with loved ones.',
    remedyHi: 'दक्षिण-पश्चिम में रोज़ क्वार्ट्ज़ या राधा-कृष्ण चित्र रखें और मधुर वाणी अपनाएं।',
  },
  {
    id: 'major-7-chariot', number: 7, name: 'The Chariot', nameHi: 'रथ / विजय (VII)',
    arcana: 'major', suit: 'major', element: 'Water', astrology: 'Cancer', rulingPlanetId: 'Mars',
    yesNo: 'Yes', timing: 'Fast · Within weeks', keywords: ['Victory', 'Drive', 'Travel', 'Determination'],
    uprightEn: 'Triumphant forward movement! Harness opposing forces with iron focus to win a key race or journey.',
    uprightHi: 'निश्चित विजय व तीव्र प्रगति! विरोधी परिस्थितियों को साधकर लक्ष्य प्राप्त करेंगे।',
    reversedEn: 'Loss of direction, roadblocks, or rushing blindly; check vehicle/travel plans and slow down.',
    reversedHi: 'दिशाहीनता या यात्रा में अड़चन; जल्दबाज़ी से बचें।',
    remedyEn: 'Display 7 Running Horses on South/East wall and avoid arguments while driving.',
    remedyHi: 'दक्षिण/पूर्व दीवार पर 7 दौड़ते घोड़ों का चित्र लगाएं और वाहन चलाते समय धैर्य रखें।',
  },
  {
    id: 'major-8-strength', number: 8, name: 'Strength', nameHi: 'शक्ति / धैर्य (VIII)',
    arcana: 'major', suit: 'major', element: 'Fire', astrology: 'Leo', rulingPlanetId: 'Sun',
    yesNo: 'Yes', timing: 'Leo / Sunday', keywords: ['Courage', 'Compassion', 'Inner Power', 'Patience'],
    uprightEn: 'Gentle courage conquers all obstacles; calm self-mastery and compassion win where force fails.',
    uprightHi: 'शांत साहस और करुणा से बड़ी से बड़ी बाधा परास्त होगी; धैर्य ही आपकी शक्ति है।',
    reversedEn: 'Self-doubt, fatigue, or flare-ups of anger; rest and rebuild inner confidence.',
    reversedHi: 'आत्मविश्वास में कमी या क्रोध; विश्राम करें और धैर्य जुटाएं।',
    remedyEn: 'Chant Gayatri or Hanuman Chalisa and feed stray animals/cows with kindness.',
    remedyHi: 'हनुमान चालीसा या गायत्री मंत्र का पाठ करें और जीवों को भोजन दें।',
  },
  {
    id: 'major-9-hermit', number: 9, name: 'The Hermit', nameHi: 'तपस्वी / आत्मचिंतन (IX)',
    arcana: 'major', suit: 'major', element: 'Earth', astrology: 'Virgo', rulingPlanetId: 'Saturn',
    yesNo: 'Maybe', timing: 'Slow · Virgo season', keywords: ['Wisdom', 'Solitude', 'Research', 'Inner Light'],
    uprightEn: 'Step back from noise for deep reflection, study, or spiritual guidance; your inner lantern knows the way.',
    uprightHi: 'शोर से दूर रहकर आत्मचिंतन, शोध या आध्यात्मिक साधना करें; भीतर से सही मार्ग मिलेगा।',
    reversedEn: 'Excessive isolation, loneliness, or refusing wise counsel; reconnect with trusted friends.',
    reversedHi: 'अत्यधिक एकाकीपन या सलाह न मानना; विश्वसनीय मित्रों से जुड़ें।',
    remedyEn: 'Spend quiet time in NE meditation corner with a warm diya or Meditating Buddha image.',
    remedyHi: 'ईशान (NE) में दीपक जलाकर शांत ध्यान करें।',
  },
  {
    id: 'major-10-wheel', number: 10, name: 'Wheel of Fortune', nameHi: 'भाग्य चक्र (X)',
    arcana: 'major', suit: 'major', element: 'Fire', astrology: 'Jupiter', rulingPlanetId: 'Jupiter',
    yesNo: 'Yes', timing: 'Turning point soon', keywords: ['Destiny', 'Luck', 'Cycles', 'Opportunity'],
    uprightEn: 'A major karmic turning point arrives in your favor; embrace sudden luck and positive change.',
    uprightHi: 'भाग्य का चक्र आपके पक्ष में घूम रहा है; आकस्मिक शुभ अवसरों का स्वागत करें।',
    reversedEn: 'Temporary downturn or resistance to change; stay patient as the wheel turns again.',
    reversedHi: 'अस्थायी उतार-चढ़ाव; धैर्य रखें, समय शीघ्र बदलेगा।',
    remedyEn: 'Donate yellow grains/sweets on Thursday and welcome change without fear.',
    remedyHi: 'गुरुवार को पीली वस्तुओं का दान करें और परिवर्तन को सहजता से स्वीकारें।',
  },
  {
    id: 'major-11-justice', number: 11, name: 'Justice', nameHi: 'न्याय / संतुलन (XI)',
    arcana: 'major', suit: 'major', element: 'Air', astrology: 'Libra', rulingPlanetId: 'Saturn',
    yesNo: 'Maybe', timing: 'Libra / Legal cycle', keywords: ['Truth', 'Fairness', 'Law', 'Karma'],
    uprightEn: 'Fairness, legal victory, and karmic balance prevail; speak truth and sign contracts with clarity.',
    uprightHi: 'सत्य, न्याय और कानूनी मामलों में संतुलित विजय मिलेगी; अनुबंध स्पष्ट रखें।',
    reversedEn: 'Unfairness, bias, or avoiding accountability; review legal fine print carefully.',
    reversedHi: 'अन्याय या दायित्व से बचना; कागज़ात की सूक्ष्म जांच करें।',
    remedyEn: 'Be strictly honest in dealings and keep the West zone clean and balanced.',
    remedyHi: 'व्यवहार में पूर्ण सत्यनिष्ठा रखें और पश्चिम दिशा स्वच्छ रखें।',
  },
  {
    id: 'major-12-hanged-man', number: 12, name: 'The Hanged Man', nameHi: 'समर्पण / नया दृष्टिकोण (XII)',
    arcana: 'major', suit: 'major', element: 'Water', astrology: 'Neptune · Water', rulingPlanetId: 'Ketu',
    yesNo: 'Maybe', timing: 'Delayed · Pause first', keywords: ['Pause', 'Perspective', 'Surrender', 'Insight'],
    uprightEn: 'A temporary pause brings profound insight; let go of forcing outcomes and view the problem upside-down.',
    uprightHi: 'अस्थायी ठहराव से गहरी सूझबूझ मिलेगी; ज़िद छोड़कर नए दृष्टिकोण से देखें।',
    reversedEn: 'Needless stalling, martyrdom, or repeating old patterns; make a decision and move on.',
    reversedHi: 'व्यर्थ की देरी या पुरानी आदतों में अटकना; अब निर्णय लेकर आगे बढ़ें।',
    remedyEn: 'Practice Pranayama, release resentment, and wait 48 hours before major moves.',
    remedyHi: 'प्राणायाम करें और बड़ा कदम उठाने से पहले 48 घंटे शांति से विचार करें।',
  },
  {
    id: 'major-13-death', number: 13, name: 'Death (Transformation)', nameHi: 'रूपांतरण / नवजीवन (XIII)',
    arcana: 'major', suit: 'major', element: 'Water', astrology: 'Scorpio', rulingPlanetId: 'Ketu',
    yesNo: 'No', timing: 'End of phase · Scorpio', keywords: ['Ending', 'Rebirth', 'Release', 'Renewal'],
    uprightEn: 'An outdated chapter ends cleanly so powerful rebirth can begin; release what no longer serves you.',
    uprightHi: 'पुराना अध्याय समाप्त होकर नए जीवन का उदय हो रहा है; व्यर्थ मोह का त्याग करें।',
    reversedEn: 'Clinging to the past and fearing inevitable change; declutter and let go gently.',
    reversedHi: 'अतीत से चिपके रहना; परिवर्तन से न डरें और घर-मन से कबाड़ हटाएं।',
    remedyEn: 'Declutter broken items from home, light incense, and embrace the fresh start.',
    remedyHi: 'घर से टूटी-बेकार वस्तुएं हटाएं और धूप-दीप जलाकर नई शुरुआत करें।',
  },
  {
    id: 'major-14-temperance', number: 14, name: 'Temperance', nameHi: 'संयम / संतुलन (XIV)',
    arcana: 'major', suit: 'major', element: 'Fire', astrology: 'Sagittarius', rulingPlanetId: 'Jupiter',
    yesNo: 'Yes', timing: 'Gradual · Sagittarius', keywords: ['Balance', 'Healing', 'Moderation', 'Alchemy'],
    uprightEn: 'Divine healing, patience, and harmonious blending of opposites restore peace, health, and steady progress.',
    uprightHi: 'संयम, आरोग्य और संतुलित प्रयासों से जीवन में शांति व स्थिर उन्नति आएगी।',
    reversedEn: 'Imbalance, extremes, or impatience; restore daily routine and hydration.',
    reversedHi: 'असंतुलन या अधीरता; अपनी दिनचर्या और आहार को नियमित करें।',
    remedyEn: 'Drink water from a copper vessel and balance work with mindful rest.',
    remedyHi: 'तांबे के पात्र का जल पिएं और कार्य व विश्राम में संतुलन रखें।',
  },
  {
    id: 'major-15-devil', number: 15, name: 'The Devil', nameHi: 'माया / बंधन (XV)',
    arcana: 'major', suit: 'major', element: 'Earth', astrology: 'Capricorn', rulingPlanetId: 'Rahu',
    yesNo: 'No', timing: 'Capricorn · Temptation', keywords: ['Attachment', 'Ambition', 'Shadow', 'Liberation'],
    uprightEn: 'Beware unhealthy attachments, debt traps, or toxic habits; you hold the key to break free anytime.',
    uprightHi: 'मोह, कर्ज या नकारात्मक आदतों से सावधान रहें; बंधन तोड़ने की शक्ति आपमें ही है।',
    reversedEn: 'Breaking free from toxic bonds, addictions, or limiting beliefs — liberation begins.',
    reversedHi: 'नकारात्मक बंधनों और व्यसनों से मुक्ति मिल रही है।',
    remedyEn: 'Keep a sea-salt bowl in bathroom, avoid late-night impulse decisions, and recite Hanuman/Durga mantra.',
    remedyHi: 'स्नानघर में समुद्री नमक रखें और राहु-शांति हेतु दुर्गा/हनुमान स्मरण करें।',
  },
  {
    id: 'major-16-tower', number: 16, name: 'The Tower', nameHi: 'आकस्मिक परिवर्तन (XVI)',
    arcana: 'major', suit: 'major', element: 'Fire', astrology: 'Mars', rulingPlanetId: 'Mars',
    yesNo: 'No', timing: 'Sudden breakthrough', keywords: ['Awakening', 'Shakeup', 'Truth', 'Rebuild'],
    uprightEn: 'Sudden truth shatters false structures; though intense, this clearing protects your true foundation.',
    uprightHi: 'अचानक सत्य प्रकट होकर कमजोर ढांचे को तोड़ता है ताकि मजबूत नींव बन सके।',
    reversedEn: 'Narrowly avoiding disaster or resisting a necessary change; repair weak spots now.',
    reversedHi: 'बड़े संकट से बचाव; कमजोर पहलुओं को समय रहते सुधार लें।',
    remedyEn: 'Check electrical/fire safety in SE corner, stay humble, and chant Om Namah Shivaya.',
    remedyHi: 'आग्नेय (SE) में सुरक्षा जांचें और "ॐ नमः शिवाय" का जप करें।',
  },
  {
    id: 'major-17-star', number: 17, name: 'The Star', nameHi: 'नक्षत्र / आशा (XVII)',
    arcana: 'major', suit: 'major', element: 'Air', astrology: 'Aquarius', rulingPlanetId: 'Venus',
    yesNo: 'Yes', timing: 'Aquarius · Bright future', keywords: ['Hope', 'Healing', 'Inspiration', 'Blessing'],
    uprightEn: 'Radiant hope, spiritual renewal, wish-fulfillment, and gentle healing illuminate your path ahead.',
    uprightHi: 'आशा, आरोग्य, ईश्वरीय कृपा और मनोकामना पूर्ति का उज्ज्वल समय आ रहा है।',
    reversedEn: 'Temporary discouragement or lost faith; reconnect with nature and your creative spark.',
    reversedHi: 'अस्थायी निराशा; प्रकृति से जुड़ें और आत्मविश्वास पुनः जगाएं।',
    remedyEn: 'Keep a clear water fountain/bowl in NE and express gratitude every morning.',
    remedyHi: 'ईशान (NE) में स्वच्छ जल रखें और प्रातः कृतज्ञता व्यक्त करें।',
  },
  {
    id: 'major-18-moon', number: 18, name: 'The Moon', nameHi: 'चंद्रमा / भ्रम व स्वप्न (XVIII)',
    arcana: 'major', suit: 'major', element: 'Water', astrology: 'Pisces', rulingPlanetId: 'Moon',
    yesNo: 'No', timing: 'Full/New Moon · 1 month', keywords: ['Illusion', 'Subconscious', 'Dreams', 'Caution'],
    uprightEn: 'Not everything is as it appears; navigate uncertainty calmly, verify facts, and trust intuition over fear.',
    uprightHi: 'भ्रम और अस्पष्टता से बचें; तथ्यों की जांच करें और भय के बजाय विवेक से चलें।',
    reversedEn: 'Confusion clears, secrets surface, and anxiety fades into morning clarity.',
    reversedHi: 'भ्रम दूर हो रहा है और सत्य स्पष्ट रूप से सामने आ रहा है।',
    remedyEn: 'Avoid signing blind contracts at night; wear Moonstone or drink warm milk with cardamom.',
    remedyHi: 'बिना पढ़े अनुबंध न करें; मूनस्टोन धारण करें व मन शांत रखें।',
  },
  {
    id: 'major-19-sun', number: 19, name: 'The Sun', nameHi: 'सूर्य / तेज व सफलता (XIX)',
    arcana: 'major', suit: 'major', element: 'Fire', astrology: 'Sun', rulingPlanetId: 'Sun',
    yesNo: 'Yes', timing: 'Sunday / Summer / Fast', keywords: ['Success', 'Joy', 'Vitality', 'Clarity'],
    uprightEn: 'Pure radiance, triumph, vibrant health, children’s joy, and public recognition shine upon you.',
    uprightHi: 'तेज, यश, उत्तम स्वास्थ्य, संतान सुख और शानदार सफलता आपका इंतजार कर रही है।',
    reversedEn: 'Delayed success or overheated ego; stay optimistic and avoid burnout.',
    reversedHi: 'सफलता में थोड़ा विलंब या अहंकार; आशावादी रहें।',
    remedyEn: 'Open East windows for morning sunlight and hang a Copper Sun or 7 Horses in East/South.',
    remedyHi: 'पूर्व दिशा की खिड़कियाँ सुबह खोलें और पूर्व में तांबे का सूर्य लगाएं।',
  },
  {
    id: 'major-20-judgement', number: 20, name: 'Judgement', nameHi: 'जागरण / कर्मफल (XX)',
    arcana: 'major', suit: 'major', element: 'Fire', astrology: 'Pluto · Fire', rulingPlanetId: 'Jupiter',
    yesNo: 'Yes', timing: 'Decisive awakening', keywords: ['Calling', 'Rebirth', 'Forgiveness', 'Resolution'],
    uprightEn: 'A higher calling awakens; past efforts bear fruit, forgiveness heals old wounds, and a major promotion/decision arrives.',
    uprightHi: 'पूर्व कर्मों का शुभ फल, क्षमा से शांति और जीवन में बड़ा सकारात्मक मोड़ आ रहा है।',
    reversedEn: 'Harsh self-criticism or ignoring a clear life calling; forgive yourself and step up.',
    reversedHi: 'आत्म-आलोचना से बाहर निकलें और अपने कर्तव्य पथ पर आगे बढ़ें।',
    remedyEn: 'Reflect honestly, clear old pending obligations, and start fresh with purpose.',
    remedyHi: 'पुराने लंबित कार्यों को पूर्ण करें और नए संकल्प से आगे बढ़ें।',
  },
  {
    id: 'major-21-world', number: 21, name: 'The World', nameHi: 'विश्व / पूर्णता (XXI)',
    arcana: 'major', suit: 'major', element: 'Earth', astrology: 'Saturn', rulingPlanetId: 'Saturn',
    yesNo: 'Yes', timing: 'Completion · Global', keywords: ['Fulfillment', 'Success', 'Travel', 'Wholeness'],
    uprightEn: 'Complete fulfillment! A major cycle concludes in victory, global recognition, or auspicious foreign travel.',
    uprightHi: 'पूर्ण सफलता व सिद्धि! एक बड़ा चक्र विजय, सम्मान या विदेश/वैश्विक अवसर के साथ पूर्ण होगा।',
    reversedEn: 'One final loose end remains before completion; finish the last 10% thoroughly.',
    reversedHi: 'पूर्णता से पहले अंतिम 10% कार्य शेष है; उसे धैर्य से पूरा करें।',
    remedyEn: 'Celebrate milestones with gratitude and keep your SW corner grounded and tidy.',
    remedyHi: 'सफलता पर कृतज्ञता व्यक्त करें और दक्षिण-पश्चिम (SW) क्षेत्र को व्यवस्थित रखें।',
  },
];

interface MinorSeed {
  rank: number;
  title: string;
  titleHi: string;
  astrology: string;
  yesNo: TarotYesNo;
  upEn: string;
  upHi: string;
  revEn: string;
  revHi: string;
}

const SUIT_META: Record<
  Exclude<TarotSuit, 'major'>,
  { label: string; labelHi: string; element: TarotElement; planet: string; timing: string; remedyEn: string; remedyHi: string }
> = {
  wands: {
    label: 'Wands', labelHi: 'दंड (अग्नि)', element: 'Fire', planet: 'Sun', timing: 'Days to Weeks (Fire)',
    remedyEn: 'Channel Fire constructively: light a diya in SE/East and take decisive action.',
    remedyHi: 'अग्नि ऊर्जा को सकारात्मक दिशा दें: पूर्व/आग्नेय में दीप जलाएं और कर्मशील बनें।',
  },
  cups: {
    label: 'Cups', labelHi: 'प्याला (जल)', element: 'Water', planet: 'Moon', timing: 'Weeks to 1 Lunar Cycle',
    remedyEn: 'Balance Water emotions: keep NE clean, drink pure water, and practice gratitude.',
    remedyHi: 'जल तत्व संतुलित करें: ईशान (NE) स्वच्छ रखें और मधुर संवाद रखें।',
  },
  swords: {
    label: 'Swords', labelHi: 'तलवार (वायु)', element: 'Air', planet: 'Mercury', timing: 'Swift / Sudden (Air)',
    remedyEn: 'Calm Air thoughts: practice deep breathing, verify facts, and keep NW airy.',
    remedyHi: 'वायु तत्व शांत करें: प्राणायाम करें, तथ्यों की जांच करें और NW स्वच्छ रखें।',
  },
  pentacles: {
    label: 'Pentacles', labelHi: 'मुद्रा (पृथ्वी)', element: 'Earth', planet: 'Saturn', timing: 'Months / Steady (Earth)',
    remedyEn: 'Ground Earth abundance: organize North/SW wealth zones and maintain steady discipline.',
    remedyHi: 'पृथ्वी तत्व मजबूत करें: उत्तर/SW धन क्षेत्र व्यवस्थित रखें और नियमित परिश्रम करें।',
  },
};

const WANDS_SEEDS: MinorSeed[] = [
  { rank: 1, title: 'Ace of Wands', titleHi: 'दंड का इक्का', astrology: 'Fire Spark', yesNo: 'Yes', upEn: 'Pure creative spark, new business idea, and passionate initiative.', upHi: 'नई रचनात्मक ऊर्जा, व्यापार विचार और उत्साहपूर्ण शुरुआत।', revEn: 'Delayed launch or scattered passion.', revHi: 'शुरुआत में देरी या बिखरा उत्साह।' },
  { rank: 2, title: 'Two of Wands', titleHi: 'दंड का दुक्का', astrology: 'Mars in Aries', yesNo: 'Yes', upEn: 'Strategic planning, global vision, and choosing expansion.', upHi: 'रणनीतिक योजना और विस्तार का निर्णय।', revEn: 'Fear of leaving comfort zone.', revHi: 'सुविधा क्षेत्र छोड़ने का संकोच।' },
  { rank: 3, title: 'Three of Wands', titleHi: 'दंड का तिक्का', astrology: 'Sun in Aries', yesNo: 'Yes', upEn: 'Ships arriving — trade, overseas opportunities, and steady growth.', upHi: 'प्रयासों का फल, व्यापार और बाहरी अवसर।', revEn: 'Travel or shipment delays.', revHi: 'यात्रा या कार्य में अस्थायी विलंब।' },
  { rank: 4, title: 'Four of Wands', titleHi: 'दंड का चौका', astrology: 'Venus in Aries', yesNo: 'Yes', upEn: 'Celebration, Griha Pravesh, engagement, and joyful homecoming.', upHi: 'उत्सव, गृहप्रवेश, सगाई व पारिवारिक आनंद।', revEn: 'Minor domestic tension before celebration.', revHi: 'समारोह से पूर्व हल्का तनाव।' },
  { rank: 5, title: 'Five of Wands', titleHi: 'दंड का पंजा', astrology: 'Saturn in Leo', yesNo: 'No', upEn: 'Healthy competition or noisy debate; rise above petty ego clashes.', upHi: 'प्रतिस्पर्धा और मतभेद; छोटे विवादों से ऊपर उठें।', revEn: 'Resolving conflict or avoiding confrontation.', revHi: 'विवाद का समाधान।' },
  { rank: 6, title: 'Six of Wands', titleHi: 'दंड का छक्का', astrology: 'Jupiter in Leo', yesNo: 'Yes', upEn: 'Public victory, applause, promotion, and well-earned recognition.', upHi: 'सार्वजनिक विजय, पदोन्नति और सम्मान।', revEn: 'Delayed recognition; stay humble.', revHi: 'सम्मान में विलंब; विनम्र रहें।' },
  { rank: 7, title: 'Seven of Wands', titleHi: 'दंड का सत्ता', astrology: 'Mars in Leo', yesNo: 'Yes', upEn: 'Stand your ground bravely; you hold the upper advantage.', upHi: 'साहस से डटे रहें; आपका पक्ष मजबूत है।', revEn: 'Feeling overwhelmed by rivals.', revHi: 'प्रतिद्वंद्वियों से थकान।' },
  { rank: 8, title: 'Eight of Wands', titleHi: 'दंड का अठ्ठा', astrology: 'Mercury in Sagittarius', yesNo: 'Yes', upEn: 'Swift messages, rapid progress, and sudden green lights.', upHi: 'तेज़ समाचार, त्वरित प्रगति और यात्रा।', revEn: 'Miscommunication or rushed delays.', revHi: 'संवाद में चूक या जल्दबाज़ी।' },
  { rank: 9, title: 'Nine of Wands', titleHi: 'दंड का नहला', astrology: 'Moon in Sagittarius', yesNo: 'Maybe', upEn: 'Resilience near the finish line; guard boundaries and persist.', upHi: 'लक्ष्य के निकट धैर्य व सतर्कता बनाए रखें।', revEn: 'Burnout; delegate and rest.', revHi: 'थकान; विश्राम लें।' },
  { rank: 10, title: 'Ten of Wands', titleHi: 'दंड का दहला', astrology: 'Saturn in Sagittarius', yesNo: 'No', upEn: 'Heavy workload; drop unnecessary burdens and delegate.', upHi: 'अधिक कार्यभार; अनावश्यक बोझ बाँटें।', revEn: 'Release of heavy pressure.', revHi: 'बोझ से मुक्ति।' },
  { rank: 11, title: 'Page of Wands', titleHi: 'दंड का गुलाम', astrology: 'Earth of Fire', yesNo: 'Yes', upEn: 'Exciting news, curiosity, and fresh creative exploration.', upHi: 'उत्साहवर्धक समाचार व नई सीख।', revEn: 'Unfinished ideas; focus on one.', revHi: 'अधूरी योजनाएं; एक पर ध्यान दें।' },
  { rank: 12, title: 'Knight of Wands', titleHi: 'दंड का अश्वारोही', astrology: 'Fire of Fire', yesNo: 'Yes', upEn: 'Bold, fearless action, relocation, and charismatic energy.', upHi: 'साहसिक कदम, स्थान परिवर्तन व ऊर्जा।', revEn: 'Haste or restlessness.', revHi: 'अधीरता से बचें।' },
  { rank: 13, title: 'Queen of Wands', titleHi: 'दंड की रानी', astrology: 'Water of Fire', yesNo: 'Yes', upEn: 'Magnetic confidence, warmth, and independent success.', upHi: 'आकर्षक आत्मविश्वास व स्वतंत्र सफलता।', revEn: 'Jealousy or dimmed confidence.', revHi: 'ईर्ष्या या संकोच से बचें।' },
  { rank: 14, title: 'King of Wands', titleHi: 'दंड का राजा', astrology: 'Air of Fire', yesNo: 'Yes', upEn: 'Visionary leadership, entrepreneurship, and commanding success.', upHi: 'दूरदर्शी नेतृत्व व व्यावसायिक विजय।', revEn: 'Impulsive or domineering streak.', revHi: 'आवेग पर नियंत्रण रखें।' },
];

const CUPS_SEEDS: MinorSeed[] = [
  { rank: 1, title: 'Ace of Cups', titleHi: 'प्याले का इक्का', astrology: 'Water Source', yesNo: 'Yes', upEn: 'Overflowing love, emotional renewal, and spiritual grace.', upHi: 'प्रेम, भावनात्मक नवजीवन और ईश्वरीय कृपा।', revEn: 'Blocked feelings; nurture self first.', revHi: 'दबी भावनाएं; स्वयं को समय दें।' },
  { rank: 2, title: 'Two of Cups', titleHi: 'प्याले का दुक्का', astrology: 'Venus in Cancer', yesNo: 'Yes', upEn: 'Mutual love, soulmate bond, and harmonious partnership.', upHi: 'परस्पर प्रेम, सगाई और मधुर साझेदारी।', revEn: 'Misunderstanding in partnership.', revHi: 'साझेदारी में गलतफहमी।' },
  { rank: 3, title: 'Three of Cups', titleHi: 'प्याले का तिक्का', astrology: 'Mercury in Cancer', yesNo: 'Yes', upEn: 'Joyful gatherings, loyal friends, and shared celebrations.', upHi: 'मित्रों संग उत्सव और खुशियां।', revEn: 'Gossip or overindulgence.', revHi: 'गपशप या अति से बचें।' },
  { rank: 4, title: 'Four of Cups', titleHi: 'प्याले का चौका', astrology: 'Moon in Cancer', yesNo: 'No', upEn: 'Apathy or missed blessings; look up at the new offer right before you.', upHi: 'उदासीनता; सामने खड़े शुभ अवसर को पहचानें।', revEn: 'Fresh motivation returning.', revHi: 'नया उत्साह लौट रहा है।' },
  { rank: 5, title: 'Five of Cups', titleHi: 'प्याले का पंजा', astrology: 'Mars in Scorpio', yesNo: 'No', upEn: 'Grief over past loss; turn around to see two full cups still standing.', upHi: 'बीते नुकसान का शोक; बचे हुए अवसरों पर ध्यान दें।', revEn: 'Acceptance and emotional healing.', revHi: 'स्वीकार और भावनात्मक उपचार।' },
  { rank: 6, title: 'Six of Cups', titleHi: 'प्याले का छक्का', astrology: 'Sun in Scorpio', yesNo: 'Yes', upEn: 'Sweet nostalgia, childhood friends, and pure-hearted kindness.', upHi: 'मधुर स्मृतियाँ, पुराने मित्र व निश्छल प्रेम।', revEn: 'Living too much in the past.', revHi: 'अतीत से बाहर निकलें।' },
  { rank: 7, title: 'Seven of Cups', titleHi: 'प्याले का सत्ता', astrology: 'Venus in Scorpio', yesNo: 'Maybe', upEn: 'Many tempting illusions; pick one realistic, grounded choice.', upHi: 'अनेक भ्रामक विकल्प; एक व्यावहारिक लक्ष्य चुनें।', revEn: 'Clarity cutting through illusions.', revHi: 'भ्रम छँट रहा है।' },
  { rank: 8, title: 'Eight of Cups', titleHi: 'प्याले का अठ्ठा', astrology: 'Saturn in Pisces', yesNo: 'No', upEn: 'Walking away from unfulfilling situations toward deeper meaning.', upHi: 'असंतोषजनक स्थिति छोड़कर उच्च उद्देश्य की ओर प्रस्थान।', revEn: 'Hesitation to leave comfort.', revHi: 'निर्णय में हिचकिचाहट।' },
  { rank: 9, title: 'Nine of Cups', titleHi: 'प्याले का नहला', astrology: 'Jupiter in Pisces', yesNo: 'Yes', upEn: 'The Wish Card — emotional satisfaction, abundance, and joy.', upHi: 'मनोकामना पूर्ति, संतोष और सुख।', revEn: 'Hollow indulgence; seek true joy.', revHi: 'दिखावे से अधिक वास्तविक सुख चुनें।' },
  { rank: 10, title: 'Ten of Cups', titleHi: 'प्याले का दहला', astrology: 'Mars in Pisces', yesNo: 'Yes', upEn: 'Blissful family life, lasting peace, and emotional fulfillment.', upHi: 'सुखी परिवार, शांति और पूर्ण आनंद।', revEn: 'Minor domestic misalignment.', revHi: 'परिवार में संवाद बढ़ाएं।' },
  { rank: 11, title: 'Page of Cups', titleHi: 'प्याले का गुलाम', astrology: 'Earth of Water', yesNo: 'Yes', upEn: 'Sweet romantic message, artistic inspiration, and gentle intuition.', upHi: 'मधुर संदेश, कलात्मक प्रेरणा व कोमल भावनाएं।', revEn: 'Oversensitivity or escapism.', revHi: 'अति-संवेदनशीलता से बचें।' },
  { rank: 12, title: 'Knight of Cups', titleHi: 'प्याले का अश्वारोही', astrology: 'Fire of Water', yesNo: 'Yes', upEn: 'Romantic proposal, creative invitation, and heartfelt charm.', upHi: 'प्रेम प्रस्ताव, शुभ निमंत्रण व आकर्षण।', revEn: 'Moodiness or unrealistic promises.', revHi: 'अवास्तविक वादों से बचें।' },
  { rank: 13, title: 'Queen of Cups', titleHi: 'प्याले की रानी', astrology: 'Water of Water', yesNo: 'Yes', upEn: 'Deep empathy, psychic intuition, and nurturing emotional wisdom.', upHi: 'गहरी करुणा, अंतर्ज्ञान व भावनात्मक परिपक्वता।', revEn: 'Emotional drain; set gentle boundaries.', revHi: 'अपनी ऊर्जा की रक्षा करें।' },
  { rank: 14, title: 'King of Cups', titleHi: 'प्याले का राजा', astrology: 'Air of Water', yesNo: 'Yes', upEn: 'Emotional mastery, wise counsel, and calm diplomacy.', upHi: 'भावनात्मक संतुलन, सौम्य नेतृत्व व परामर्श।', revEn: 'Suppressed emotion or manipulation.', revHi: 'भावनात्मक स्पष्टता रखें।' },
];

const SWORDS_SEEDS: MinorSeed[] = [
  { rank: 1, title: 'Ace of Swords', titleHi: 'तलवार का इक्का', astrology: 'Air Clarity', yesNo: 'Yes', upEn: 'Laser-sharp truth, breakthrough idea, and decisive victory.', upHi: 'तीक्ष्ण सत्य, स्पष्ट निर्णय और बौद्धिक विजय।', revEn: 'Brain fog or harsh words.', revHi: 'भ्रम या कठोर वाणी से बचें।' },
  { rank: 2, title: 'Two of Swords', titleHi: 'तलवार का दुक्का', astrology: 'Moon in Libra', yesNo: 'Maybe', upEn: 'Stalemate between two choices; remove the blindfold and decide.', upHi: 'द्विधा व निर्णय अवरोध; पट्टी हटाकर सत्य देखें।', revEn: 'Indecision lifting.', revHi: 'निर्णय स्पष्ट हो रहा है।' },
  { rank: 3, title: 'Three of Swords', titleHi: 'तलवार का तिक्का', astrology: 'Saturn in Libra', yesNo: 'No', upEn: 'Heartache or sharp truth; allow grief to pass so healing begins.', upHi: 'हृदय पीड़ा या कटु सत्य; धैर्य रखें, उपचार होगा।', revEn: 'Recovery and forgiveness.', revHi: 'पीड़ा से उबर रहे हैं।' },
  { rank: 4, title: 'Four of Swords', titleHi: 'तलवार का चौका', astrology: 'Jupiter in Libra', yesNo: 'Maybe', upEn: 'Essential rest, meditation, and quiet recovery before action.', upHi: 'विश्राम, ध्यान और स्वास्थ्य लाभ का समय।', revEn: 'Restlessness; avoid rushing.', revHi: 'जल्दबाज़ी न करें।' },
  { rank: 5, title: 'Five of Swords', titleHi: 'तलवार का पंजा', astrology: 'Venus in Aquarius', yesNo: 'No', upEn: 'Hollow victory from ego battles; choose peace over winning an argument.', upHi: 'अहंकार की जीत से हानि; व्यर्थ विवाद त्यागें।', revEn: 'Making amends and moving on.', revHi: 'सुलह की ओर कदम।' },
  { rank: 6, title: 'Six of Swords', titleHi: 'तलवार का छक्का', astrology: 'Mercury in Aquarius', yesNo: 'Yes', upEn: 'Transition to calmer waters, travel, and leaving stress behind.', upHi: 'कठिनाई से निकलकर शांत स्थिति की ओर यात्रा।', revEn: 'Unresolved baggage slowing transition.', revHi: 'अधूरे मामले सुलझाएं।' },
  { rank: 7, title: 'Seven of Swords', titleHi: 'तलवार का सत्ता', astrology: 'Moon in Aquarius', yesNo: 'No', upEn: 'Watch for hidden agendas or shortcuts; act with full transparency.', upHi: 'कपट या शॉर्टकट से सावधान; पारदर्शिता रखें।', revEn: 'Confession or truth exposed.', revHi: 'सत्य सामने आ रहा है।' },
  { rank: 8, title: 'Eight of Swords', titleHi: 'तलवार का अठ्ठा', astrology: 'Jupiter in Gemini', yesNo: 'No', upEn: 'Self-limiting fears; the bindings are loose — step out into freedom.', upHi: 'मानसिक बंधन व भय; आप स्वयं मुक्त हो सकते हैं।', revEn: 'Mental liberation and courage.', revHi: 'भय से मुक्ति।' },
  { rank: 9, title: 'Nine of Swords', titleHi: 'तलवार का नहला', astrology: 'Mars in Gemini', yesNo: 'No', upEn: 'Nighttime worry and overthinking; morning light proves fears exaggerated.', upHi: 'रात्रि चिंता व अति-चिंतन; सुबह स्पष्टता मिलेगी।', revEn: 'Anxiety easing.', revHi: 'चिंता कम हो रही है।' },
  { rank: 10, title: 'Ten of Swords', titleHi: 'तलवार का दहला', astrology: 'Sun in Gemini', yesNo: 'No', upEn: 'Rock bottom is behind you — the darkest hour ends and sunrise begins.', upHi: 'कठिन दौर समाप्त हो रहा है; अब नया सूर्योदय होगा।', revEn: 'Slow recovery and resilience.', revHi: 'पुनरुत्थान शुरू।' },
  { rank: 11, title: 'Page of Swords', titleHi: 'तलवार का गुलाम', astrology: 'Earth of Air', yesNo: 'Maybe', upEn: 'Sharp curiosity, research, and alert communication.', upHi: 'जिज्ञासा, शोध व सतर्क संवाद।', revEn: 'Gossip or scattered talk.', revHi: 'अफवाहों से बचें।' },
  { rank: 12, title: 'Knight of Swords', titleHi: 'तलवार का अश्वारोही', astrology: 'Fire of Air', yesNo: 'Yes', upEn: 'Fast, fearless pursuit of truth; speak boldly yet tactfully.', upHi: 'तीव्र वेग व स्पष्टवादिता; विनम्रता साथ रखें।', revEn: 'Impulsive arguments.', revHi: 'आवेगपूर्ण विवाद से बचें।' },
  { rank: 13, title: 'Queen of Swords', titleHi: 'तलवार की रानी', astrology: 'Water of Air', yesNo: 'Yes', upEn: 'Clear boundaries, sharp intellect, and unbiased wisdom.', upHi: 'स्पष्ट सीमाएं, तीक्ष्ण बुद्धि व निष्पक्षता।', revEn: 'Overly cold or bitter tone.', revHi: 'कटुता से बचें।' },
  { rank: 14, title: 'King of Swords', titleHi: 'तलवार का राजा', astrology: 'Air of Air', yesNo: 'Yes', upEn: 'Objective authority, legal/strategic mastery, and fair judgment.', upHi: 'तर्कसंगत अधिकार, कानूनी व रणनीतिक कुशलता।', revEn: 'Harsh criticism or misuse of power.', revHi: 'कठोर आलोचना से बचें।' },
];

const PENTACLES_SEEDS: MinorSeed[] = [
  { rank: 1, title: 'Ace of Pentacles', titleHi: 'मुद्रा का इक्का', astrology: 'Earth Seed', yesNo: 'Yes', upEn: 'Golden opportunity for wealth, property, job offer, and robust health.', upHi: 'धन, संपत्ति, नई नौकरी व उत्तम स्वास्थ्य का सुनहरा अवसर।', revEn: 'Missed opportunity or budget delay.', revHi: 'बजट व अवसर में सावधानी।' },
  { rank: 2, title: 'Two of Pentacles', titleHi: 'मुद्रा का दुक्का', astrology: 'Jupiter in Capricorn', yesNo: 'Maybe', upEn: 'Skillfully juggling finances and priorities; stay adaptable.', upHi: 'धन व समय का संतुलन साधना।', revEn: 'Financial overwhelm; simplify.', revHi: 'खर्च व कार्य सरल करें।' },
  { rank: 3, title: 'Three of Pentacles', titleHi: 'मुद्रा का तिक्का', astrology: 'Mars in Capricorn', yesNo: 'Yes', upEn: 'Master craftsmanship, teamwork, and respected professional skill.', upHi: 'कौशल, टीमवर्क व कार्य की सराहना।', revEn: 'Misaligned teamwork or poor quality.', revHi: 'गुणवत्ता व समन्वय सुधारें।' },
  { rank: 4, title: 'Four of Pentacles', titleHi: 'मुद्रा का चौका', astrology: 'Sun in Capricorn', yesNo: 'Maybe', upEn: 'Financial security and saving; avoid excessive hoarding or fear.', upHi: 'बचत व सुरक्षा; अत्यधिक कंजूसी या भय से बचें।', revEn: 'Loosening grip or overspending.', revHi: 'अनावश्यक खर्च पर रोक लगाएं।' },
  { rank: 5, title: 'Five of Pentacles', titleHi: 'मुद्रा का पंजा', astrology: 'Mercury in Taurus', yesNo: 'No', upEn: 'Temporary financial pinch; look right beside you for warm help & sanctuary.', upHi: 'अस्थायी आर्थिक तंगी; पास ही सहायता उपलब्ध है।', revEn: 'Recovery from financial hardship.', revHi: 'आर्थिक सुधार शुरू।' },
  { rank: 6, title: 'Six of Pentacles', titleHi: 'मुद्रा का छक्का', astrology: 'Moon in Taurus', yesNo: 'Yes', upEn: 'Generosity, fair exchange, loan approval, and balanced giving/receiving.', upHi: 'दान, न्यायसंगत लेन-देन व आर्थिक सहयोग।', revEn: 'Strings attached or debt imbalance.', revHi: 'लेन-देन में सावधानी रखें।' },
  { rank: 7, title: 'Seven of Pentacles', titleHi: 'मुद्रा का सत्ता', astrology: 'Saturn in Taurus', yesNo: 'Maybe', upEn: 'Long-term investments are ripening; be patient and tend your garden.', upHi: 'दीर्घकालिक निवेश पक रहे हैं; धैर्य रखें।', revEn: 'Impatience over slow returns.', revHi: 'धीमे लाभ पर अधीर न हों।' },
  { rank: 8, title: 'Eight of Pentacles', titleHi: 'मुद्रा का अठ्ठा', astrology: 'Sun in Virgo', yesNo: 'Yes', upEn: 'Dedicated mastery, skill-building, and steady profitable labor.', upHi: 'समर्पित परिश्रम, कौशल विकास व लाभ।', revEn: 'Perfectionism or boredom.', revHi: 'एकरसता से बचें।' },
  { rank: 9, title: 'Nine of Pentacles', titleHi: 'मुद्रा का नहला', astrology: 'Venus in Virgo', yesNo: 'Yes', upEn: 'Self-made luxury, financial independence, and refined comfort.', upHi: 'स्व-अर्जित समृद्धि, स्वतंत्रता व सुख।', revEn: 'Overspending for appearances.', revHi: 'दिखावे के खर्च से बचें।' },
  { rank: 10, title: 'Ten of Pentacles', titleHi: 'मुद्रा का दहला', astrology: 'Mercury in Virgo', yesNo: 'Yes', upEn: 'Generational wealth, ancestral property, and lasting family security.', upHi: 'पैतृक संपत्ति, पारिवारिक समृद्धि व स्थायी सुरक्षा।', revEn: 'Family property dispute; clarify terms.', revHi: 'संपत्ति मामलों में स्पष्टता रखें।' },
  { rank: 11, title: 'Page of Pentacles', titleHi: 'मुद्रा का गुलाम', astrology: 'Earth of Earth', yesNo: 'Yes', upEn: 'Practical study, scholarship, new job/investment seed.', upHi: 'व्यावहारिक अध्ययन, छात्रवृत्ति व नया निवेश।', revEn: 'Procrastination on practical tasks.', revHi: 'टालमटोल छोड़ें।' },
  { rank: 12, title: 'Knight of Pentacles', titleHi: 'मुद्रा का अश्वारोही', astrology: 'Fire of Earth', yesNo: 'Yes', upEn: 'Methodical, unstoppable persistence delivering rock-solid results.', upHi: 'नियमित, धैर्यपूर्ण परिश्रम से ठोस सफलता।', revEn: 'Stuck in routine.', revHi: 'जड़ता से बचें।' },
  { rank: 13, title: 'Queen of Pentacles', titleHi: 'मुद्रा की रानी', astrology: 'Water of Earth', yesNo: 'Yes', upEn: 'Nurturing abundance, wise home budgeting, and grounded comfort.', upHi: 'गृह-समृद्धि, कुशल प्रबंधन व सुख-शांति।', revEn: 'Work-home imbalance.', revHi: 'कार्य व घर में संतुलन रखें।' },
  { rank: 14, title: 'King of Pentacles', titleHi: 'मुद्रा का राजा', astrology: 'Air of Earth', yesNo: 'Yes', upEn: 'Wealth mastery, business empire, real estate success, and reliability.', upHi: 'धन-संपदा, व्यवसाय विस्तार व भू-संपत्ति लाभ।', revEn: 'Stubbornness or greed.', revHi: 'लोभ व हठ से बचें।' },
];

function buildSuit(suit: Exclude<TarotSuit, 'major'>, seeds: MinorSeed[]): TarotCardSpec[] {
  const meta = SUIT_META[suit];
  return seeds.map((s) => ({
    id: `${suit}-${s.rank}`,
    number: s.rank,
    name: s.title,
    nameHi: s.titleHi,
    arcana: 'minor',
    suit,
    element: meta.element,
    astrology: s.astrology,
    rulingPlanetId: meta.planet,
    yesNo: s.yesNo,
    timing: meta.timing,
    keywords: [meta.label, meta.element, s.astrology],
    uprightEn: s.upEn,
    uprightHi: s.upHi,
    reversedEn: s.revEn,
    reversedHi: s.revHi,
    remedyEn: meta.remedyEn,
    remedyHi: meta.remedyHi,
  }));
}

export const TAROT_DECK_78: ReadonlyArray<TarotCardSpec> = [
  ...MAJOR_ARCANA_CARDS,
  ...buildSuit('wands', WANDS_SEEDS),
  ...buildSuit('cups', CUPS_SEEDS),
  ...buildSuit('swords', SWORDS_SEEDS),
  ...buildSuit('pentacles', PENTACLES_SEEDS),
];
