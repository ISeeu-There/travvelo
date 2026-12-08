import { ref, watch, readonly } from 'vue';

export type Locale = 'en' | 'fr' | 'ar';

const currentLocale = ref<Locale>('fr');

if (typeof window !== 'undefined') {
  const saved = localStorage.getItem('trevvelo_locale') as Locale;
  if (saved === 'en' || saved === 'fr' || saved === 'ar') {
    currentLocale.value = saved;
  }
}

watch(currentLocale, (newLocale) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('trevvelo_locale', newLocale);
    document.documentElement.dir = newLocale === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = newLocale;
  }
}, { immediate: true });

export function useI18n() {
  const setLocale = (locale: Locale) => {
    currentLocale.value = locale;
  };

  const t = (key: string): string => {
    const keys = key.split('.');
    let value: any = translations[currentLocale.value];

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        let fallback: any = translations['en'];
        for (const fk of keys) {
          if (fallback && typeof fallback === 'object' && fk in fallback) {
            fallback = fallback[fk];
          } else {
            fallback = key;
            break;
          }
        }
        return typeof fallback === 'string' ? fallback : key;
      }
    }

    return typeof value === 'string' ? value : key;
  };

  return {
    locale: readonly(currentLocale),
    setLocale,
    t
  };
}

const translations: Record<Locale, Record<string, any>> = {
  en: {
    nav: {
      logo: 'Trevvelo',
      consult: 'Contact Us',
      meet: 'Meet',
      open: 'Details',
      explore: 'Memory'
    },
    hero: {
      title1: 'Trails',
      title2: 'Uncharted.',
      title3: 'Pure Randonnée.',
      subtitle: 'Step onto breathtaking alpine ridges, cedar forests, and canyon paths. Certified mountain guides, safe group pace, and unforgettable summit sunrises.',
      exploreBtn: 'Explore Expeditions',
      travelers: 'Hikers'
    },
    team: {
      title1: 'Our',
      title2: 'Team',
      subtitle: 'Certified mountain leaders guiding every summit safely. Click any card for contact details.',
      member: {
        yassine: { role: 'Lead Mountain Guide & Founder', favDest: 'Djurdjura, Kabylie' },
        lina: { role: 'Trail Planner & Botanist', favDest: 'Chréa National Park' },
        amine: { role: 'Summit Safety & Rescue Lead', favDest: 'Lalla Khadidja Peak' },
        sara: { role: 'Hiker Care & Bivouac Host', favDest: 'Kherrata Gorges' },
        riad: { role: 'Expedition Logistics Director', favDest: 'Tassili n\'Ajjer' }
      }
    },
    programs: {
      title1: 'Our',
      title2: 'Programs',
      reserveBtn: 'Reserve',
      reservedLabel: 'reserved',
      timeToTravel: 'TRAILS AWAIT',
      empty: 'No active hiking programs configured yet.',
      viewAll: 'View All',
      backHome: 'Back to Home',
      allProgramsTitle: 'All Randonnée Programs',
      allProgramsSubtitle: 'Browse every active expedition, compare trail difficulty, and click any card to view details & reserve.',
      searchPlaceholder: 'Search trail, location...',
      filterAll: 'All',
      difficulty: {
        Easy: 'Easy',
        Moderate: 'Moderate',
        Challenging: 'Challenging',
        Expert: 'Expert'
      }
    },
    reservation: {
      title: 'Reserve Your Trail Spot',
      subtitle: 'Fill in your hiker details below. Our team will contact you promptly by phone to confirm departure.',
      fullName: 'Full Name',
      fullNamePlaceholder: 'e.g. Amine Mansouri',
      phone: 'Phone Number',
      phonePlaceholder: '+213 550 123 456',
      age: 'Age',
      agePlaceholder: '26',
      gender: 'Gender',
      male: 'Male',
      female: 'Female',
      situation: 'Situation',
      single: 'Single',
      married: 'Married',
      notes: 'Optional Note (Gear / Pace)',
      notesPlaceholder: 'Hiking boots size, experience, or pickup note...',
      submit: 'Confirm Reservation',
      submitting: 'Submitting...',
      successTitle: 'Reservation Received!',
      successRef: 'Reference Code:',
      successDesc: 'Thank you! Your application has been saved. One of our team guides will call you soon to confirm your spot.',
      close: 'Done',
      bookAnother: 'Reserve Another Spot'
    },
    destinations: {
      title: 'Top Destinations',
      subtitle: 'Trail Memories',
      explore: 'Memory',
      memoryTag: 'Memory',
      empty: 'No featured trail memories selected yet.'
    },
    services: {
      title1: 'Our',
      title2: 'Service',
      randonnee: 'Guided Randonnée',
      randonneeDesc: 'Certified mountain leaders, GPS safety, bivouac logistics & trailhead transport.',
      cta: 'Discover Randonnée',
      badge: '100% Mountain Focus'
    },
    contact: {
      title1: "Let's Plan Your",
      title2: 'Next Expedition!',
      fullName: 'Full Name',
      emailAddr: 'Email Address',
      special: 'Special Requirements',
      submit: 'Submit Request'
    },
    modal: {
      teamExpert: 'Mountain Guide',
      biography: 'Biography',
      languages: '🗣️ Languages:',
      favDest: '📍 Favorite Trail:',
      philosophy: '💡 Trail Philosophy:',
      philosophyVal: 'Leave only footprints, take only summit memories.',
      achievements: 'Field Experience',
      countriesVisited: 'Summits & Treks Led',
      experience: 'Experience',
      clientSatisfaction: 'Safety Record',
      directContact: 'Direct Guide Contact',
      directContactDesc: 'Reach out directly to discuss trail difficulty, gear, or group planning.',
      phoneLabel: 'Phone Number',
      emailLabel: 'Email Address',
      callNow: 'Call Now',
      sendEmail: 'Send Email',
      memoryBadge: 'Expedition Memory',
      memoryStoryTitle: 'About This Trail Memory',
      memoryHighlightsTitle: 'Trail Snapshot',
      memoryElevation: 'Max Elevation',
      memoryDistance: 'Trail Distance',
      memoryDifficulty: 'Difficulty Level',
      memoryDuration: 'Duration',
      memoryGalleryNote: 'Captured from our recent community departures — preserved as a trail memory.',
      itineraryTitle: 'Expedition Timeline',
      serviceTagline: 'Our dedicated outdoor expertise built exclusively around authentic hiking & mountain immersion.',
      randonneeModalTitle: 'Guided Randonnée & Mountain Expeditions',
      randonneeModalDesc: 'We specialize solely in guided randonnée. Every outing is led by certified alpine guides with medical kits, GPS tracking, warm trail stops, and group pace care.',
      randonneePoint1Title: 'Certified Mountain Guides',
      randonneePoint1Desc: 'Experienced leaders trained in mountain navigation, weather reading, and group safety.',
      randonneePoint2Title: 'Tailored Difficulty Levels',
      randonneePoint2Desc: 'From gentle forest loops in Chréa to high-altitude Djurdjura ridges and Saharan treks.',
      randonneePoint3Title: 'Transport & Bivouac Care',
      randonneePoint3Desc: 'Organized shuttle pickup, trail snacks, and full camp setup for multi-day departures.',
      randonneePoint4Title: 'Community Spirit',
      randonneePoint4Desc: 'Friendly, respectful groups sharing sunrise views and lasting outdoor memories.',
      exploreProgramsBtn: 'Browse Our Programs',
      programOverview: 'Expedition Details',
      includedTitle: 'Included in This Program',
      incGuide: 'Certified Mountain Guide & Lead',
      incSafety: 'GPS Tracking & First-Aid Kit',
      incBriefing: 'Trailhead Briefing & Pace Care',
      incPhotos: 'Shared Expedition Memories',
      priceLabel: 'Program Rate',
      perHiker: '/ hiker',
      reserveSpotBtn: 'Reserve Your Spot',
      freeConfirmNote: 'Our team will call you promptly to confirm your reservation.'
    },
    partners: {
      title: 'Our Alliances & Partners',
      subtitle: 'Trusted collaborations with outdoor gear makers, trailhead 4x4 transport, and alpine eco-lodges.',
      badge: 'OFFICIAL PARTNERS'
    }
  },
  fr: {
    nav: {
      logo: 'Trevvelo',
      consult: 'Nous Contacter',
      meet: 'Profil',
      open: 'Détails',
      explore: 'Souvenir'
    },
    hero: {
      title1: 'Randonnées',
      title2: 'D\'Exception.',
      title3: 'Sommets Libres.',
      subtitle: 'Explorez crêtes alpines, forêts de cèdres et gorges sauvages. Guides certifiés, sécurité en montagne et souvenirs inoubliables à chaque étape.',
      exploreBtn: 'Découvrir les Randonnées',
      travelers: 'Randonneurs'
    },
    team: {
      title1: 'Notre',
      title2: 'Équipe',
      subtitle: 'Des guides passionnés pour encadrer chaque sommet en toute sécurité. Cliquez pour les contacter.',
      member: {
        yassine: { role: 'Fondateur & Guide Alpin Principal', favDest: 'Djurdjura, Kabylie' },
        lina: { role: 'Planificatrice de Sentiers & Botaniste', favDest: 'Parc National de Chréa' },
        amine: { role: 'Responsable Sécurité & Sommets', favDest: 'Pic Lalla Khadidja' },
        sara: { role: 'Accueil Randonneurs & Bivouac', favDest: 'Gorges de Kherrata' },
        riad: { role: 'Directeur Logistique Expéditions', favDest: 'Tassili n\'Ajjer' }
      }
    },
    programs: {
      title1: 'Nos',
      title2: 'Programmes',
      reserveBtn: 'Réserver',
      reservedLabel: 'inscrits',
      timeToTravel: 'L\'APPEL DES SOMMETS',
      empty: 'Aucun programme de randonnée configuré pour le moment.',
      viewAll: 'Voir Tout',
      backHome: 'Retour à l\'Accueil',
      allProgramsTitle: 'Tous Nos Programmes',
      allProgramsSubtitle: 'Explorez toutes nos randonnées actives, comparez la difficulté et cliquez sur une carte pour voir les détails et réserver.',
      searchPlaceholder: 'Rechercher un sentier, lieu...',
      filterAll: 'Tous',
      difficulty: {
        Easy: 'Facile',
        Moderate: 'Modéré',
        Challenging: 'Difficile',
        Expert: 'Expert'
      }
    },
    reservation: {
      title: 'Réserver votre Place',
      subtitle: 'Renseignez vos informations ci-dessous. Notre équipe vous contactera par téléphone pour confirmer votre départ.',
      fullName: 'Nom Complet',
      fullNamePlaceholder: 'ex. Amine Mansouri',
      phone: 'Numéro de Téléphone',
      phonePlaceholder: '+213 550 123 456',
      age: 'Âge',
      agePlaceholder: '26',
      gender: 'Sexe',
      male: 'Homme',
      female: 'Femme',
      situation: 'Situation',
      single: 'Célibataire',
      married: 'Marié(e)',
      notes: 'Note optionnelle (Équipement / Niveau)',
      notesPlaceholder: 'Expérience de marche, point de ramassage...',
      submit: 'Confirmer la Réservation',
      submitting: 'Envoi en cours...',
      successTitle: 'Réservation Enregistrée !',
      successRef: 'Code de Référence :',
      successDesc: 'Merci ! Votre demande a bien été enregistrée. Un membre de notre équipe vous appellera très vite pour confirmer.',
      close: 'Fermer',
      bookAnother: 'Nouvelle Réservation'
    },
    destinations: {
      title: 'Top Destinations',
      subtitle: 'Souvenirs de Sentiers',
      explore: 'Souvenir',
      memoryTag: 'Souvenir',
      empty: 'Aucun souvenir de destination sélectionné pour le moment.'
    },
    services: {
      title1: 'Notre',
      title2: 'Service',
      randonnee: 'Randonnée Guidée',
      randonneeDesc: 'Guides certifiés, suivi GPS, logistique bivouac et transport vers les sentiers.',
      cta: 'Découvrir la Randonnée',
      badge: '100% Randonnée & Nature'
    },
    contact: {
      title1: 'Planifions Votre',
      title2: 'Prochaine Randonnée !',
      fullName: 'Nom complet',
      emailAddr: 'Adresse e-mail',
      special: 'Besoins particuliers',
      submit: 'Soumettre la demande'
    },
    modal: {
      teamExpert: 'Guide de Montagne',
      biography: 'Biographie',
      languages: '🗣️ Langues :',
      favDest: '📍 Sentier Favori :',
      philosophy: '💡 Philosophie :',
      philosophyVal: 'Ne laissez que vos empreintes, n\'emportez que des souvenirs.',
      achievements: 'Expérience Terrain',
      countriesVisited: 'Sommets & Treks Guidés',
      experience: 'Expérience',
      clientSatisfaction: 'Indice Sécurité',
      directContact: 'Coordonnées Directes',
      directContactDesc: 'Contactez directement ce guide pour toute question sur le niveau du parcours ou l\'équipement.',
      phoneLabel: 'Téléphone',
      emailLabel: 'E-mail',
      callNow: 'Appeler',
      sendEmail: 'Envoyer un e-mail',
      memoryBadge: 'Souvenir d\'Expédition',
      memoryStoryTitle: 'À propos de ce Souvenir',
      memoryHighlightsTitle: 'Fiche du Parcours',
      memoryElevation: 'Altitude Max',
      memoryDistance: 'Distance',
      memoryDifficulty: 'Difficulté',
      memoryDuration: 'Durée',
      memoryGalleryNote: 'Moments capturés lors de nos récentes sorties collectives — conservés en souvenirs.',
      itineraryTitle: 'Déroulement de la Sortie',
      serviceTagline: 'Notre expertise est exclusivement dédiée à la randonnée pédestre et aux expéditions en pleine nature.',
      randonneeModalTitle: 'Randonnée Guidée & Expéditions Nature',
      randonneeModalDesc: 'Nous sommes spécialisés uniquement dans la randonnée encadrée. Chaque sortie est accompagnée de guides certifiés avec trousse de secours, balises GPS et gestion bienveillante du rythme.',
      randonneePoint1Title: 'Guides Certifiés',
      randonneePoint1Desc: 'Encadrants formés à l\'orientation en montagne, lecture météo et sécurité de groupe.',
      randonneePoint2Title: 'Niveaux Adaptés',
      randonneePoint2Desc: 'Des boucles accessibles à Chréa aux crêtes exigeantes du Djurdjura et treks du Tassili.',
      randonneePoint3Title: 'Transport & Bivouac',
      randonneePoint3Desc: 'Navettes organisées jusqu\'au départ des sentiers, ravitaillements et campement complet.',
      randonneePoint4Title: 'Esprit de Groupe',
      randonneePoint4Desc: 'Groupes conviviaux pour partager levers de soleil et souvenirs inoubliables.',
      exploreProgramsBtn: 'Voir Nos Programmes',
      programOverview: 'Détails de l\'Expédition',
      includedTitle: 'Inclus dans ce Programme',
      incGuide: 'Guide de Montagne Certifié',
      incSafety: 'Suivi GPS & Trousse de Secours',
      incBriefing: 'Briefing Départ & Gestion du Rythme',
      incPhotos: 'Souvenirs Photo de Groupe Partagés',
      priceLabel: 'Tarif du Programme',
      perHiker: '/ randonneur',
      reserveSpotBtn: 'Réserver Ma Place',
      freeConfirmNote: 'Notre équipe vous appellera rapidement pour confirmer votre place.'
    },
    partners: {
      title: 'Nos Alliances & Partenaires',
      subtitle: 'Des partenariats solides avec des équipementiers outdoor, transporteurs 4x4 et refuges de montagne.',
      badge: 'PARTENAIRES OFFICIELS'
    }
  },
  ar: {
    nav: {
      logo: 'تريڤيلو',
      consult: 'تواصل معنا',
      meet: 'تعرّف',
      open: 'التفاصيل',
      explore: 'ذكرى'
    },
    hero: {
      title1: 'مغامرات الجبال',
      title2: 'بروح الطبيعة.',
      title3: 'رحلات مشي أصيلة.',
      subtitle: 'اكتشف القمم الشاهقة وغابات الأرز والأودية الساحرة برفقة مرشدين جبليين معتمدين، وتنظيم احترافي يضمن لك السلامة والمتعة.',
      exploreBtn: 'استكشف البرامج',
      travelers: 'مشارك'
    },
    team: {
      title1: 'فريق',
      title2: 'العمل',
      subtitle: 'مرشدون شغوفون لقيادة كل رحلة بأمان. اضغط على أي بطاقة لعرض بيانات التواصل.',
      member: {
        yassine: { role: 'القائد والمؤسس ومرشد جبلي أول', favDest: 'جرجرة، منطقة القبائل' },
        lina: { role: 'مخططة المسارات وخبيرة الطبيعة', favDest: 'الحظيرة الوطنية الشريعة' },
        amine: { role: 'مسؤول السلامة الجبلية والإنقاذ', favDest: 'قمة لالة خديجة' },
        sara: { role: 'رعاية المشاركين وتنظيم المخيمات', favDest: 'مضايق خراطة' },
        riad: { role: 'مدير اللوجستيات والبعثات الصحراوية', favDest: 'طاسيلي ناجر' }
      }
    },
    programs: {
      title1: 'برامجنا',
      title2: 'المميزة',
      reserveBtn: 'احجز الآن',
      reservedLabel: 'حجز',
      timeToTravel: 'نداء القمم',
      empty: 'لا توجد برامج مشي جبلي مفعلة حالياً.',
      viewAll: 'عرض الكل',
      backHome: 'العودة للرئيسية',
      allProgramsTitle: 'جميع برامج المشي الجبلي',
      allProgramsSubtitle: 'تصفح جميع الرحلات النشطة، قارن مستوى الصعوبة، واضغط على أي بطاقة لعرض التفاصيل والحجز.',
      searchPlaceholder: 'ابحث عن مسار أو وجهة...',
      filterAll: 'الكل',
      difficulty: {
        Easy: 'سهل',
        Moderate: 'متوسط',
        Challenging: 'صعب',
        Expert: 'احترافي'
      }
    },
    reservation: {
      title: 'احجز مكانك في الرحلة',
      subtitle: 'أدخل بياناتك أدناه وسيتواصل معك فريقنا هاتفياً لتأكيد مشاركتك وموعد الانطلاق.',
      fullName: 'الاسم الكامل',
      fullNamePlaceholder: 'مثال: أمين منصوري',
      phone: 'رقم الهاتف',
      phonePlaceholder: '+213 550 123 456',
      age: 'العمر',
      agePlaceholder: '26',
      gender: 'الجنس',
      male: 'ذكر',
      female: 'أنثى',
      situation: 'الحالة الاجتماعية',
      single: 'أعزب / عزباء',
      married: 'متزوج / متزوجة',
      notes: 'ملاحظات إضافية (اختياري)',
      notesPlaceholder: 'مستوى اللياقة أو نقطة الالتقاء...',
      submit: 'تأكيد الحجز',
      submitting: 'جاري الإرسال...',
      successTitle: 'تم استلام طلب الحجز بنجاح!',
      successRef: 'رمز الحجز:',
      successDesc: 'شكراً لك! تم تسجيل طلبك بنجاح، وسيتصل بك أحد أعضاء فريقنا قريباً لتأكيد الحجز.',
      close: 'إغلاق',
      bookAnother: 'حجز مكان آخر'
    },
    destinations: {
      title: 'أفضل الوجهات',
      subtitle: 'ذكريات المسارات',
      explore: 'ذكرى',
      memoryTag: 'ذكرى',
      empty: 'لم يتم تحديد أي ذكريات لوجهات بعد.'
    },
    services: {
      title1: 'خدماتنا',
      title2: 'للمشي الجبلي',
      randonnee: 'رحلات المشي الجبلي',
      randonneeDesc: 'مرشدون معتمدون، مسارات مؤمنة بـ GPS، وتنظيم كامل للمخيمات والنقل.',
      cta: 'اكتشف خدمة المشي الجبلي',
      badge: 'تخصص 100% في المشي الجبلي'
    },
    contact: {
      title1: 'لنخطط لمغامرتك',
      title2: 'القادمة!',
      fullName: 'الاسم الكامل',
      emailAddr: 'البريد الإلكتروني',
      special: 'متطلبات خاصة',
      submit: 'إرسال الطلب'
    },
    modal: {
      teamExpert: 'مرشد جبلي',
      biography: 'السيرة الذاتية',
      languages: '🗣️ اللغات:',
      favDest: '📍 المسار المفضل:',
      philosophy: '💡 فلسفة الرحلات:',
      philosophyVal: 'لا تترك إلا أثر خطواتك، ولا تأخذ معك إلا أجمل الذكريات.',
      achievements: 'الخبرة الميدانية',
      countriesVisited: 'القمم والمسارات المنجزة',
      experience: 'الخبرة',
      clientSatisfaction: 'سجل السلامة',
      directContact: 'معلومات الاتصال المباشر',
      directContactDesc: 'تواصل مباشرة مع المرشد للاستفسار عن صعوبة المسار أو التجهيزات المطلوبة.',
      phoneLabel: 'رقم الهاتف',
      emailLabel: 'البريد الإلكتروني',
      callNow: 'اتصال مباشر',
      sendEmail: 'إرسال بريد',
      memoryBadge: 'ذكرى استكشافية',
      memoryStoryTitle: 'عن هذه الذكرى',
      memoryHighlightsTitle: 'بطاقة المسار',
      memoryElevation: 'أقصى ارتفاع',
      memoryDistance: 'المسافة',
      memoryDifficulty: 'مستوى الصعوبة',
      memoryDuration: 'المدة',
      memoryGalleryNote: 'لقطات حقيقية من رحلاتنا الجماعية السابقة محفوظة كذكريات ملهمة.',
      itineraryTitle: 'برنامج المسار',
      serviceTagline: 'خبرتنا مكرسة بالكامل لرياضة المشي الجبلي والاستكشاف الطبيعي الأصيل.',
      randonneeModalTitle: 'خدمة المشي الجبلي والاستكشاف المؤطرة',
      randonneeModalDesc: 'نتخصص حصرياً في تنظيم رحلات المشي الجبلي (Randonnée). كل رحلة يشرف عليها مرشدون معتمدون مع حقيبة إسعافات، تتبع GPS، ونقل مريح.',
      randonneePoint1Title: 'مرشدون جبليون معتمدون',
      randonneePoint1Desc: 'فريق مدرب على الملاحة الجبلية، قراءة الطقس، وسلامة المجموعات.',
      randonneePoint2Title: 'مستويات صعوبة متنوعة',
      randonneePoint2Desc: 'من مسارات الغابات السهلة في الشريعة إلى قمم جرجرة وتحديات الطاسيلي.',
      randonneePoint3Title: 'النقل والمبيت الجبلي',
      randonneePoint3Desc: 'نقل منظم إلى نقاط الانطلاق ووجبات ومخيمات مجهزة للرحلات الطويلة.',
      randonneePoint4Title: 'روح الجماعة والطبيعة',
      randonneePoint4Desc: 'مجموعات ودودة تشارك لحظات الشروق وذكريات لا تُنسى في أحضان الطبيعة.',
      exploreProgramsBtn: 'تصفح برامجنا',
      programOverview: 'تفاصيل البرنامج',
      includedTitle: 'ما يشمله هذا البرنامج',
      incGuide: 'مرشد جبلي معتمد ومرافق',
      incSafety: 'تتبع GPS وحقيبة إسعافات أولية',
      incBriefing: 'توجيهات الانطلاق وتنظيم المسار',
      incPhotos: 'مشاركة صور وذكريات الرحلة',
      priceLabel: 'سعر المشاركة',
      perHiker: '/ مشارك',
      reserveSpotBtn: 'احجز مكانك الآن',
      freeConfirmNote: 'سيتصل بك فريقنا قريباً لتأكيد مشاركتك في الرحلة.'
    },
    partners: {
      title: 'تحالفاتنا وشركاؤنا',
      subtitle: 'شراكات موثوقة مع علامات التجهيز الجبلي، النقل الجبلي 4x4، والنُزل البيئية.',
      badge: 'الشركاء الرسميون'
    }
  }
};
