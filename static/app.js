// ===================================================================
// CHAT APPLICATION - CLIENT SCRIPT (app.js)
// Real-time Chat, WebRTC Calling, Screen Share, WhatsApp-Style Ticks
// ===================================================================

// ==================== DEFAULT ROOMS, LANGUAGES & EMOJIS ====================
const SUPPORTED_LANGUAGES = {
  en: { label: 'EN • English', name: 'English' },
  tr: { label: 'TR • Türkçe', name: 'Türkçe' },
  ar: { label: 'AR • العربية', name: 'العربية' },
  fa: { label: 'FA • فارسی', name: 'فارسی' },
  de: { label: 'DE • Deutsch', name: 'Deutsch' },
  fr: { label: 'FR • Français', name: 'Français' },
  zh: { label: 'ZH • 中文', name: '中文' },
  hi: { label: 'HI • हिन्दी', name: 'हिन्दी' },
  ku: { label: 'KU • Kurmancî', name: 'Kurmancî' },
  ckb: { label: 'CKB • سۆرانی', name: 'سۆرانی (Soranî)' },
  zza: { label: 'ZZA • Zazakî', name: 'Zazakî' },
  pt: { label: 'PT • Português', name: 'Português' },
  es: { label: 'ES • Español', name: 'Español' },
  ru: { label: 'RU • Русский', name: 'Русский' }
};
const RTL_LANGUAGES = new Set(['ar', 'fa', 'ckb']);

const I18N_DICT = {
  en: {
    lang_short: 'Language',
    login_title: 'Welcome to Chat',
    login_subtitle: 'Real-time chat, voice & video calls',
    login_username_label: 'Your Username & Unique ID',
    login_username_placeholder: 'e.g. Alex, Furkan, Maya...',
    login_id_hint: 'Every user gets a unique ID like #1042 so friends can easily find you.',
    login_color_label: 'Choose Avatar Color',
    login_start_btn: 'Start Chatting',
    nav_chats: 'Chats',
    nav_groups: 'Groups',
    nav_people: 'People',
    nav_radio: 'Radio',
    nav_spotify: 'Spotify',
    nav_create_room: 'New Room',
    nav_settings: 'Settings',
    search_placeholder: 'Search chats or people...',
    add_status: 'Add Status',
    voice_join: 'Join Voice',
    voice_leave: 'Leave',
    voice_empty: 'No one in voice yet, be the first!',
    voice_channel_prefix: 'Voice Channel',
    people_unit: 'people',
    rooms_groups: 'Rooms & Groups',
    online_people: 'Online People',
    notif_banner_text: 'Enable notifications for instant alerts on messages and calls.',
    notif_enable_btn: 'Enable Alerts',
    search_in_chat: 'Search messages in this chat...',
    type_message: 'Type a message...',
    tool_poll: 'Create Poll',
    tool_poll_sub: 'Start a vote in the room',
    tool_games: 'Mini Games',
    tool_games_sub: 'Tic-Tac-Toe, RPS, Word Game',
    tool_watch: 'Watch Together',
    tool_watch_sub: 'Synchronized YouTube',
    tool_radio: 'Live Radio',
    tool_radio_sub: 'Music & radio stations',
    tool_gif: 'Send GIF',
    tool_gif_sub: 'Fun animations',
    tool_location: 'Share Location',
    tool_location_sub: 'Send your current location',
    shared_media: 'Shared Media',
    pinned_messages: 'Pinned Messages',
    about: 'About',
    no_media: 'No media shared yet',
    no_pinned: 'No pinned message',
    mob_home: 'Home',
    mob_groups: 'Groups',
    mob_radio: 'Radio',
    mob_search: 'Search',
    mob_profile: 'Profile',
    profile_modal_title: 'Profile & Status',
    save_profile_btn: 'Save Profile',
    radio_modal_title: 'Live Radio Stations',
    theme_modal_title: 'Theme & Settings',
    theme_modal_sub: 'Choose the look for your chat experience:',
    wallpaper_label: 'Chat Wallpaper',
    language_label: 'Language',
    change_lang_btn: 'Change Language',
    create_room_title: 'Create Private Room',
    create_room_icon: 'Room Icon',
    create_room_name: 'Room Name',
    create_room_desc: 'Description (Optional)',
    create_room_pw: 'Password (Optional — empty for public)',
    create_room_btn: 'Create Room',
    online: 'Online',
    offline: 'Offline',
    no_online_friends: 'No other friends online right now.',
    welcome_empty_chat: 'No messages yet. Be the first to say hello!',
    action_call: 'Call',
    action_video: 'Video',
    action_profile: 'Profile',
    action_voice: 'Voice',
    action_watch: 'Watch',
    action_search: 'Search',
    confirm_logout: 'Are you sure you want to log out?'
  },
  tr: {
    lang_short: 'Dil',
    login_title: "Chat'e Hoş Geldiniz",
    login_subtitle: 'WhatsApp & Telegram tarzı gerçek zamanlı sohbet',
    login_username_label: 'Kullanıcı Adınız & Benzersiz ID',
    login_username_placeholder: 'Örn: Ahmet, Furkan, Zeynep...',
    login_id_hint: "Her kullanıcının #1042 gibi benzersiz bir ID'si olur. Arkadaşlarınız sizi adınızla veya ID'nizle bulabilir.",
    login_color_label: 'Avatar Rengi Seçin',
    login_start_btn: 'Sohbete Başla',
    nav_chats: 'Sohbetler',
    nav_groups: 'Gruplar',
    nav_people: 'Kişiler',
    nav_radio: 'Radyo',
    nav_spotify: 'Spotify',
    nav_create_room: 'Oda Kur',
    nav_settings: 'Ayarlar',
    search_placeholder: 'Sohbet veya kişi ara...',
    add_status: 'Durum Ekle',
    voice_join: 'Sesliye Katıl',
    voice_leave: 'Ayrıl',
    voice_empty: 'Sesli odada kimse yok, ilk sen katıl!',
    voice_channel_prefix: 'Sesli Kanal',
    people_unit: 'kişi',
    rooms_groups: 'Odalar & Gruplar',
    online_people: 'Arkadaşlarım',
    notif_banner_text: 'Mesaj ve aramalarda anında ses ve bildirim almak için izin verin.',
    notif_enable_btn: 'Bildirimleri Aç',
    search_in_chat: 'Bu sohbette mesaj ara...',
    type_message: 'Mesaj yazın...',
    tool_poll: 'Anket Oluştur',
    tool_poll_sub: 'Odada oylama başlat',
    tool_games: 'Mini Oyun Başlat',
    tool_games_sub: 'XOX, Taş-Kağıt-Makas, Kelime',
    tool_watch: 'Birlikte İzle',
    tool_watch_sub: 'Senkronize YouTube izle',
    tool_radio: 'Canlı Radyo',
    tool_radio_sub: 'Müzik ve radyo istasyonları',
    tool_gif: 'GIF Gönder',
    tool_gif_sub: 'Eğlenceli animasyonlar',
    tool_location: 'Konum Paylaş',
    tool_location_sub: 'Mevcut konumunu gönder',
    shared_media: 'Paylaşılan Medyalar',
    pinned_messages: 'Sabitlenen Mesajlar',
    about: 'Hakkında',
    no_media: 'Henüz medya paylaşılmadı',
    no_pinned: 'Sabitlenmiş mesaj yok',
    mob_home: 'Ana Sayfa',
    mob_groups: 'Gruplar',
    mob_radio: 'Radyo',
    mob_search: 'Ara',
    mob_profile: 'Profil',
    profile_modal_title: 'Profil & Durum',
    save_profile_btn: 'Profili Kaydet',
    radio_modal_title: 'Canlı Radyo İstasyonları',
    theme_modal_title: 'Tema & Ayarlar',
    theme_modal_sub: 'Sohbet ekranın için istediğin görünümü seç:',
    wallpaper_label: 'Sohbet Arka Planı',
    language_label: 'Dil / Language',
    change_lang_btn: 'Dili Değiştir',
    create_room_title: 'Özel Oda Oluştur',
    create_room_icon: 'Oda İkonu Seç',
    create_room_name: 'Oda Adı',
    create_room_desc: 'Açıklama (İsteğe bağlı)',
    create_room_pw: 'Oda Şifresi (İsteğe bağlı — Boş bırakırsan herkese açık)',
    create_room_btn: 'Odayı Oluştur',
    online: 'Çevrimiçi',
    offline: 'Çevrimdışı',
    no_online_friends: 'Şu anda çevrimiçi başka arkadaşınız yok.',
    welcome_empty_chat: 'Henüz mesaj yok. İlk mesajı siz gönderin!',
    action_call: 'Ara',
    action_video: 'Görüntülü',
    action_profile: 'Profil',
    action_voice: 'Sesli',
    action_watch: 'İzle',
    action_search: 'Ara',
    confirm_logout: 'Çıkış yapmak istediğinize emin misiniz?'
  },
  ar: {
    lang_short: 'اللغة',
    login_title: 'مرحبًا بك في الدردشة',
    login_subtitle: 'دردشة فورية ومكالمات صوتية ومرئية',
    login_username_label: 'اسم المستخدم والمعرف الفريد',
    login_username_placeholder: 'مثال: أحمد، زينب...',
    login_id_hint: 'يحصل كل مستخدم على رقم مثل #1042 ليجدك أصدقاؤك بسهولة.',
    login_color_label: 'اختر لون الصورة',
    login_start_btn: 'ابدأ الدردشة',
    nav_chats: 'المحادثات',
    nav_groups: 'المجموعات',
    nav_people: 'الأشخاص',
    nav_radio: 'الراديو',
    nav_spotify: 'سبوتيفاي',
    nav_create_room: 'إنشاء غرفة',
    nav_settings: 'الإعدادات',
    search_placeholder: 'ابحث عن محادثة أو شخص...',
    add_status: 'أضف حالة',
    voice_join: 'انضم للصوت',
    voice_leave: 'مغادرة',
    voice_empty: 'لا يوجد أحد في القناة الصوتية الآن!',
    voice_channel_prefix: 'قناة صوتية',
    people_unit: 'أشخاص',
    rooms_groups: 'الغرف والمجموعات',
    online_people: 'المتصلون الآن',
    notif_banner_text: 'فعّل الإشعارات لاستلام تنبيهات الرسائل والمكالمات فورًا.',
    notif_enable_btn: 'تفعيل الإشعارات',
    search_in_chat: 'ابحث في هذه المحادثة...',
    type_message: 'اكتب رسالة...',
    tool_poll: 'إنشاء تصويت',
    tool_poll_sub: 'ابدأ تصويتًا في الغرفة',
    tool_games: 'ألعاب مصغرة',
    tool_games_sub: 'XOX، حجر ورقة مقص، كلمة',
    tool_watch: 'مشاهدة معًا',
    tool_watch_sub: 'يوتيوب متزامن',
    tool_radio: 'راديو مباشر',
    tool_radio_sub: 'محطات الموسيقى والراديو',
    tool_gif: 'إرسال GIF',
    tool_gif_sub: 'صور متحركة ممتعة',
    tool_location: 'مشاركة الموقع',
    tool_location_sub: 'أرسل موقعك الحالي',
    shared_media: 'الوسائط المشتركة',
    pinned_messages: 'الرسائل المثبتة',
    about: 'حول',
    no_media: 'لا توجد وسائط بعد',
    no_pinned: 'لا توجد رسالة مثبتة',
    mob_home: 'الرئيسية',
    mob_groups: 'المجموعات',
    mob_radio: 'راديو',
    mob_search: 'بحث',
    mob_profile: 'الملف',
    profile_modal_title: 'الملف الشخصي والحالة',
    save_profile_btn: 'حفظ الملف',
    radio_modal_title: 'محطات الراديو المباشرة',
    theme_modal_title: 'المظهر والإعدادات',
    theme_modal_sub: 'اختر مظهر شاشة الدردشة:',
    wallpaper_label: 'خلفية الدردشة',
    language_label: 'اللغة',
    change_lang_btn: 'تغيير اللغة',
    create_room_title: 'إنشاء غرفة خاصة',
    create_room_icon: 'أيقونة الغرفة',
    create_room_name: 'اسم الغرفة',
    create_room_desc: 'الوصف (اختياري)',
    create_room_pw: 'كلمة المرور (اختياري)',
    create_room_btn: 'إنشاء الغرفة',
    online: 'متصل',
    offline: 'غير متصل',
    no_online_friends: 'لا يوجد أصدقاء متصلون حاليًا.',
    welcome_empty_chat: 'لا توجد رسائل بعد. أرسل أول رسالة!',
    action_call: 'اتصال',
    action_video: 'فيديو',
    action_profile: 'الملف',
    action_voice: 'صوتي',
    action_watch: 'مشاهدة',
    action_search: 'بحث',
    confirm_logout: 'هل أنت متأكد من تسجيل الخروج؟'
  },
  fa: {
    lang_short: 'زبان',
    login_title: 'به گفتگو خوش آمدید',
    login_subtitle: 'چت زنده، تماس صوتی و تصویری',
    login_username_label: 'نام کاربری و شناسه یکتا',
    login_username_placeholder: 'مثال: علی، سارا...',
    login_id_hint: 'هر کاربر یک شناسه مثل #1042 دریافت می‌کند.',
    login_color_label: 'رنگ آواتار را انتخاب کنید',
    login_start_btn: 'شروع گفتگو',
    nav_chats: 'گفتگوها',
    nav_groups: 'گروه‌ها',
    nav_people: 'افراد',
    nav_radio: 'رادیو',
    nav_spotify: 'اسپاتیفای',
    nav_create_room: 'ساخت اتاق',
    nav_settings: 'تنظیمات',
    search_placeholder: 'جستجوی گفتگو یا کاربر...',
    add_status: 'افزودن وضعیت',
    voice_join: 'ورود به صدا',
    voice_leave: 'خروج',
    voice_empty: 'هنوز کسی در کانال صوتی نیست!',
    voice_channel_prefix: 'کانال صوتی',
    people_unit: 'نفر',
    rooms_groups: 'اتاق‌ها و گروه‌ها',
    online_people: 'افراد آنلاین',
    notif_banner_text: 'برای دریافت فوری اعلان پیام و تماس اجازه دهید.',
    notif_enable_btn: 'فعال‌سازی اعلان‌ها',
    search_in_chat: 'جستجو در پیام‌های این گفتگو...',
    type_message: 'پیامی بنویسید...',
    tool_poll: 'ایجاد نظرسنجی',
    tool_poll_sub: 'شروع رأی‌گیری در اتاق',
    tool_games: 'بازی‌های کوتاه',
    tool_games_sub: 'دوز، سنگ کاغذ قیچی، کلمه',
    tool_watch: 'تماشای همزمان',
    tool_watch_sub: 'یوتیوب همگام',
    tool_radio: 'رادیو زنده',
    tool_radio_sub: 'ایستگاه‌های موسیقی و رادیو',
    tool_gif: 'ارسال گیف',
    tool_gif_sub: 'انیمیشن‌های سرگرم‌کننده',
    tool_location: 'اشتراک مکان',
    tool_location_sub: 'ارسال موقعیت فعلی شما',
    shared_media: 'رسانه‌های مشترک',
    pinned_messages: 'پیام‌های سنجاق‌شده',
    about: 'درباره',
    no_media: 'هنوز رسانه‌ای به اشتراک گذاشته نشده',
    no_pinned: 'پیام سنجاق‌شده‌ای نیست',
    mob_home: 'خانه',
    mob_groups: 'گروه‌ها',
    mob_radio: 'رادیو',
    mob_search: 'جستجو',
    mob_profile: 'پروفایل',
    profile_modal_title: 'پروفایل و وضعیت',
    save_profile_btn: 'ذخیره پروفایل',
    radio_modal_title: 'ایستگاه‌های رادیو زنده',
    theme_modal_title: 'پوسته و تنظیمات',
    theme_modal_sub: 'ظاهر صفحه گفتگوی خود را انتخاب کنید:',
    wallpaper_label: 'پس‌زمینه گفتگو',
    language_label: 'زبان / Language',
    change_lang_btn: 'تغییر زبان',
    create_room_title: 'ساخت اتاق خصوصی',
    create_room_icon: 'آیکون اتاق',
    create_room_name: 'نام اتاق',
    create_room_desc: 'توضیحات (اختیاری)',
    create_room_pw: 'رمز اتاق (اختیاری)',
    create_room_btn: 'ساخت اتاق',
    online: 'آنلاین',
    offline: 'آفلاین',
    no_online_friends: 'در حال حاضر دوست دیگری آنلاین نیست.',
    welcome_empty_chat: 'هنوز پیامی نیست. اولین پیام را بفرستید!',
    action_call: 'تماس',
    action_video: 'ویدیو',
    action_profile: 'پروفایل',
    action_voice: 'صوتی',
    action_watch: 'تماشا',
    action_search: 'جستجو',
    confirm_logout: 'آیا مطمئن هستید که می‌خواهید خارج شوید؟'
  },
  de: {
    lang_short: 'Sprache',
    login_title: 'Willkommen im Chat',
    login_subtitle: 'Echtzeit-Chat, Sprach- & Videoanrufe',
    login_username_label: 'Benutzername & eindeutige ID',
    login_username_placeholder: 'z.B. Max, Furkan, Anna...',
    login_id_hint: 'Jeder Nutzer erhält eine ID wie #1042.',
    login_color_label: 'Avatar-Farbe wählen',
    login_start_btn: 'Chat starten',
    nav_chats: 'Chats',
    nav_groups: 'Gruppen',
    nav_people: 'Personen',
    nav_radio: 'Radio',
    nav_spotify: 'Spotify',
    nav_create_room: 'Neuer Raum',
    nav_settings: 'Einstellungen',
    search_placeholder: 'Chats oder Personen suchen...',
    add_status: 'Status',
    voice_join: 'Beitreten',
    voice_leave: 'Verlassen',
    voice_empty: 'Noch niemand im Sprachkanal!',
    voice_channel_prefix: 'Sprachkanal',
    people_unit: 'Pers.',
    rooms_groups: 'Räume & Gruppen',
    online_people: 'Online',
    notif_banner_text: 'Benachrichtigungen für Nachrichten und Anrufe aktivieren.',
    notif_enable_btn: 'Aktivieren',
    search_in_chat: 'Nachrichten suchen...',
    type_message: 'Nachricht schreiben...',
    tool_poll: 'Umfrage erstellen',
    tool_poll_sub: 'Abstimmung im Raum starten',
    tool_games: 'Minispiele',
    tool_games_sub: 'Tic-Tac-Toe, Schere-Stein-Papier',
    tool_watch: 'Zusammen schauen',
    tool_watch_sub: 'Synchrones YouTube',
    tool_radio: 'Live-Radio',
    tool_radio_sub: 'Musik- & Radiosender',
    tool_gif: 'GIF senden',
    tool_gif_sub: 'Lustige Animationen',
    tool_location: 'Standort teilen',
    tool_location_sub: 'Aktuellen Standort senden',
    shared_media: 'Geteilte Medien',
    pinned_messages: 'Angepinnte Nachrichten',
    about: 'Info',
    no_media: 'Noch keine Medien geteilt',
    no_pinned: 'Keine angepinnte Nachricht',
    mob_home: 'Start',
    mob_groups: 'Gruppen',
    mob_radio: 'Radio',
    mob_search: 'Suche',
    mob_profile: 'Profil',
    profile_modal_title: 'Profil & Status',
    save_profile_btn: 'Profil speichern',
    radio_modal_title: 'Live-Radiosender',
    theme_modal_title: 'Design & Einstellungen',
    theme_modal_sub: 'Wähle das Erscheinungsbild:',
    wallpaper_label: 'Chat-Hintergrund',
    language_label: 'Sprache',
    change_lang_btn: 'Sprache ändern',
    create_room_title: 'Privaten Raum erstellen',
    create_room_icon: 'Raum-Symbol',
    create_room_name: 'Raumname',
    create_room_desc: 'Beschreibung (Optional)',
    create_room_pw: 'Passwort (Optional)',
    create_room_btn: 'Raum erstellen',
    online: 'Online',
    offline: 'Offline',
    no_online_friends: 'Derzeit keine anderen Freunde online.',
    welcome_empty_chat: 'Noch keine Nachrichten. Schreib die erste!',
    action_call: 'Anrufen',
    action_video: 'Video',
    action_profile: 'Profil',
    action_voice: 'Sprache',
    action_watch: 'Schauen',
    action_search: 'Suchen',
    confirm_logout: 'Möchtest du dich wirklich abmelden?'
  },
  fr: {
    lang_short: 'Langue',
    login_title: 'Bienvenue sur Chat',
    login_subtitle: 'Messagerie instantanée, audio et vidéo',
    login_username_label: 'Nom d’utilisateur & ID unique',
    login_username_placeholder: 'Ex: Lucas, Furkan, Emma...',
    login_id_hint: 'Chaque utilisateur reçoit un ID unique comme #1042.',
    login_color_label: 'Couleur de l’avatar',
    login_start_btn: 'Commencer',
    nav_chats: 'Discussions',
    nav_groups: 'Groupes',
    nav_people: 'Contacts',
    nav_radio: 'Radio',
    nav_spotify: 'Spotify',
    nav_create_room: 'Créer salon',
    nav_settings: 'Paramètres',
    search_placeholder: 'Rechercher discussions ou amis...',
    add_status: 'Statut',
    voice_join: 'Rejoindre',
    voice_leave: 'Quitter',
    voice_empty: 'Personne en vocal pour le moment !',
    voice_channel_prefix: 'Salon vocal',
    people_unit: 'pers.',
    rooms_groups: 'Salons & Groupes',
    online_people: 'En ligne',
    notif_banner_text: 'Activez les notifications pour ne manquer aucun message.',
    notif_enable_btn: 'Activer',
    search_in_chat: 'Rechercher dans ce chat...',
    type_message: 'Écrivez un message...',
    tool_poll: 'Créer un sondage',
    tool_poll_sub: 'Lancer un vote dans le salon',
    tool_games: 'Mini-jeux',
    tool_games_sub: 'Morpion, Pierre-Feuille-Ciseaux',
    tool_watch: 'Regarder ensemble',
    tool_watch_sub: 'YouTube synchronisé',
    tool_radio: 'Radio en direct',
    tool_radio_sub: 'Stations de musique',
    tool_gif: 'Envoyer un GIF',
    tool_gif_sub: 'Animations amusantes',
    tool_location: 'Partager position',
    tool_location_sub: 'Envoyer votre position actuelle',
    shared_media: 'Médias partagés',
    pinned_messages: 'Messages épinglés',
    about: 'À propos',
    no_media: 'Aucun média partagé',
    no_pinned: 'Aucun message épinglé',
    mob_home: 'Accueil',
    mob_groups: 'Groupes',
    mob_radio: 'Radio',
    mob_search: 'Chercher',
    mob_profile: 'Profil',
    profile_modal_title: 'Profil & Statut',
    save_profile_btn: 'Enregistrer',
    radio_modal_title: 'Stations de Radio',
    theme_modal_title: 'Thème & Paramètres',
    theme_modal_sub: 'Choisissez l’apparence du chat :',
    wallpaper_label: 'Fond d’écran',
    language_label: 'Langue',
    change_lang_btn: 'Changer de langue',
    create_room_title: 'Créer un salon privé',
    create_room_icon: 'Icône du salon',
    create_room_name: 'Nom du salon',
    create_room_desc: 'Description (Optionnel)',
    create_room_pw: 'Mot de passe (Optionnel)',
    create_room_btn: 'Créer le salon',
    online: 'En ligne',
    offline: 'Hors ligne',
    no_online_friends: 'Aucun autre ami en ligne.',
    welcome_empty_chat: 'Aucun message. Envoyez le premier !',
    action_call: 'Appeler',
    action_video: 'Vidéo',
    action_profile: 'Profil',
    action_voice: 'Vocal',
    action_watch: 'Regarder',
    action_search: 'Chercher',
    confirm_logout: 'Voulez-vous vraiment vous déconnecter ?'
  },
  zh: {
    lang_short: '语言',
    login_title: '欢迎来到聊天室',
    login_subtitle: '实时聊天、语音和视频通话',
    login_username_label: '用户名与专属 ID',
    login_username_placeholder: '例如：小明、Furkan...',
    login_id_hint: '每位用户都会获得如 #1042 的专属 ID。',
    login_color_label: '选择头像颜色',
    login_start_btn: '开始聊天',
    nav_chats: '聊天',
    nav_groups: '群组',
    nav_people: '联系人',
    nav_radio: '电台',
    nav_spotify: 'Spotify',
    nav_create_room: '创建房间',
    nav_settings: '设置',
    search_placeholder: '搜索聊天或联系人...',
    add_status: '添加状态',
    voice_join: '加入语音',
    voice_leave: '离开',
    voice_empty: '语音频道暂无成员，快来加入！',
    voice_channel_prefix: '语音频道',
    people_unit: '人',
    rooms_groups: '房间与群组',
    online_people: '在线好友',
    notif_banner_text: '开启通知以接收实时消息和来电提醒。',
    notif_enable_btn: '开启通知',
    search_in_chat: '搜索聊天记录...',
    type_message: '输入消息...',
    tool_poll: '发起投票',
    tool_poll_sub: '在房间创建投票',
    tool_games: '小游戏',
    tool_games_sub: '井字棋、猜拳、猜词',
    tool_watch: '一起看视频',
    tool_watch_sub: '同步观看 YouTube',
    tool_radio: '在线电台',
    tool_radio_sub: '音乐与电台频道',
    tool_gif: '发送 GIF',
    tool_gif_sub: '趣味动图',
    tool_location: '分享位置',
    tool_location_sub: '发送当前位置',
    shared_media: '共享媒体',
    pinned_messages: '置顶消息',
    about: '关于',
    no_media: '暂无共享媒体',
    no_pinned: '暂无置顶消息',
    mob_home: '主页',
    mob_groups: '群组',
    mob_radio: '电台',
    mob_search: '搜索',
    mob_profile: '个人',
    profile_modal_title: '个人资料与状态',
    save_profile_btn: '保存资料',
    radio_modal_title: '在线电台频道',
    theme_modal_title: '主题与设置',
    theme_modal_sub: '选择聊天界面外观：',
    wallpaper_label: '聊天壁纸',
    language_label: '语言 / Language',
    change_lang_btn: '切换语言',
    create_room_title: '创建私密房间',
    create_room_icon: '房间图标',
    create_room_name: '房间名称',
    create_room_desc: '简介（可选）',
    create_room_pw: '房间密码（可选）',
    create_room_btn: '创建房间',
    online: '在线',
    offline: '离线',
    no_online_friends: '当前没有其他在线好友。',
    welcome_empty_chat: '暂无消息，发送第一条消息吧！',
    action_call: '语音',
    action_video: '视频',
    action_profile: '资料',
    action_voice: '语音频道',
    action_watch: '一起看',
    action_search: '搜索',
    confirm_logout: '确定要退出登录吗？'
  },
  hi: {
    lang_short: 'भाषा',
    login_title: 'चैट में आपका स्वागत है',
    login_subtitle: 'रियल-टाइम चैट, वॉयस और वीडियो कॉल',
    login_username_label: 'उपयोगकर्ता नाम और ID',
    login_username_placeholder: 'उदा: आरव, Furkan...',
    login_id_hint: 'प्रत्येक उपयोगकर्ता को #1042 जैसा एक विशिष्ट ID मिलता है।',
    login_color_label: 'अवतार का रंग चुनें',
    login_start_btn: 'चैट शुरू करें',
    nav_chats: 'चैट्स',
    nav_groups: 'ग्रुप्स',
    nav_people: 'लोग',
    nav_radio: 'रेडियो',
    nav_spotify: 'स्पॉटीफाई',
    nav_create_room: 'नया रूम',
    nav_settings: 'सेटिंग्स',
    search_placeholder: 'चैट या व्यक्ति खोजें...',
    add_status: 'स्टेटस जोड़ें',
    voice_join: 'वॉयस से जुड़ें',
    voice_leave: 'छोड़ें',
    voice_empty: 'वॉयस चैनल में अभी कोई नहीं है!',
    voice_channel_prefix: 'वॉयस चैनल',
    people_unit: 'लोग',
    rooms_groups: 'रूम्स और ग्रुप्स',
    online_people: 'ऑनलाइन लोग',
    notif_banner_text: 'संदेशों और कॉल के तुरंत अलर्ट के लिए अनुमति दें।',
    notif_enable_btn: 'सूचनाएं चालू करें',
    search_in_chat: 'इस चैट में संदेश खोजें...',
    type_message: 'संदेश लिखें...',
    tool_poll: 'पोल बनाएं',
    tool_poll_sub: 'रूम में वोटिंग शुरू करें',
    tool_games: 'मिनी गेम्स',
    tool_games_sub: 'XOX, रॉक-पेपर-सिज़र्स, वर्ड',
    tool_watch: 'साथ देखें',
    tool_watch_sub: 'सिंक्रोनाइज़्ड यूट्यूब',
    tool_radio: 'लाइव रेडियो',
    tool_radio_sub: 'संगीत और रेडियो स्टेशन',
    tool_gif: 'GIF भेजें',
    tool_gif_sub: 'मजेदार एनिमेशन',
    tool_location: 'लोकेशन साझा करें',
    tool_location_sub: 'अपना वर्तमान स्थान भेजें',
    shared_media: 'साझा मीडिया',
    pinned_messages: 'पिन किए गए संदेश',
    about: 'जानकारी',
    no_media: 'अभी कोई मीडिया नहीं है',
    no_pinned: 'कोई पिन संदेश नहीं',
    mob_home: 'होम',
    mob_groups: 'ग्रुप्स',
    mob_radio: 'रेडियो',
    mob_search: 'खोजें',
    mob_profile: 'प्रोफ़ाइल',
    profile_modal_title: 'प्रोफ़ाइल और स्टेटस',
    save_profile_btn: 'प्रोफ़ाइल सहेजें',
    radio_modal_title: 'लाइव रेडियो स्टेशन',
    theme_modal_title: 'थीम और सेटिंग्स',
    theme_modal_sub: 'अपनी चैट के लिए थीम चुनें:',
    wallpaper_label: 'चैट वॉलपेपर',
    language_label: 'भाषा / Language',
    change_lang_btn: 'भाषा बदलें',
    create_room_title: 'प्राइवेट रूम बनाएं',
    create_room_icon: 'रूम आइकन',
    create_room_name: 'रूम का नाम',
    create_room_desc: 'विवरण (वैकल्पिक)',
    create_room_pw: 'रूम पासवर्ड (वैकल्पिक)',
    create_room_btn: 'रूम बनाएं',
    online: 'ऑनलाइन',
    offline: 'ऑफ़लाइन',
    no_online_friends: 'अभी कोई अन्य मित्र ऑनलाइन नहीं है।',
    welcome_empty_chat: 'अभी कोई संदेश नहीं है। पहला संदेश भेजें!',
    action_call: 'कॉल',
    action_video: 'वीडियो',
    action_profile: 'प्रोफ़ाइल',
    action_voice: 'वॉयस',
    action_watch: 'देखें',
    action_search: 'खोजें',
    confirm_logout: 'क्या आप वाकई लॉग आउट करना चाहते हैं?'
  },
  ku: {
    lang_short: 'Ziman',
    login_title: 'Bi xêr hatî Chatê',
    login_subtitle: 'Axaftina zindî, banga deng û vîdyoyê',
    login_username_label: 'Navê Bikarhêner & ID',
    login_username_placeholder: 'Mînak: Baran, Furkan, Zîlan...',
    login_id_hint: 'Her bikarhêner ID-yek mîna #1042 digire da ku hevalên te te bibînin.',
    login_color_label: 'Rengê Avatar Hilbijêre',
    login_start_btn: 'Dest bi Chatê Bike',
    nav_chats: 'Axaftin',
    nav_groups: 'Kom',
    nav_people: 'Kes',
    nav_radio: 'Radyo',
    nav_spotify: 'Spotify',
    nav_create_room: 'Ode Veke',
    nav_settings: 'Mîheng',
    search_placeholder: 'Li axaftin an kesan bigere...',
    add_status: 'Rewş Zêde',
    voice_join: 'Bikeve Dengê',
    voice_leave: 'Derkeve',
    voice_empty: 'Kes di odeya dengî de nîne, yekem bibe!',
    voice_channel_prefix: 'Kanala Dengî',
    people_unit: 'kes',
    rooms_groups: 'Ode & Kom',
    online_people: 'Kesên Girêdayî',
    notif_banner_text: 'Ji bo agahdariya peyam û bangan destûr bide.',
    notif_enable_btn: 'Agahdariyan Veke',
    search_in_chat: 'Di vê axaftinê de bigere...',
    type_message: 'Peyamekê binivîse...',
    tool_poll: 'Anket Çêbike',
    tool_poll_sub: 'Di odeyê de dengdan dest pê bike',
    tool_games: 'Lîstikên Biçûk',
    tool_games_sub: 'XOX, Kevir-Kaxez-Meqes, Peyv',
    tool_watch: 'Bi Hev Re Temaşe',
    tool_watch_sub: 'YouTube bi hev re',
    tool_radio: 'Radyoya Zindî',
    tool_radio_sub: 'Îstasyonên muzîkê',
    tool_gif: 'GIF Bişîne',
    tool_gif_sub: 'Anîmasyonên kêfxweş',
    tool_location: 'Cîh Parve Bike',
    tool_location_sub: 'Cîhê xwe yê niha bişîne',
    shared_media: 'Medyayên Parvekirî',
    pinned_messages: 'Peyamên Sabîtkirî',
    about: 'Derbarê',
    no_media: 'Hêj medya nehatiye parvekirin',
    no_pinned: 'Peyama sabîtkirî nîne',
    mob_home: 'Sereke',
    mob_groups: 'Kom',
    mob_radio: 'Radyo',
    mob_search: 'Lêgerîn',
    mob_profile: 'Profîl',
    profile_modal_title: 'Profîl & Rewş',
    save_profile_btn: 'Profîlê Tomar Bike',
    radio_modal_title: 'Îstasyonên Radyoyê',
    theme_modal_title: 'Tema & Mîheng',
    theme_modal_sub: 'Dîmena chatê hilbijêre:',
    wallpaper_label: 'Rûerdê Chatê',
    language_label: 'Ziman / Language',
    change_lang_btn: 'Ziman Biguherîne',
    create_room_title: 'Odeya Taybet Veke',
    create_room_icon: 'Îkona Odeyê',
    create_room_name: 'Navê Odeyê',
    create_room_desc: 'Danasîn (Vebijarkî)',
    create_room_pw: 'Şîfreya Odeyê (Vebijarkî)',
    create_room_btn: 'Odeyê Çêbike',
    online: 'Girêdayî',
    offline: 'Ne girêdayî',
    no_online_friends: 'Niha hevalên din ne girêdayî ne.',
    welcome_empty_chat: 'Hêj peyam nîne. Peyama yekem bişîne!',
    action_call: 'Bang',
    action_video: 'Vîdyo',
    action_profile: 'Profîl',
    action_voice: 'Dengî',
    action_watch: 'Temaşe',
    action_search: 'Lêgerîn',
    confirm_logout: 'Tu piştrast î ku dixwazî derkevî?'
  },
  ckb: {
    lang_short: 'زمان',
    login_title: 'بەخێربێیت بۆ Chat',
    login_subtitle: 'گفتوگۆی ڕاستەوخۆ، پەیوەندی دەنگی و ڤیدیۆیی',
    login_username_label: 'ناوی بەکارهێنەر و ناسنامە',
    login_username_placeholder: 'نموونە: ئاراس، فەرهاد، هێرۆ...',
    login_id_hint: 'هەر بەکارهێنەرێک ناسنامەیەکی وەک #1042 وەردەگرێت تا هاوڕێکانت بدۆزنەوە.',
    login_color_label: 'ڕەنگی ئەڤاتار هەڵبژێرە',
    login_start_btn: 'دەست پێبکە بە گفتوگۆ',
    nav_chats: 'گفتوگۆکان',
    nav_groups: 'گرووپەکان',
    nav_people: 'کەسەکان',
    nav_radio: 'ڕادیۆ',
    nav_spotify: 'Spotify',
    nav_create_room: 'ژووری نوێ',
    nav_settings: 'ڕێکخستنەکان',
    search_placeholder: 'گەڕان لە گفتوگۆ یان کەسەکان...',
    add_status: 'دۆخ زیادبکە',
    voice_join: 'بچۆرە ناو دەنگ',
    voice_leave: 'دەرچوون',
    voice_empty: 'هێشتا کەس لە ژووری دەنگی نییە، یەکەم کەس بە!',
    voice_channel_prefix: 'کەناڵی دەنگی',
    people_unit: 'کەس',
    rooms_groups: 'ژوور و گرووپەکان',
    online_people: 'کەسانی سەرهێڵ',
    notif_banner_text: 'ئاگادارکردنەوەکان چالاک بکە بۆ پەیام و پەیوەندییەکان.',
    notif_enable_btn: 'ئاگادارکردنەوەکان بکەرەوە',
    search_in_chat: 'گەڕان لەم گفتوگۆیەدا...',
    type_message: 'پەیامێک بنووسە...',
    tool_poll: 'ڕاپرسی دروست بکە',
    tool_poll_sub: 'دەنگدان لە ژوورەکە دەست پێبکە',
    tool_games: 'یارییە بچووکەکان',
    tool_games_sub: 'XOX، بەرد-کاغەز-مەقەست، وشە',
    tool_watch: 'پێکەوە سەیرکردن',
    tool_watch_sub: 'YouTubeی هاوکاتکراو',
    tool_radio: 'ڕادیۆی ڕاستەوخۆ',
    tool_radio_sub: 'وێستگەکانی مۆسیقا',
    tool_gif: 'ناردنی GIF',
    tool_gif_sub: 'وێنەی جوڵاو',
    tool_location: 'هاوبەشکردنی شوێن',
    tool_location_sub: 'شوێنی ئێستات بنێرە',
    shared_media: 'میدیای هاوبەشکراو',
    pinned_messages: 'پەیامە جێگیرکراوەکان',
    about: 'دەربارە',
    no_media: 'هێشتا هیچ میدیایەک هاوبەش نەکراوە',
    no_pinned: 'هیچ پەیامێکی جێگیرکراو نییە',
    mob_home: 'سەرەکی',
    mob_groups: 'گرووپ',
    mob_radio: 'ڕادیۆ',
    mob_search: 'گەڕان',
    mob_profile: 'پرۆفایل',
    profile_modal_title: 'پرۆفایل و دۆخ',
    save_profile_btn: 'پاشەکەوتکردنی پرۆفایل',
    radio_modal_title: 'وێستگەکانی ڕادیۆ',
    theme_modal_title: 'ڕووکار و ڕێکخستنەکان',
    theme_modal_sub: 'ڕووکاری گفتوگۆ هەڵبژێرە:',
    wallpaper_label: 'پاشبنەمای گفتوگۆ',
    language_label: 'زمان / Language',
    change_lang_btn: 'گۆڕینی زمان',
    create_room_title: 'ژووری تایبەت دروست بکە',
    create_room_icon: 'ئایکۆنی ژوور',
    create_room_name: 'ناوی ژوور',
    create_room_desc: 'وەسف (ئارەزوومەندانە)',
    create_room_pw: 'وشەی نهێنی ژوور (ئارەزوومەندانە)',
    create_room_btn: 'ژوور دروست بکە',
    online: 'سەرهێڵ',
    offline: 'دەرەوەی هێڵ',
    no_online_friends: 'لە ئێستادا هاوڕێیەکی تر سەرهێڵ نییە.',
    welcome_empty_chat: 'هێشتا پەیام نییە. یەکەم پەیام بنێرە!',
    action_call: 'پەیوەندی',
    action_video: 'ڤیدیۆ',
    action_profile: 'پرۆفایل',
    action_voice: 'دەنگی',
    action_watch: 'سەیرکردن',
    action_search: 'گەڕان',
    confirm_logout: 'دڵنیایت دەتەوێت بچیتە دەرەوە؟'
  },
  zza: {
    lang_short: 'Ziwan',
    login_title: 'Şima xeyr amey Chat',
    login_subtitle: 'Sohbeto zindî, veng û vîdeo',
    login_username_label: 'Nameyê Karberî & ID',
    login_username_placeholder: 'Mîsal: Baran, Furkan, Rojen...',
    login_id_hint: 'Her karber IDyêk sey #1042 gêno ke embazî to bivînê.',
    login_color_label: 'Rengê Avatarî Weçîne',
    login_start_btn: 'Dest pê Sohbetî Bike',
    nav_chats: 'Sohbetî',
    nav_groups: 'Grûbî',
    nav_people: 'Kesî',
    nav_radio: 'Radyo',
    nav_spotify: 'Spotify',
    nav_create_room: 'Oda Ake',
    nav_settings: 'Eyarî',
    search_placeholder: 'Sohbet ya kesî bigeyre...',
    add_status: 'Rewşe Zêde',
    voice_join: 'Bikewe Vengî',
    voice_leave: 'Vecîye',
    voice_empty: 'Odaya vengî de kes çin o, ti verên be!',
    voice_channel_prefix: 'Kanalê Vengî',
    people_unit: 'kesî',
    rooms_groups: 'Oda & Grûbî',
    online_people: 'Kesê Girêdayî',
    notif_banner_text: 'Seba xeberdarîya mesajan û vengdayîşan destûr bide.',
    notif_enable_btn: 'Xeberdarîyan Ake',
    search_in_chat: 'Nê sohbetî de bigeyre...',
    type_message: 'Mesajêk binuse...',
    tool_poll: 'Anket Viraşe',
    tool_poll_sub: 'Oda de reydayîş dest pê bike',
    tool_games: 'Kayê Qijekî',
    tool_games_sub: 'XOX, Kerr-Kaxit-Meqes, Çekuye',
    tool_watch: 'Pîya Temaşe',
    tool_watch_sub: 'YouTube pîya',
    tool_radio: 'Radyoyo Zindî',
    tool_radio_sub: 'Îstasyonê muzîkî',
    tool_gif: 'GIF Bişawe',
    tool_gif_sub: 'Anîmasyonê keyfî',
    tool_location: 'Ca Pare Bike',
    tool_location_sub: 'Cayê xo yo nika bişawe',
    shared_media: 'Medyaya Parekerdî',
    pinned_messages: 'Mesajê Sabîtkerdî',
    about: 'Derheqê',
    no_media: 'Hema medya pare nêbîya',
    no_pinned: 'Mesajo sabîtkerde çin o',
    mob_home: 'Sereke',
    mob_groups: 'Grûbî',
    mob_radio: 'Radyo',
    mob_search: 'Geyrayîş',
    mob_profile: 'Profîl',
    profile_modal_title: 'Profîl & Rewşe',
    save_profile_btn: 'Profîlî Qeyd Bike',
    radio_modal_title: 'Îstasyonê Radyoyî',
    theme_modal_title: 'Tema & Eyarî',
    theme_modal_sub: 'Asayîşê sohbetî weçîne:',
    wallpaper_label: 'Rîyê Peyê Sohbetî',
    language_label: 'Ziwan / Language',
    change_lang_btn: 'Ziwanî Bivurne',
    create_room_title: 'Odaya Taybete Viraşe',
    create_room_icon: 'Îkona Odaye',
    create_room_name: 'Nameyê Odaye',
    create_room_desc: 'Şîrove (Vebijarkî)',
    create_room_pw: 'Parolaya Odaye (Vebijarkî)',
    create_room_btn: 'Oda Viraşe',
    online: 'Girêdayî',
    offline: 'Nêgirêdayî',
    no_online_friends: 'Nika embazê bînî girêdayî nîyê.',
    welcome_empty_chat: 'Hema mesaj çin o. Mesajo verên ti bişawe!',
    action_call: 'Veng de',
    action_video: 'Vîdeo',
    action_profile: 'Profîl',
    action_voice: 'Vengî',
    action_watch: 'Temaşe',
    action_search: 'Bigeyre',
    confirm_logout: 'Ti raşt wazenî vecîyê?'
  },
  pt: {
    lang_short: 'Idioma',
    login_title: 'Bem-vindo ao Chat',
    login_subtitle: 'Chat em tempo real, chamadas de voz e vídeo',
    login_username_label: 'Nome de usuário & ID único',
    login_username_placeholder: 'Ex: João, Furkan, Ana...',
    login_id_hint: 'Cada usuário recebe um ID único como #1042.',
    login_color_label: 'Cor do Avatar',
    login_start_btn: 'Começar a conversar',
    nav_chats: 'Conversas',
    nav_groups: 'Grupos',
    nav_people: 'Pessoas',
    nav_radio: 'Rádio',
    nav_spotify: 'Spotify',
    nav_create_room: 'Criar Sala',
    nav_settings: 'Ajustes',
    search_placeholder: 'Buscar conversas ou pessoas...',
    add_status: 'Novo Status',
    voice_join: 'Entrar na Voz',
    voice_leave: 'Sair',
    voice_empty: 'Ninguém no canal de voz ainda!',
    voice_channel_prefix: 'Canal de Voz',
    people_unit: 'pessoas',
    rooms_groups: 'Salas & Grupos',
    online_people: 'Online Agora',
    notif_banner_text: 'Ative as notificações para receber alertas de mensagens e chamadas.',
    notif_enable_btn: 'Ativar Alertas',
    search_in_chat: 'Buscar nesta conversa...',
    type_message: 'Digite uma mensagem...',
    tool_poll: 'Criar Enquete',
    tool_poll_sub: 'Iniciar votação na sala',
    tool_games: 'Minijogos',
    tool_games_sub: 'Jogo da Velha, Pedra-Papel-Tesoura',
    tool_watch: 'Assistir Juntos',
    tool_watch_sub: 'YouTube sincronizado',
    tool_radio: 'Rádio ao Vivo',
    tool_radio_sub: 'Estações de música',
    tool_gif: 'Enviar GIF',
    tool_gif_sub: 'Animações divertidas',
    tool_location: 'Enviar Localização',
    tool_location_sub: 'Compartilhar localização atual',
    shared_media: 'Mídia Compartilhada',
    pinned_messages: 'Mensagens Fixadas',
    about: 'Sobre',
    no_media: 'Nenhuma mídia compartilhada ainda',
    no_pinned: 'Nenhuma mensagem fixada',
    mob_home: 'Início',
    mob_groups: 'Grupos',
    mob_radio: 'Rádio',
    mob_search: 'Buscar',
    mob_profile: 'Perfil',
    profile_modal_title: 'Perfil & Status',
    save_profile_btn: 'Salvar Perfil',
    radio_modal_title: 'Estações de Rádio',
    theme_modal_title: 'Tema & Ajustes',
    theme_modal_sub: 'Escolha o visual do seu chat:',
    wallpaper_label: 'Papel de Parede',
    language_label: 'Idioma / Language',
    change_lang_btn: 'Alterar Idioma',
    create_room_title: 'Criar Sala Privada',
    create_room_icon: 'Ícone da Sala',
    create_room_name: 'Nome da Sala',
    create_room_desc: 'Descrição (Opcional)',
    create_room_pw: 'Senha da Sala (Opcional)',
    create_room_btn: 'Criar Sala',
    online: 'Online',
    offline: 'Offline',
    no_online_friends: 'Nenhum outro amigo online no momento.',
    welcome_empty_chat: 'Sem mensagens ainda. Envie a primeira!',
    action_call: 'Ligar',
    action_video: 'Vídeo',
    action_profile: 'Perfil',
    action_voice: 'Voz',
    action_watch: 'Assistir',
    action_search: 'Buscar',
    confirm_logout: 'Tem certeza de que deseja sair?'
  },
  es: {
    lang_short: 'Idioma',
    login_title: 'Bienvenido al Chat',
    login_subtitle: 'Chat en tiempo real, llamadas de voz y video',
    login_username_label: 'Nombre de usuario & ID único',
    login_username_placeholder: 'Ej: Carlos, Furkan, Sofía...',
    login_id_hint: 'Cada usuario obtiene un ID único como #1042.',
    login_color_label: 'Color del Avatar',
    login_start_btn: 'Empezar a chatear',
    nav_chats: 'Chats',
    nav_groups: 'Grupos',
    nav_people: 'Personas',
    nav_radio: 'Radio',
    nav_spotify: 'Spotify',
    nav_create_room: 'Crear Sala',
    nav_settings: 'Ajustes',
    search_placeholder: 'Buscar chats o personas...',
    add_status: 'Estado',
    voice_join: 'Unirse a Voz',
    voice_leave: 'Salir',
    voice_empty: '¡Nadie en el canal de voz todavía!',
    voice_channel_prefix: 'Canal de Voz',
    people_unit: 'pers.',
    rooms_groups: 'Salas y Grupos',
    online_people: 'En Línea',
    notif_banner_text: 'Activa las notificaciones para recibir alertas al instante.',
    notif_enable_btn: 'Activar Alertas',
    search_in_chat: 'Buscar mensajes en este chat...',
    type_message: 'Escribe un mensaje...',
    tool_poll: 'Crear Encuesta',
    tool_poll_sub: 'Iniciar votación en la sala',
    tool_games: 'Minijuegos',
    tool_games_sub: 'Tres en raya, Piedra-Papel-Tijera',
    tool_watch: 'Ver Juntos',
    tool_watch_sub: 'YouTube sincronizado',
    tool_radio: 'Radio en Vivo',
    tool_radio_sub: 'Estaciones de música',
    tool_gif: 'Enviar GIF',
    tool_gif_sub: 'Animaciones divertidas',
    tool_location: 'Compartir Ubicación',
    tool_location_sub: 'Enviar tu ubicación actual',
    shared_media: 'Multimedia Compartida',
    pinned_messages: 'Mensajes Fijados',
    about: 'Acerca de',
    no_media: 'Aún no hay archivos multimedia',
    no_pinned: 'No hay mensajes fijados',
    mob_home: 'Inicio',
    mob_groups: 'Grupos',
    mob_radio: 'Radio',
    mob_search: 'Buscar',
    mob_profile: 'Perfil',
    profile_modal_title: 'Perfil y Estado',
    save_profile_btn: 'Guardar Perfil',
    radio_modal_title: 'Estaciones de Radio',
    theme_modal_title: 'Tema y Ajustes',
    theme_modal_sub: 'Elige el aspecto de tu chat:',
    wallpaper_label: 'Fondo de Chat',
    language_label: 'Idioma / Language',
    change_lang_btn: 'Cambiar Idioma',
    create_room_title: 'Crear Sala Privada',
    create_room_icon: 'Icono de Sala',
    create_room_name: 'Nombre de la Sala',
    create_room_desc: 'Descripción (Opcional)',
    create_room_pw: 'Contraseña (Opcional)',
    create_room_btn: 'Crear Sala',
    online: 'En línea',
    offline: 'Desconectado',
    no_online_friends: 'No hay otros amigos en línea ahora.',
    welcome_empty_chat: 'Aún no hay mensajes. ¡Envía el primero!',
    action_call: 'Llamar',
    action_video: 'Video',
    action_profile: 'Perfil',
    action_voice: 'Voz',
    action_watch: 'Ver',
    action_search: 'Buscar',
    confirm_logout: '¿Seguro que quieres cerrar sesión?'
  },
  ru: {
    lang_short: 'Язык',
    login_title: 'Добро пожаловать в Чат',
    login_subtitle: 'Чат, голосовые и видеозвонки в реальном времени',
    login_username_label: 'Имя пользователя и уникальный ID',
    login_username_placeholder: 'Напр: Алексей, Furkan, Анна...',
    login_id_hint: 'Каждый получает уникальный ID, например #1042.',
    login_color_label: 'Выберите цвет аватара',
    login_start_btn: 'Начать общение',
    nav_chats: 'Чаты',
    nav_groups: 'Группы',
    nav_people: 'Люди',
    nav_radio: 'Радио',
    nav_spotify: 'Spotify',
    nav_create_room: 'Создать',
    nav_settings: 'Настройки',
    search_placeholder: 'Поиск чатов или людей...',
    add_status: 'Статус',
    voice_join: 'Войти в голос',
    voice_leave: 'Выйти',
    voice_empty: 'В голосовом канале пока никого нет!',
    voice_channel_prefix: 'Голос. канал',
    people_unit: 'чел.',
    rooms_groups: 'Комнаты и Группы',
    online_people: 'В сети',
    notif_banner_text: 'Включите уведомления, чтобы не пропускать сообщения и звонки.',
    notif_enable_btn: 'Включить',
    search_in_chat: 'Поиск по сообщениям...',
    type_message: 'Напишите сообщение...',
    tool_poll: 'Создать опрос',
    tool_poll_sub: 'Запустить голосование',
    tool_games: 'Мини-игры',
    tool_games_sub: 'Крестики-нолики, КНБ, Слова',
    tool_watch: 'Смотреть вместе',
    tool_watch_sub: 'Синхронный YouTube',
    tool_radio: 'Онлайн-радио',
    tool_radio_sub: 'Музыка и радиостанции',
    tool_gif: 'Отправить GIF',
    tool_gif_sub: 'Весёлые анимации',
    tool_location: 'Геолокация',
    tool_location_sub: 'Отправить ваше местоположение',
    shared_media: 'Общие медиа',
    pinned_messages: 'Закреплённые',
    about: 'О чате',
    no_media: 'Медиафайлов пока нет',
    no_pinned: 'Нет закреплённых сообщений',
    mob_home: 'Главная',
    mob_groups: 'Группы',
    mob_radio: 'Радио',
    mob_search: 'Поиск',
    mob_profile: 'Профиль',
    profile_modal_title: 'Профиль и Статус',
    save_profile_btn: 'Сохранить',
    radio_modal_title: 'Прямые радиостанции',
    theme_modal_title: 'Тема и Настройки',
    theme_modal_sub: 'Выберите оформление чата:',
    wallpaper_label: 'Фон чата',
    language_label: 'Язык / Language',
    change_lang_btn: 'Сменить язык',
    create_room_title: 'Создать приватную комнату',
    create_room_icon: 'Иконка комнаты',
    create_room_name: 'Название комнаты',
    create_room_desc: 'Описание (необязательно)',
    create_room_pw: 'Пароль комнаты (необязательно)',
    create_room_btn: 'Создать комнату',
    online: 'В сети',
    offline: 'Не в сети',
    no_online_friends: 'Сейчас нет других друзей в сети.',
    welcome_empty_chat: 'Сообщений пока нет. Напишите первым!',
    action_call: 'Звонок',
    action_video: 'Видео',
    action_profile: 'Профиль',
    action_voice: 'Голос',
    action_watch: 'Смотреть',
    action_search: 'Поиск',
    confirm_logout: 'Вы действительно хотите выйти?'
  }
};

let currentLang = localStorage.getItem('chat_lang') || '';

function t(key, fallback = '') {
  const lang = I18N_DICT[currentLang] ? currentLang : 'en';
  if (I18N_DICT[lang] && I18N_DICT[lang][key] !== undefined) return I18N_DICT[lang][key];
  if (I18N_DICT.en[key] !== undefined) return I18N_DICT.en[key];
  if (I18N_DICT.tr[key] !== undefined) return I18N_DICT.tr[key];
  return fallback || key;
}

function applyLanguage(langCode, save = true) {
  const code = I18N_DICT[langCode] ? langCode : 'en';
  currentLang = code;
  if (save) {
    localStorage.setItem('chat_lang', code);
  }
  document.documentElement.lang = code;
  document.documentElement.dir = RTL_LANGUAGES.has(code) ? 'rtl' : 'ltr';

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    if (k) el.textContent = t(k, el.textContent);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const k = el.getAttribute('data-i18n-placeholder');
    if (k) el.placeholder = t(k, el.placeholder);
  });
  document.querySelectorAll('#language-grid .lang-option-card').forEach(card => {
    card.classList.toggle('active', card.dataset.lang === code);
  });
  if (currentLangLabel) {
    const meta = SUPPORTED_LANGUAGES[code];
    currentLangLabel.textContent = meta ? meta.label : code;
  }

  if (typeof renderVoiceChannelBox === 'function') renderVoiceChannelBox();
  if (typeof renderUsersList === 'function') renderUsersList();
  if (typeof updateActiveChatStatus === 'function') updateActiveChatStatus();
  if (typeof updateRightInfoPanel === 'function') updateRightInfoPanel();
  if (typeof refreshMyProfileUI === 'function') refreshMyProfileUI();
}

function openLanguagePickerModal(allowClose = true) {
  if (!languageModal) return;
  if (closeLanguageModalBtn) {
    closeLanguageModalBtn.style.display = allowClose ? 'inline-flex' : 'none';
  }
  languageModal.style.display = 'flex';
}

const DEFAULT_ROOMS = [];

const EMOJI_CATEGORIES = [
  {
    id: 'faces',
    icon: '😀',
    title: 'Yüzler ve Duygular',
    keywords: 'yuz gulumseme kahkaha aglama sinirli uzgun saskin opucuk uyku',
    emojis: [
      '😀','😃','😄','😁','😆','😅','🤣','😂','🙂','🙃','😉','😊','😇','🥰','😍','🤩',
      '😘','😗','😚','😙','😋','😛','😜','🤪','😝','🤑','🤗','🤭','🤫','🤔','🤐','🤨',
      '😐','😑','😶','🫥','😶‍🌫️','😏','😒','🙄','😬','😮‍💨','🤥','😌','😔','😪','🤤','😴',
      '😷','🤒','🤕','🤢','🤮','🤧','🥵','🥶','🥴','😵','😵‍💫','🤯','🤠','🥳','🥸','😎',
      '🤓','🧐','😕','🫤','😟','🙁','☹️','😮','😯','😲','😳','🥺','🥹','😦','😧','😨',
      '😰','😥','😢','😭','😱','😖','😣','😞','😓','😩','😫','🥱','😤','😡','😠','🤬',
      '😈','👿','💀','☠️','💩','🤡','👹','👺','👻','👽','👾','🤖','🫠','🫡','🫢','🫣',
      '🫨','🫶','🫰','😺','😸','😹','😻','😼','😽','🙀','😿','😾','🙈','🙉','🙊','💋'
    ]
  },
  {
    id: 'gestures',
    icon: '👋',
    title: 'Jestler ve İnsanlar',
    keywords: 'el parmak alkis yumruk selam dua kas dans spor insan',
    emojis: [
      '👋','🤚','🖐️','✋','🖖','🫱','🫲','🫳','🫴','👌','🤌','🤏','✌️','🤞','🫰','🤟',
      '🤘','🤙','👈','👉','👆','🖕','👇','☝️','🫵','👍','👎','✊','👊','🤛','🤜','👏',
      '🙌','🫶','👐','🤲','🤝','🙏','✍️','💅','🤳','💪','🦾','🦵','🦶','👂','🦻','👃',
      '🧠','🫀','🫁','🦷','🦴','👀','👁️','👅','👄','🫦','👶','🧒','👦','👧','🧑','👱',
      '👨','👩','🧔','👴','👵','🙋‍♂️','🙋‍♀️','🤦‍♂️','🤦‍♀️','🤷‍♂️','🤷‍♀️','🙇‍♂️','🙇‍♀️','💃','🕺','🏃'
    ]
  },
  {
    id: 'hearts',
    icon: '❤️',
    title: 'Kalpler ve Aşk',
    keywords: 'kalp ask sevgi opucuk cicek buket romantik',
    emojis: [
      '❤️','🧡','💛','💚','💙','🩵','💜','🖤','🩶','🤍','🤎','💔','❤️‍🔥','❤️‍🩹','❣️','💕',
      '💞','💓','💗','💖','💘','💝','💟','🩷','💋','💌','💐','🌹','🥀','🌷','🌸','🌺',
      '💍','💎','🫂','👩‍❤️‍👨','👨‍❤️‍👨','👩‍❤️‍👩','💏','💑','🎀','🎁','🧸','✨','💫','🌟','🫶','🥰'
    ]
  },
  {
    id: 'nature',
    icon: '🐶',
    title: 'Hayvanlar ve Doğa',
    keywords: 'hayvan kedi kopek kus aslan kurt ayi cicek agac deniz',
    emojis: [
      '🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐻‍❄️','🐨','🐯','🦁','🐮','🐷','🐽','🐸',
      '🐵','🙈','🙉','🙊','🐒','🐔','🐧','🐦','🐤','🐣','🐥','🦆','🦅','🦉','🦇','🐺',
      '🐗','🐴','🦄','🐝','🪱','🐛','🦋','🐌','🐞','🐜','🪰','🪲','🪳','🦟','🦗','🕷️',
      '🦂','🐢','🐍','🦎','🦖','🦕','🐙','🦑','🦐','🦞','🦀','🐡','🐠','🐟','🐬','🐳',
      '🐋','🦈','🐊','🐅','🐆','🦓','🦍','🦧','🐘','🦛','🦏','🐪','🐫','🦒','🦘','🦬',
      '🌸','🌺','🌹','🌷','🌼','🌻','💐','🌾','🌿','☘️','🍀','🍁','🍂','🍃','🌲','🌳','🌴','🌵'
    ]
  },
  {
    id: 'food',
    icon: '🍕',
    title: 'Yemek ve İçecek',
    keywords: 'yemek pizza burger kahve cay tatli pasta meyve icecek bira',
    emojis: [
      '🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🫐','🍈','🍒','🍑','🥭','🍍','🥥','🥝',
      '🍅','🍆','🥑','🥦','🥬','🥒','🌶️','🫑','🌽','🥕','🫒','🧄','🧅','🥔','🍠','🥐',
      '🥯','🍞','🥖','🥨','🧀','🥚','🍳','🧈','🥞','🧇','🥓','🥩','🍗','🍖','🌭','🍔',
      '🍟','🍕','🫓','🥪','🥙','🧆','🌮','🌯','🫔','🥗','🥘','🫕','🥫','🍝','🍜','🍲',
      '🍛','🍣','🍱','🥟','🍤','🍙','🍚','🍘','🍥','🥠','🥮','🍢','🍡','🍧','🍨','🍦',
      '🥧','🧁','🍰','🎂','🍮','🍭','🍬','🍫','🍿','🍩','🍪','🌰','🥜','🍯','🥛','☕',
      '🫖','🍵','🧃','🥤','🧋','🍺','🍻','🥂','🍷','🥃','🍸','🍹','🧉','🍾','🧊','🍽️'
    ]
  },
  {
    id: 'activities',
    icon: '⚽',
    title: 'Spor, Oyun ve Sanat',
    keywords: 'spor futbol basketbol oyun muzik gitar piyano sinema kupa madalya',
    emojis: [
      '⚽','🏀','🏈','⚾','🥎','🎾','🏐','🏉','🎱','🥏','🏓','🏸','🏒','🏑','🥍','🏏',
      '🥊','🥋','🥅','⛳','⛸️','🎣','🤿','🎽','🎿','🛷','🥌','🎯','🪀','🪁','🎮','🕹️',
      '🎰','🎲','🧩','♠️','♥️','♦️','♣️','♟️','🃏','🀄','🎴','🎭','🖼️','🎨','🧵','🧶',
      '🎪','🎤','🎧','🎼','🎹','🥁','🎷','🎺','🎸','🪕','🎻','🎬','🎟️','🎫','🏆','🥇',
      '🥈','🥉','🏅','🎖️','🎗️','🎳','🏋️','🚴','🏊','🧘','🏂','🏄','🤺','🏇','🏆','🎉'
    ]
  },
  {
    id: 'travel',
    icon: '🚗',
    title: 'Seyahat, Yerler ve Hava',
    keywords: 'araba ucak tren gemi ev sehir konum dunya gunes yagmur kar',
    emojis: [
      '🚗','🚕','🚙','🚌','🚎','🏎️','🚓','🚑','🚒','🚐','🛻','🚚','🚛','🚜','🏍️','🛵',
      '🚲','🛴','🚂','🚆','🚇',' tram','🚊','🚝','✈️','🛫','🛬','🚁','🚀','🛸','⛵','🚤',
      '🛳️','⚓','🗺️','🧭','🏔️','⛰️','🌋','🗻','🏕️','🏖️','🏜️','🏝️','🏞️','🏟️','🏛️','🏗️',
      '🏠','🏡','🏢','🏣','🏥','🏦','🏨','🏩','🏪','🏫','🏬','🏰','🗼','🗽','⛪','🕌',
      '☀️','🌤️','⛅','🌥️','☁️','🌦️','🌧️','⛈️','🌩️','🌨️','❄️','🌪️','🌫️','🌈','☔','⚡'
    ]
  },
  {
    id: 'objects',
    icon: '💻',
    title: 'Teknoloji, Eşyalar ve Para',
    keywords: 'telefon bilgisayar kamera para saat kitap anahtar kilit isik',
    emojis: [
      '⌚','📱','📲','💻','⌨️','🖥️','🖨️','🖱️','🖲️','🕹️','🗜️','💽','💾','💿','📀','📼',
      '📷','📸','📹','🎥','📽️','🎞️','📞','☎️','📟','📠','📺','📻','🎙️','🎚️','🎛️','🧭',
      '⏱️','⏲️','⏰','🕰️','⌛','⏳','📡','🔋','🪫','🔌','💡','🔦','🕯️','🧯','🛢️','💸',
      '💵','💴','💶','💷','🪙','💰','💳','💎','⚖️','🪜','🧰','🔧','🔨','⚒️','🛠️','⛏️',
      '🔩','⚙️','🧱','⛓️','🧲','🔫','💣','🧨','🪓','🔪','🗡️','⚔️','🛡️','🚬','⚰️','🔮',
      '💊','🩹','🩺','🔬','🔭','📡','📚','📖','📝','✏️','✒️','📌','📍','📎','✂️','🔒'
    ]
  },
  {
    id: 'party',
    icon: '🎉',
    title: 'Kutlama ve Etkinlik',
    keywords: 'parti kutlama dogum gunu hediye havai fisek balon noel mezuniyet',
    emojis: [
      '🎉','🎊','🎈','🎂','🍰','🧁','🥂','🍾','🍻','🎆','🎇','🧨','✨','🎁','🎀','🎗️',
      '🎟️','🎫','🏆','🥇','🥈','🥉','🏅','🎖️','👑','💎','🪩','🕺','💃','🎶','🎵','🎤',
      '🎧','🎸','🥁','🎹','🎷','🎺','🎻','🪕','🎭','🎨','🎬','📸','🕯️','🪔','🎃','🎄',
      '🎅','🤶','🧑‍🎄','❄️','☃️','⛄','🎓','💍','💐','🌹','❤️‍🔥','🥳','🤩','🙌','👏','🫶'
    ]
  },
  {
    id: 'symbols',
    icon: '🔥',
    title: 'Semboller ve Bayraklar',
    keywords: 'ates yildiz bayrak turkiye kalp tik onay uyari yasak soru ok sayi',
    emojis: [
      '🔥','✨','⭐','🌟','💥','💯','💢','💨','💫','💦','💧','💤','🔔','🔕','🎵','🎶',
      '⚡','♻️','✅','☑️','✔️','❌','❎','➕','➖','➗','✖️','♾️','💲','💱','™️','©️',
      '®️','❗','❓','‼️','⁉️','⚠️','🚫','⛔','🔞','📵','🔊','🔇','🔒','🔓','🔑','🗝️',
      '0️⃣','1️⃣','2️⃣','3️⃣','4️⃣','5️⃣','6️⃣','7️⃣','8️⃣','9️⃣','🔟','⬆️','⬇️','⬅️','➡️','🔄',
      '🇹🇷','🇦🇿','🇩🇪','🇬🇧','🇺🇸','🇫🇷','🇮🇹','🇪🇸','🇯🇵','🇰🇷','🇧🇷','🇦🇷','🇳🇱','🇨🇭','🇵🇹','🏁'
    ]
  }
];

// ==================== STATE MANAGEMENT ====================
function getStoredTag() {
  let tag = localStorage.getItem('chat_tag');
  if (!tag || tag.length !== 4 || isNaN(tag)) {
    tag = String(Math.floor(1000 + Math.random() * 9000));
    localStorage.setItem('chat_tag', tag);
  }
  return tag;
}

function getStoredSpotifyTrack() {
  try {
    const raw = localStorage.getItem('chat_spotify_track');
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}

function getStoredYoutubeTrack() {
  try {
    const raw = localStorage.getItem('chat_youtube_track');
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}

function getStoredTwitchTrack() {
  try {
    const raw = localStorage.getItem('chat_twitch_track');
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}

const AVATAR_COLOR_PALETTE = [
  '#00a884', '#10b981', '#14b8a6', '#06b6d4',
  '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6',
  '#a855f7', '#ec4899', '#f43f5e', '#ef4444',
  '#f97316', '#f59e0b', '#84cc16', '#64748b'
];

function pickRandomAvatarColor() {
  return AVATAR_COLOR_PALETTE[Math.floor(Math.random() * AVATAR_COLOR_PALETTE.length)];
}

let currentUser = {
  username: localStorage.getItem('chat_username') || '',
  tag: getStoredTag(),
  get handle() {
    return `${this.username}#${this.tag}`;
  },
  color: localStorage.getItem('chat_color') || pickRandomAvatarColor(),
  status_text: localStorage.getItem('chat_status_text') || 'Müsait',
  avatar_url: localStorage.getItem('chat_avatar_url') || '',
  spotify_track: getStoredSpotifyTrack(),
  youtube_track: getStoredYoutubeTrack(),
  twitch_track: getStoredTwitchTrack()
};

let activeChat = {
  id: '',
  name: '',
  isDirect: false,
  recipient: '',
  parentRoomId: null,
  channelType: null,
  subchannel: null
};

let socket = null;
let rooms = [...DEFAULT_ROOMS];
let collapsedServerIds = new Set();
let screenSharesMap = {};
let manualBaseStatus = localStorage.getItem('chat_base_status_text') || currentUser.status_text || 'Müsait';
let desktopActivityEnabled = false;
let lastDesktopActivity = null;
let activeScreenHostRoomId = null;
let groupScreenStream = null;
let screenHostPeers = {};
let screenViewerPc = null;
let screenViewerRoomId = null;
let screenViewerHostHandle = null;
let screenIceQueues = {};
let editingSubchannelState = null;
let subPollFilterMode = 'all';
let activeCinemaTab = 'screen';
let cinemaScreenMuted = false;
let onlineUsers = [];
let profilesMap = {};
let messagesStore = {};
let replyTarget = null;
let editTarget = null;
let currentPinnedMsg = null;
let myLocalRpsPicks = {};
let watchRoomState = null;
let roomWatchStreams = [];
let selectedWatchStreamId = null;
let watchComposeMode = false;
let watchStreamReceivedAt = {};
let pendingJumpStreamId = null;
let unlockedRoomIds = new Set();
let pendingPasswordRoom = null;
let selectedCreateRoomIcon = 'fa-server';
let copyInviteBtn = null;

const NETFLIX_LOGO_SVG = '<svg class="netflix-n-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="#B1060F" d="M5 2h4.2l.2 20H5z"/><path fill="#B1060F" d="M14.8 2H19v20h-4.2z"/><path fill="#E50914" d="M5 2h4.2L19 22h-4.2z"/></svg>';

function renderRoomIconHtml(icon, avatarUrl = '') {
  const cleanUrl = (avatarUrl || '').trim();
  if (cleanUrl) {
    return `<img class="room-avatar-img" src="${escapeHtml(cleanUrl)}" alt="">`;
  }
  const val = (icon || '').trim();
  if (!val) return '<i class="fa-solid fa-hashtag"></i>';
  if (val === 'brand-netflix') return NETFLIX_LOGO_SVG;
  if (/^fa-(solid|brands|regular)\s+/.test(val)) {
    return `<i class="${escapeHtml(val)}"></i>`;
  }
  if (val.startsWith('fa-')) {
    return `<i class="fa-solid ${escapeHtml(val)}"></i>`;
  }
  return '<i class="fa-solid fa-hashtag"></i>';
}

const SUBCHANNEL_TYPE_META = {
  text: { label: 'Metin', icon: 'fa-hashtag', color: '#5865f2' },
  quiet: { label: 'Sessiz sohbet', icon: 'fa-volume-xmark', color: '#64748b' },
  fun: { label: 'Eğlence', icon: 'fa-face-laugh', color: '#f59e0b' },
  announcement: { label: 'Duyuru', icon: 'fa-bullhorn', color: '#0ea5e9' },
  voice: { label: 'Ses', icon: 'fa-volume-high', color: '#23a55a' },
  poll: { label: 'Anket', icon: 'fa-square-poll-vertical', color: '#f59e0b' },
  netflix: { label: 'Sinema / Netflix', icon: 'brand-netflix', color: '#141414' },
  facebook: { label: 'Sosyal / Bağlantı', icon: 'fa-brands fa-facebook', color: '#1877f2' },
};

function getSubchannelTypeMeta(type) {
  return SUBCHANNEL_TYPE_META[type] || SUBCHANNEL_TYPE_META.text;
}

function isRoomOwner(room) {
  return !!(room && room.created_by && currentUser.handle && room.created_by.toLowerCase() === currentUser.handle.toLowerCase());
}

function findSubchannelById(channelId) {
  if (!channelId) return null;
  for (const r of rooms) {
    const subs = Array.isArray(r.subchannels) ? r.subchannels : [];
    const found = subs.find(s => s.id === channelId);
    if (found) return { parent: r, channel: found };
  }
  return null;
}

function findRoomOrSubchannel(id) {
  const r = rooms.find(x => x.id === id);
  if (r) return r;
  const sub = findSubchannelById(id);
  return sub ? { ...sub.channel, parentName: sub.parent.name } : null;
}

function isDrmStreamingUrl(url) {
  return /(netflix\.com|disneyplus\.com|primevideo\.com|max\.com|hbomax\.com|blutv\.com|exxen\.com|gain\.tv)/i.test(url || '');
}
let voiceRoomsMap = {};
let currentVoiceRoomId = null;
let voiceLocalStream = null;
let voicePeers = {};
let voiceIceQueues = {};
let voiceMuted = false;
let voiceDeafened = false;
let voiceSpeaking = false;
let voiceAnalyserInterval = null;
let activeGifCategory = 'populer';
let gifSearchTimer = null;
let activeProfileCardHandle = null;
let mediaRecorder = null;
let audioChunks = [];
let recTimerInterval = null;
let typingTimeout = null;
let unreadCounts = {};
let currentFacingMode = 'user';
let titleFlashInterval = null;
let originalDocTitle = document.title || 'Chat - Anlık Sohbet';
let globalAudioCtx = null;
let callVibrateInterval = null;
let lastSnapshotBlob = null;
let lastSnapshotDataUrl = '';

// Screen Sharing & Call State
let isScreenSharing = false;
let screenStream = null;
let screenAudioSender = null;
let peerConnection = null;
let localStream = null;
let currentCall = {
  peerUser: null,
  isVideo: false,
  isCaller: false,
  listenOnly: false,
  minimized: false,
  roomId: null,
  timerInterval: null,
  seconds: 0
};
let iceCandidateQueue = [];

let RTC_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' }
  ],
  iceCandidatePoolSize: 4
};

// ==================== AUDIO SYNTHESIZER & SOUNDS ====================
function createWavDataUri(sampleRate, samples) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  function writeStr(offset, str) {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  }

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return 'data:audio/wav;base64,' + btoa(binary);
}

function generateNotifWav() {
  const rate = 22050;
  const len = Math.floor(rate * 0.35);
  const samples = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / rate;
    const freq = t < 0.12 ? 587.33 : 880;
    const decay = Math.exp(-t * 8);
    samples[i] = Math.sin(2 * Math.PI * freq * t) * decay * 0.6;
  }
  return createWavDataUri(rate, samples);
}

function generateRingtoneWav() {
  const rate = 11025;
  const len = Math.floor(rate * 1.8);
  const samples = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / rate;
    if (t < 1.0) {
      const tone1 = Math.sin(2 * Math.PI * 440 * t);
      const tone2 = Math.sin(2 * Math.PI * 480 * t);
      samples[i] = (tone1 + tone2) * 0.35;
    } else {
      samples[i] = 0;
    }
  }
  return createWavDataUri(rate, samples);
}

function unlockAudio() {
  try {
    if (!globalAudioCtx) {
      globalAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (globalAudioCtx.state === 'suspended') {
      globalAudioCtx.resume();
    }
    const notifEl = document.getElementById('audio-notif');
    if (notifEl && !notifEl.src) notifEl.src = generateNotifWav();
    const ringEl = document.getElementById('audio-ringtone');
    if (ringEl && !ringEl.src) ringEl.src = generateRingtoneWav();
  } catch (e) {}
}

document.addEventListener('click', unlockAudio, { once: true });
document.addEventListener('touchstart', unlockAudio, { once: true });
document.addEventListener('keydown', unlockAudio, { once: true });

function playNotificationSound() {
  unlockAudio();
  try {
    const notifEl = document.getElementById('audio-notif');
    if (notifEl) {
      notifEl.currentTime = 0;
      notifEl.volume = 1.0;
      notifEl.play().catch(() => {});
    }
    if (navigator.vibrate) {
      navigator.vibrate([100, 50, 100]);
    }
  } catch (e) {}
}

function playRingtone() {
  unlockAudio();
  try {
    const ringEl = document.getElementById('audio-ringtone');
    if (ringEl) {
      ringEl.currentTime = 0;
      ringEl.volume = 1.0;
      ringEl.play().catch(() => {});
    }
    if (navigator.vibrate) {
      navigator.vibrate([400, 200, 400, 200, 400]);
      if (!callVibrateInterval) {
        callVibrateInterval = setInterval(() => {
          if (navigator.vibrate) navigator.vibrate([400, 200, 400]);
        }, 1500);
      }
    }
  } catch (e) {}
}

function stopRingtone() {
  try {
    const ringEl = document.getElementById('audio-ringtone');
    if (ringEl) {
      ringEl.pause();
      ringEl.currentTime = 0;
    }
    if (callVibrateInterval) {
      clearInterval(callVibrateInterval);
      callVibrateInterval = null;
    }
    if (navigator.vibrate) {
      navigator.vibrate(0);
    }
  } catch (e) {}
}

function playShutterSound() {
  unlockAudio();
  try {
    if (!globalAudioCtx) return;
    const osc = globalAudioCtx.createOscillator();
    const gain = globalAudioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1200, globalAudioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(220, globalAudioCtx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.28, globalAudioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, globalAudioCtx.currentTime + 0.09);
    osc.connect(gain);
    gain.connect(globalAudioCtx.destination);
    osc.start();
    osc.stop(globalAudioCtx.currentTime + 0.09);
  } catch (e) {}
}

// ==================== TOAST & NOTIFICATIONS ====================
function showToast(msg) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  container.appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0';
    setTimeout(() => t.remove(), 400);
  }, 3200);
}

function startTitleFlash(text) {
  if (titleFlashInterval) clearInterval(titleFlashInterval);
  let isOrig = false;
  titleFlashInterval = setInterval(() => {
    document.title = isOrig ? originalDocTitle : text;
    isOrig = !isOrig;
  }, 1000);
}

function stopTitleFlash() {
  if (titleFlashInterval) {
    clearInterval(titleFlashInterval);
    titleFlashInterval = null;
    document.title = originalDocTitle;
  }
}

window.addEventListener('focus', stopTitleFlash);

function initNotifications() {
  const banner = document.getElementById('notif-permission-banner');
  const btn = document.getElementById('enable-notif-btn');

  if (!('Notification' in window)) {
    if (banner) banner.style.display = 'none';
    return;
  }

  if (Notification.permission === 'default') {
    if (banner) banner.style.display = 'flex';
  } else {
    if (banner) banner.style.display = 'none';
  }

  if (btn) {
    btn.addEventListener('click', async () => {
      unlockAudio();
      try {
        const res = await Notification.requestPermission();
        if (res === 'granted') {
          showToast('Bildirimler açıldı! 🔔');
          if (banner) banner.style.display = 'none';
        } else {
          showToast('Bildirim izni verilmedi.');
        }
      } catch (e) {}
    });
  }
}

function sendSystemNotification(title, body, tag = 'chat-notif') {
  if (('Notification' in window) && Notification.permission === 'granted') {
    if (document.hidden || !document.hasFocus()) {
      try {
        const notif = new Notification(title, {
          body: body,
          icon: '/favicon.ico',
          tag: tag,
          renotify: true
        });
        notif.onclick = () => {
          window.focus();
          notif.close();
        };
      } catch (e) {}
    }
  }
}

// ==================== DOM ELEMENTS ====================
let languageModal, languageGrid, closeLanguageModalBtn, loginLangBtn, openLanguageModalBtn, currentLangLabel;
let loginModal, loginForm, usernameInput, userTagInput, randomTagBtn, avatarColors;
let appLayout, myAvatar, myNameDisplay, myTagDisplay, myStatusText, themeToggle, logoutBtn;
let createRoomChoice, createRoomForm, createRoomHeading, createRoomBackBtn, createRoomKindTitle, createRoomKindDescription, createRoomKindIcon, createRoomNameLabel, createRoomServerOptions, createRoomIconGroup, createRoomDescGroup, createRoomKind;
let openProfileBtn, editProfileBtn, profileModal, closeProfileModalBtn, profilePreviewAvatar;
let profileAvatarInput, removeAvatarBtn, statusPresetsEl, profileStatusInput, profileAvatarColors, saveProfileBtn;
let miniMediaWindow, miniMediaInput, miniMediaOpenBtn, miniMediaPresets, miniMediaResults, miniMediaPlaceholder, miniMediaIframe, miniMediaMinBtn, miniMediaCloseBtn, mmTabYoutube, mmTabTwitch, twitchConnectBar, twitchLoginBtn;
let activeMiniMediaPlatform = 'youtube';

function syncAutoWatchActivity(kind, payload) {
  if (kind === 'youtube') {
    currentUser.youtube_track = payload || {};
    localStorage.setItem('chat_youtube_track', JSON.stringify(currentUser.youtube_track));
  } else if (kind === 'twitch') {
    currentUser.twitch_track = payload || {};
    localStorage.setItem('chat_twitch_track', JSON.stringify(currentUser.twitch_track));
  }
  refreshMyProfileUI();
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      action: 'update_profile',
      status_text: currentUser.status_text,
      color: currentUser.color,
      youtube_track: currentUser.youtube_track,
      twitch_track: currentUser.twitch_track
    }));
  }
}

function extractTwitchTarget(raw) {
  const txt = (raw || '').trim();
  if (!txt) return null;
  const vodMatch = txt.match(/twitch\.tv\/videos\/(\d+)/i);
  if (vodMatch) return { type: 'video', value: vodMatch[1] };
  const chanMatch = txt.match(/twitch\.tv\/([a-zA-Z0-9_]{2,30})/i);
  if (chanMatch) return { type: 'channel', value: chanMatch[1] };
  if (/^[a-zA-Z0-9_]{2,30}$/.test(txt)) return { type: 'channel', value: txt };
  return null;
}

function setMiniMediaPlatform(platform) {
  activeMiniMediaPlatform = platform === 'twitch' ? 'twitch' : 'youtube';
  if (mmTabYoutube) mmTabYoutube.classList.toggle('active', activeMiniMediaPlatform === 'youtube');
  if (mmTabTwitch) mmTabTwitch.classList.toggle('active', activeMiniMediaPlatform === 'twitch');
  if (twitchConnectBar) twitchConnectBar.style.display = activeMiniMediaPlatform === 'twitch' ? 'flex' : 'none';
  if (miniMediaInput) {
    miniMediaInput.placeholder = activeMiniMediaPlatform === 'youtube'
      ? "YouTube'da ara (ör: müzik, oyun)..."
      : 'Twitch yayıncı adı yazın (ör: elraenn, wtcnn)...';
  }
  if (miniMediaPresets) {
    if (activeMiniMediaPlatform === 'youtube') {
      miniMediaPresets.innerHTML = `
        <button type="button" class="mm-preset-chip" data-mm-q="lofi hip hop radio">Lo-Fi Müzik</button>
        <button type="button" class="mm-preset-chip" data-mm-q="türkçe akustik şarkılar">Türkçe Akustik</button>
        <button type="button" class="mm-preset-chip" data-mm-q="pubg mobile highlights">PUBG</button>
        <button type="button" class="mm-preset-chip" data-mm-q="valorant gameplay">Valorant</button>
      `;
    } else {
      miniMediaPresets.innerHTML = `
        <button type="button" class="mm-preset-chip" data-mm-q="elraenn">Elraenn</button>
        <button type="button" class="mm-preset-chip" data-mm-q="wtcnn">wtcN</button>
        <button type="button" class="mm-preset-chip" data-mm-q="kendinemuzisyen">KendineMuzisyen</button>
        <button type="button" class="mm-preset-chip" data-mm-q="pqueen">PQueen</button>
        <button type="button" class="mm-preset-chip" data-mm-q="jahrein">Jahrein</button>
        <button type="button" class="mm-preset-chip" data-mm-q="shroud">shroud</button>
      `;
    }
  }
  if (miniMediaResults) {
    miniMediaResults.style.display = 'none';
    miniMediaResults.innerHTML = '';
  }
}

function playMiniYouTubeVideo(videoId, videoTitle = '') {
  if (!videoId || !miniMediaIframe) return;
  if (miniMediaPlaceholder) miniMediaPlaceholder.style.display = 'none';
  if (miniMediaResults) miniMediaResults.style.display = 'none';
  miniMediaIframe.style.display = 'block';
  miniMediaIframe.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
  syncAutoWatchActivity('youtube', {
    title: videoTitle || 'YouTube Videosu',
    channel: 'YouTube',
    url: `https://www.youtube.com/watch?v=${videoId}`,
    thumbnail: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`
  });
}

async function openMiniMediaSource(raw) {
  const val = (raw || '').trim();
  if (!val) {
    showToast(activeMiniMediaPlatform === 'youtube' ? 'Bir YouTube araması veya linki yazın.' : 'Bir Twitch kanal adı veya linki yazın.');
    return;
  }
  if (activeMiniMediaPlatform === 'youtube') {
    const vid = extractYouTubeId(val);
    if (vid) {
      playMiniYouTubeVideo(vid);
      return;
    }
    if (miniMediaResults) {
      miniMediaResults.style.display = 'grid';
      miniMediaResults.innerHTML = '<div class="mm-loading">YouTube aranıyor...</div>';
    }
    try {
      const res = await fetch(`/api/youtube/search?q=${encodeURIComponent(val)}`);
      const data = await res.json();
      const list = Array.isArray(data.videos) ? data.videos : [];
      if (!miniMediaResults) return;
      if (list.length === 0) {
        miniMediaResults.innerHTML = '<div class="mm-loading">Sonuç bulunamadı, doğrudan YouTube video linki yapıştırabilirsiniz.</div>';
        return;
      }
      miniMediaResults.innerHTML = '';
      list.forEach(v => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'mm-result-card';
        card.innerHTML = `<img src="${escapeHtml(v.thumbnail)}" alt=""><span>${escapeHtml(v.title)}</span>`;
        card.addEventListener('click', () => playMiniYouTubeVideo(v.video_id, v.title));
        miniMediaResults.appendChild(card);
      });
    } catch (e) {
      if (miniMediaResults) miniMediaResults.innerHTML = '<div class="mm-loading">Arama yapılamadı, video adı yazıp deneyin.</div>';
    }
    return;
  }

  // Twitch
  const tw = extractTwitchTarget(val);
  if (!tw) {
    showToast('Geçerli bir Twitch yayıncı adı yazın.');
    return;
  }
  const parentHost = location.hostname || 'localhost';
  const src = tw.type === 'video'
    ? `https://player.twitch.tv/?video=${encodeURIComponent(tw.value)}&parent=${encodeURIComponent(parentHost)}&muted=false`
    : `https://player.twitch.tv/?channel=${encodeURIComponent(tw.value)}&parent=${encodeURIComponent(parentHost)}&muted=false`;
  if (miniMediaPlaceholder) miniMediaPlaceholder.style.display = 'none';
  if (miniMediaResults) miniMediaResults.style.display = 'none';
  if (miniMediaIframe) {
    miniMediaIframe.style.display = 'block';
    miniMediaIframe.src = src;
  }
  syncAutoWatchActivity('twitch', {
    channel: tw.value,
    title: tw.type === 'video' ? `Twitch VOD #${tw.value}` : tw.value,
    url: tw.type === 'video' ? `https://www.twitch.tv/videos/${tw.value}` : `https://www.twitch.tv/${tw.value}`
  });
}

function openMiniMediaWindow(platform = 'youtube') {
  if (!miniMediaWindow) return;
  setMiniMediaPlatform(platform);
  miniMediaWindow.classList.remove('minimized');
  miniMediaWindow.style.display = 'flex';
  if (platform === 'youtube' && (!miniMediaIframe || !miniMediaIframe.src)) {
    openMiniMediaSource('türkiye popüler müzik oyun');
  }
  setTimeout(() => { if (miniMediaInput) miniMediaInput.focus(); }, 60);
}

let friendsState = { friends: [], incoming: [], outgoing: [] };
let mySpotifyBadge, myYoutubeBadge, myTwitchBadge, railFriendsBtn, friendsReqBadge;
let friendsModal, closeFriendsModalBtn, friendHandleInput, sendFriendReqBtn, friendsIncomingList, friendsOutgoingList, friendsListContainer;
let profileSpotifyPreview, clearSpotifyBtn;
let profileYoutubePreview, clearYoutubeBtn;
let broadcastAlertContainer;
let railAddRoomBtn, deleteRoomBtn, headerVoiceBtn, serverBotsBtn, serverBotsBadge;
let serverSettingsModal, closeServerSettingsBtn, srvModalTitle, srvBotsList, srvMembersList;
let srvNameInput, srvDescInput, srvWelcomeInput, srvRulesInput, srvSlowmodeSelect, srvBannedWordsInput;
let srvInviteLinkInput, srvCopyInviteBtn, srvRegenInviteBtn, srvSaveSettingsBtn;
let voiceChannelBox, voiceChannelTitle, voiceChannelCount, voiceChannelMembers, voiceJoinBtn, voiceActiveControls, voiceMuteBtn, voiceDeafenBtn, voiceLeaveBtn, voiceRemoteAudios;
let gifSearchInput, gifCatChips, gifGrid;
let createRoomModal, closeCreateRoomBtn, newRoomIconPicker, newRoomName, newRoomDesc, createRoomSubmitBtn;
let roomPasswordModal, closeRoomPwBtn, roomPwTitle, roomPwInput, roomPwSubmitBtn;
let userProfileCardModal, closeProfileCardBtn, pcardBanner, pcardAvatar, pcardStatusDot, pcardOnlineLabel, pcardName, pcardTag, pcardStatusText, pcardSpotifyBox, pcardYoutubeBox, pcardTwitchBox, pcardDmBtn, pcardVoiceBtn, pcardVideoBtn, pcardAddFriendBtn, pcardEditSelfBtn;
let navChatsBtn, navRoomsBtn, navPeopleBtn, navUnreadPill, navOnlinePill, sidebarAddRoomBtn;
let storiesList, storiesAddStatusBtn, roomsSectionTitle, usersSectionTitle;
let toggleRightPanelBtn, closeRightPanelBtn, rightInfoPanel, rpanelAvatar, rpanelTitle, rpanelSubtitle, rpanelAction1, rpanelAction2, rpanelAction3, rpanelMediaGrid, rpanelPinnedBox, rpanelAboutText, rpanelSpotifySlot, rpanelYoutubeSlot, rpanelTwitchSlot;
let mobileBottomNav, mobNavHome, mobNavRooms, mobNavSettings, mobNavSearch, mobNavProfile;
let chatSearch, navTabs, tabContents, roomsList, railRoomsList, usersList, onlineCount;
let themeModal, openThemeBtn, railThemeBtn, closeThemeModalBtn;
let activeChatAvatar, activeChatTitle, activeChatStatus, mobileBackBtn, scrollBottomBtn;
let watchTogetherBtn, watchTogetherPanel, watchUrlInput, watchUrlBar, watchLoadBtn, watchSyncStatus;
let watchStreamsBar, watchStreamsList, watchNewStreamBtn, watchHostControls, watchViewerBar, watchViewerLabel;
let watchViewerResyncBtn, watchViewerMuteBtn, watchViewerOwnBtn, watchViewerShield;
let watchExpandBtn, watchMinimizeBtn, watchCloseAllBtn, watchPlayPauseBtn, watchBack10Btn, watchFwd10Btn, watchSyncNowBtn;
let pinnedBanner, pinnedBannerClick, pinnedSenderLabel, pinnedPreviewText, unpinBannerBtn;
let messagesContainer, typingBar, typingText;
let replyBanner, replySender, replyPreview, cancelReplyBtn;
let editBanner, editPreview, cancelEditBtn;
let messageInput, sendBtn, emojiBtn, emojiPicker, toolsBtn, toolsMenu, attachBtn, fileInput, voiceBtn;
let pollModal, closePollModalBtn, pollQuestionInput, pollOptionsInputs, addPollOptionBtn, pollMultiCheck, createPollSubmitBtn;
let gamesModal, closeGamesModalBtn, startXoxBtn, startRpsBtn, startWordRandomBtn, startWordCustomBtn, customWordInput, customHintInput;
let recordingBar, recTimer, cancelRecBtn, sendRecBtn, imageModal, modalImg, closeImageModal;
let voiceCallBtn, videoCallBtn, searchChatBtn, inChatSearchBar, inChatSearchInput, searchResultCount, closeInChatSearch;
let callPickerModal, callPickerList, closeCallPickerBtn, incomingCallModal, activeCallModal;

function cacheDomElements() {
  languageModal = document.getElementById('language-modal');
  languageGrid = document.getElementById('language-grid');
  closeLanguageModalBtn = document.getElementById('close-language-modal-btn');
  loginLangBtn = document.getElementById('login-lang-btn');
  openLanguageModalBtn = document.getElementById('open-language-modal-btn');
  currentLangLabel = document.getElementById('current-lang-label');
  loginModal = document.getElementById('login-modal');
  loginForm = document.getElementById('login-form');
  usernameInput = document.getElementById('username-input');
  userTagInput = document.getElementById('user-tag-input');
  randomTagBtn = document.getElementById('random-tag-btn');
  avatarColors = document.getElementById('avatar-colors');
  appLayout = document.getElementById('app-layout');
  myAvatar = document.getElementById('my-avatar');
  myNameDisplay = document.getElementById('my-name-display');
  myTagDisplay = document.getElementById('my-tag-display');
  myStatusText = document.getElementById('my-status-text');
  mySpotifyBadge = document.getElementById('my-spotify-badge');
  myYoutubeBadge = document.getElementById('my-youtube-badge');
  myTwitchBadge = document.getElementById('my-twitch-badge');
  miniMediaWindow = document.getElementById('mini-media-window');
  miniMediaInput = document.getElementById('mini-media-input');
  miniMediaOpenBtn = document.getElementById('mini-media-open-btn');
  miniMediaPresets = document.getElementById('mini-media-presets');
  miniMediaResults = document.getElementById('mini-media-results');
  miniMediaPlaceholder = document.getElementById('mini-media-placeholder');
  miniMediaIframe = document.getElementById('mini-media-iframe');
  miniMediaMinBtn = document.getElementById('mini-media-min-btn');
  miniMediaCloseBtn = document.getElementById('mini-media-close-btn');
  mmTabYoutube = document.getElementById('mm-tab-youtube');
  mmTabTwitch = document.getElementById('mm-tab-twitch');
  twitchConnectBar = document.getElementById('twitch-connect-bar');
  twitchLoginBtn = document.getElementById('twitch-login-btn');
  railFriendsBtn = document.getElementById('rail-friends-btn');
  friendsReqBadge = document.getElementById('friends-req-badge');
  friendsModal = document.getElementById('friends-modal');
  closeFriendsModalBtn = document.getElementById('close-friends-modal-btn');
  friendHandleInput = document.getElementById('friend-handle-input');
  sendFriendReqBtn = document.getElementById('send-friend-req-btn');
  friendsIncomingList = document.getElementById('friends-incoming-list');
  friendsOutgoingList = document.getElementById('friends-outgoing-list');
  friendsListContainer = document.getElementById('friends-list-container');
  openProfileBtn = document.getElementById('open-profile-btn');
  editProfileBtn = document.getElementById('edit-profile-btn');
  profileModal = document.getElementById('profile-modal');
  closeProfileModalBtn = document.getElementById('close-profile-modal-btn');
  profilePreviewAvatar = document.getElementById('profile-preview-avatar');
  profileAvatarInput = document.getElementById('profile-avatar-input');
  removeAvatarBtn = document.getElementById('remove-avatar-btn');
  statusPresetsEl = document.getElementById('status-presets');
  profileStatusInput = document.getElementById('profile-status-input');
  profileAvatarColors = document.getElementById('profile-avatar-colors');
  profileSpotifyPreview = document.getElementById('profile-spotify-preview');
  clearSpotifyBtn = document.getElementById('clear-spotify-btn');
  profileYoutubePreview = document.getElementById('profile-youtube-preview');
  clearYoutubeBtn = document.getElementById('clear-youtube-btn');
  saveProfileBtn = document.getElementById('save-profile-btn');
  broadcastAlertContainer = document.getElementById('broadcast-alert-container');
  railAddRoomBtn = document.getElementById('rail-add-room-btn');
  copyInviteBtn = document.getElementById('copy-invite-btn');
  deleteRoomBtn = document.getElementById('delete-room-btn');
  headerVoiceBtn = document.getElementById('header-voice-btn');
  serverBotsBtn = document.getElementById('server-bots-btn');
  serverBotsBadge = document.getElementById('server-bots-badge');
  serverSettingsModal = document.getElementById('server-settings-modal');
  closeServerSettingsBtn = document.getElementById('close-server-settings-btn');
  srvModalTitle = document.getElementById('srv-modal-title');
  srvBotsList = document.getElementById('srv-bots-list');
  srvMembersList = document.getElementById('srv-members-list');
  srvNameInput = document.getElementById('srv-name-input');
  srvDescInput = document.getElementById('srv-desc-input');
  srvWelcomeInput = document.getElementById('srv-welcome-input');
  srvRulesInput = document.getElementById('srv-rules-input');
  srvSlowmodeSelect = document.getElementById('srv-slowmode-select');
  srvBannedWordsInput = document.getElementById('srv-banned-words-input');
  srvInviteLinkInput = document.getElementById('srv-invite-link-input');
  srvCopyInviteBtn = document.getElementById('srv-copy-invite-btn');
  srvRegenInviteBtn = document.getElementById('srv-regen-invite-btn');
  srvSaveSettingsBtn = document.getElementById('srv-save-settings-btn');
  voiceChannelBox = document.getElementById('voice-channel-box');
  voiceChannelTitle = document.getElementById('voice-channel-title');
  voiceChannelCount = document.getElementById('voice-channel-count');
  voiceChannelMembers = document.getElementById('voice-channel-members');
  voiceJoinBtn = document.getElementById('voice-join-btn');
  voiceActiveControls = document.getElementById('voice-active-controls');
  voiceMuteBtn = document.getElementById('voice-mute-btn');
  voiceDeafenBtn = document.getElementById('voice-deafen-btn');
  voiceLeaveBtn = document.getElementById('voice-leave-btn');
  voiceRemoteAudios = document.getElementById('voice-remote-audios');
  gifSearchInput = document.getElementById('gif-search-input');
  gifCatChips = document.getElementById('gif-cat-chips');
  gifGrid = document.getElementById('gif-grid');
  createRoomModal = document.getElementById('create-room-modal');
  closeCreateRoomBtn = document.getElementById('close-create-room-btn');
  newRoomIconPicker = document.getElementById('new-room-icon-picker');
  newRoomName = document.getElementById('new-room-name');
  newRoomDesc = document.getElementById('new-room-desc');
  createRoomSubmitBtn = document.getElementById('create-room-submit-btn');
  createRoomChoice = document.getElementById('create-room-choice');
  createRoomForm = document.getElementById('create-room-form');
  createRoomHeading = document.getElementById('create-room-heading');
  createRoomBackBtn = document.getElementById('create-room-back-btn');
  createRoomKindTitle = document.getElementById('create-room-kind-title');
  createRoomKindDescription = document.getElementById('create-room-kind-description');
  createRoomKindIcon = document.getElementById('create-room-kind-icon');
  createRoomNameLabel = document.getElementById('new-room-name-label');
  createRoomServerOptions = document.getElementById('server-create-options');
  createRoomIconGroup = document.getElementById('new-room-icon-group');
  createRoomDescGroup = document.getElementById('new-room-desc-group');
  createRoomKind = 'server';
  roomPasswordModal = document.getElementById('room-password-modal');
  closeRoomPwBtn = document.getElementById('close-room-pw-btn');
  roomPwTitle = document.getElementById('room-pw-title');
  roomPwInput = document.getElementById('room-pw-input');
  roomPwSubmitBtn = document.getElementById('room-pw-submit-btn');
  userProfileCardModal = document.getElementById('user-profile-card-modal');
  closeProfileCardBtn = document.getElementById('close-profile-card-btn');
  pcardBanner = document.getElementById('pcard-banner');
  pcardAvatar = document.getElementById('pcard-avatar');
  pcardStatusDot = document.getElementById('pcard-status-dot');
  pcardOnlineLabel = document.getElementById('pcard-online-label');
  pcardName = document.getElementById('pcard-name');
  pcardTag = document.getElementById('pcard-tag');
  pcardStatusText = document.getElementById('pcard-status-text');
  pcardSpotifyBox = document.getElementById('pcard-spotify-box');
  pcardYoutubeBox = document.getElementById('pcard-youtube-box');
  pcardTwitchBox = document.getElementById('pcard-twitch-box');
  pcardDmBtn = document.getElementById('pcard-dm-btn');
  pcardVoiceBtn = document.getElementById('pcard-voice-btn');
  pcardVideoBtn = document.getElementById('pcard-video-btn');
  pcardAddFriendBtn = document.getElementById('pcard-add-friend-btn');
  pcardEditSelfBtn = document.getElementById('pcard-edit-self-btn');
  navChatsBtn = document.getElementById('nav-chats-btn');
  navRoomsBtn = document.getElementById('nav-rooms-btn');
  navPeopleBtn = document.getElementById('nav-people-btn');
  navUnreadPill = document.getElementById('nav-unread-pill');
  navOnlinePill = document.getElementById('nav-online-pill');
  sidebarAddRoomBtn = document.getElementById('sidebar-add-room-btn');
  storiesList = document.getElementById('stories-list');
  storiesAddStatusBtn = document.getElementById('stories-add-status-btn');
  roomsSectionTitle = document.getElementById('rooms-section-title');
  usersSectionTitle = document.getElementById('users-section-title');
  toggleRightPanelBtn = document.getElementById('toggle-right-panel-btn');
  closeRightPanelBtn = document.getElementById('close-right-panel-btn');
  rightInfoPanel = document.getElementById('right-info-panel');
  rpanelAvatar = document.getElementById('rpanel-avatar');
  rpanelTitle = document.getElementById('rpanel-title');
  rpanelSubtitle = document.getElementById('rpanel-subtitle');
  rpanelAction1 = document.getElementById('rpanel-action-1');
  rpanelAction2 = document.getElementById('rpanel-action-2');
  rpanelAction3 = document.getElementById('rpanel-action-3');
  rpanelMediaGrid = document.getElementById('rpanel-media-grid');
  rpanelPinnedBox = document.getElementById('rpanel-pinned-box');
  rpanelAboutText = document.getElementById('rpanel-about-text');
  rpanelSpotifySlot = document.getElementById('rpanel-spotify-slot');
  rpanelYoutubeSlot = document.getElementById('rpanel-youtube-slot');
  rpanelTwitchSlot = document.getElementById('rpanel-twitch-slot');
  mobileBottomNav = document.getElementById('mobile-bottom-nav');
  mobNavHome = document.getElementById('mob-nav-home');
  mobNavRooms = document.getElementById('mob-nav-rooms');
  mobNavSettings = document.getElementById('mob-nav-settings');
  mobNavSearch = document.getElementById('mob-nav-search');
  mobNavProfile = document.getElementById('mob-nav-profile');
  themeToggle = document.getElementById('theme-toggle');
  logoutBtn = document.getElementById('logout-btn');
  chatSearch = document.getElementById('chat-search');
  navTabs = document.querySelectorAll('.nav-tab');
  tabContents = document.querySelectorAll('.tab-content');
  roomsList = document.getElementById('rooms-list');
  railRoomsList = document.getElementById('rail-rooms-list');
  usersList = document.getElementById('users-list');
  onlineCount = document.getElementById('online-count');
  themeModal = document.getElementById('theme-modal');
  openThemeBtn = document.getElementById('open-theme-btn');
  railThemeBtn = document.getElementById('rail-theme-btn');
  closeThemeModalBtn = document.getElementById('close-theme-modal-btn');
  activeChatAvatar = document.getElementById('active-chat-avatar');
  activeChatTitle = document.getElementById('active-chat-title');
  activeChatStatus = document.getElementById('active-chat-status');
  mobileBackBtn = document.getElementById('mobile-back-btn');
  scrollBottomBtn = document.getElementById('scroll-bottom-btn');
  watchTogetherBtn = document.getElementById('watch-together-btn');
  watchTogetherPanel = document.getElementById('watch-together-panel');
  watchUrlInput = document.getElementById('watch-url-input');
  watchUrlBar = document.getElementById('watch-url-bar');
  watchLoadBtn = document.getElementById('watch-load-btn');
  watchSyncStatus = document.getElementById('watch-sync-status');
  watchStreamsBar = document.getElementById('watch-streams-bar');
  watchStreamsList = document.getElementById('watch-streams-list');
  watchNewStreamBtn = document.getElementById('watch-new-stream-btn');
  watchHostControls = document.getElementById('watch-host-controls');
  watchViewerBar = document.getElementById('watch-viewer-bar');
  watchViewerLabel = document.getElementById('watch-viewer-label');
  watchViewerResyncBtn = document.getElementById('watch-viewer-resync-btn');
  watchViewerMuteBtn = document.getElementById('watch-viewer-mute-btn');
  watchViewerOwnBtn = document.getElementById('watch-viewer-own-btn');
  watchViewerShield = document.getElementById('watch-viewer-shield');
  watchExpandBtn = document.getElementById('watch-expand-btn');
  watchMinimizeBtn = document.getElementById('watch-minimize-btn');
  watchCloseAllBtn = document.getElementById('watch-close-all-btn');
  watchPlayPauseBtn = document.getElementById('watch-playpause-btn');
  watchBack10Btn = document.getElementById('watch-back10-btn');
  watchFwd10Btn = document.getElementById('watch-fwd10-btn');
  watchSyncNowBtn = document.getElementById('watch-sync-now-btn');
  pinnedBanner = document.getElementById('pinned-banner');
  pinnedBannerClick = document.getElementById('pinned-banner-click');
  pinnedSenderLabel = document.getElementById('pinned-sender-label');
  pinnedPreviewText = document.getElementById('pinned-preview-text');
  unpinBannerBtn = document.getElementById('unpin-banner-btn');
  messagesContainer = document.getElementById('messages-container');
  typingBar = document.getElementById('typing-bar');
  typingText = document.getElementById('typing-text');
  replyBanner = document.getElementById('reply-banner');
  replySender = document.getElementById('reply-sender');
  replyPreview = document.getElementById('reply-preview');
  cancelReplyBtn = document.getElementById('cancel-reply-btn');
  editBanner = document.getElementById('edit-banner');
  editPreview = document.getElementById('edit-preview');
  cancelEditBtn = document.getElementById('cancel-edit-btn');
  messageInput = document.getElementById('message-input');
  sendBtn = document.getElementById('send-btn');
  emojiBtn = document.getElementById('emoji-btn');
  emojiPicker = document.getElementById('emoji-picker');
  toolsBtn = document.getElementById('tools-btn');
  toolsMenu = document.getElementById('tools-menu');
  attachBtn = document.getElementById('attach-btn');
  fileInput = document.getElementById('file-input');
  voiceBtn = document.getElementById('voice-btn');
  pollModal = document.getElementById('poll-modal');
  closePollModalBtn = document.getElementById('close-poll-modal-btn');
  pollQuestionInput = document.getElementById('poll-question-input');
  pollOptionsInputs = document.getElementById('poll-options-inputs');
  addPollOptionBtn = document.getElementById('add-poll-option-btn');
  pollMultiCheck = document.getElementById('poll-multi-check');
  createPollSubmitBtn = document.getElementById('create-poll-submit-btn');
  gamesModal = document.getElementById('games-modal');
  closeGamesModalBtn = document.getElementById('close-games-modal-btn');
  startXoxBtn = document.getElementById('start-xox-btn');
  startRpsBtn = document.getElementById('start-rps-btn');
  startWordRandomBtn = document.getElementById('start-word-random-btn');
  startWordCustomBtn = document.getElementById('start-word-custom-btn');
  customWordInput = document.getElementById('custom-word-input');
  customHintInput = document.getElementById('custom-hint-input');
  recordingBar = document.getElementById('recording-bar');
  recTimer = document.getElementById('rec-timer');
  cancelRecBtn = document.getElementById('cancel-rec-btn');
  sendRecBtn = document.getElementById('send-rec-btn');
  imageModal = document.getElementById('image-modal');
  modalImg = document.getElementById('modal-img');
  closeImageModal = document.getElementById('close-image-modal');
  voiceCallBtn = document.getElementById('voice-call-btn');
  videoCallBtn = document.getElementById('video-call-btn');
  searchChatBtn = document.getElementById('search-chat-btn');
  inChatSearchBar = document.getElementById('in-chat-search-bar');
  inChatSearchInput = document.getElementById('in-chat-search-input');
  searchResultCount = document.getElementById('search-result-count');
  closeInChatSearch = document.getElementById('close-in-chat-search');
  callPickerModal = document.getElementById('call-picker-modal');
  callPickerList = document.getElementById('call-picker-list');
  closeCallPickerBtn = document.getElementById('close-call-picker-btn');
  incomingCallModal = document.getElementById('incoming-call-modal');
  activeCallModal = document.getElementById('active-call-modal');
}

// ==================== PROFILE & SPOTIFY HELPERS ====================
function formatSpotifyLabel(sp) {
  if (!sp || !sp.title) return '';
  return sp.artist ? `${sp.title} — ${sp.artist}` : sp.title;
}

function formatYoutubeLabel(yt) {
  if (!yt || !yt.title) return '';
  return yt.channel ? `${yt.title} — ${yt.channel}` : yt.title;
}

function formatTwitchLabel(tw) {
  if (!tw || (!tw.channel && !tw.title)) return '';
  return tw.channel || tw.title;
}

function normalizeStatusText(raw) {
  let s = (raw || 'Müsait').trim();
  s = s.replace(/^[🟢🔴🎮☕🎧🍿]\s*/u, '').trim();
  return s || 'Müsait';
}

function renderStatusWithIcon(raw) {
  const s = normalizeStatusText(raw);
  const low = s.toLowerCase();
  if (low === 'müsait' || low === 'musait' || low === 'available') {
    return '<i class="fa-solid fa-circle-check status-ico available"></i> Müsait';
  }
  if (low === 'meşgul' || low === 'mesgul' || low === 'busy') {
    return '<i class="fa-solid fa-circle-minus status-ico busy"></i> Meşgul';
  }
  if (low === 'oyunda' || low === 'gaming') {
    return '<i class="fa-solid fa-gamepad status-ico gaming"></i> Oyunda';
  }
  if (low === 'molada' || low === 'break' || low === 'uzakta' || low === 'away' || low === 'idle') {
    return '<i class="fa-solid fa-mug-hot status-ico break"></i> Molada';
  }
  if (low === 'görünmez' || low === 'gorunmez' || low === 'çevrimdışı' || low === 'cevrimdisi' || low === 'offline' || low === 'invisible') {
    return '<i class="fa-regular fa-circle status-ico"></i> Görünmez';
  }
  if (/^(💻|🎮|🎬|🎵|🌐|🖥️|🎨|🧩|📝|📊|📽️|📡|⌨️|💬)\s/.test(s)) {
    return escapeHtml(s);
  }
  return `<i class="fa-solid fa-circle status-ico custom"></i> ${escapeHtml(s)}`;
}

function getPresenceState(statusText, isOnline = true) {
  if (!isOnline) return 'offline';
  const low = normalizeStatusText(statusText).toLowerCase();
  if (low === 'görünmez' || low === 'gorunmez' || low === 'çevrimdışı' || low === 'cevrimdisi' || low === 'offline' || low === 'invisible') {
    return 'offline';
  }
  if (low === 'meşgul' || low === 'mesgul' || low === 'busy' || low === 'dnd' || low === 'rahatsız etmeyin') {
    return 'busy';
  }
  if (low === 'molada' || low === 'uzakta' || low === 'away' || low === 'idle' || low === 'break') {
    return 'away';
  }
  if (low === 'oyunda' || low === 'gaming') {
    return 'gaming';
  }
  return 'available';
}

function getPresenceLabel(state) {
  if (state === 'busy') return 'Meşgul';
  if (state === 'away') return 'Molada';
  if (state === 'gaming') return 'Oyunda';
  if (state === 'offline') return 'Çevrimdışı';
  return 'Çevrimiçi';
}

function applyPresenceDot(dotEl, statusText, isOnline = true) {
  if (!dotEl) return;
  const state = getPresenceState(statusText, isOnline);
  dotEl.classList.remove('is-available', 'is-busy', 'is-away', 'is-gaming', 'is-offline');
  dotEl.classList.add(`is-${state}`);
  dotEl.title = getPresenceLabel(state);
}

function getFileIconInfo(fileName) {
  const name = (fileName || '').toLowerCase();
  if (name.endsWith('.pdf')) return { cls: 'pdf', icon: 'fa-solid fa-file-pdf' };
  if (name.endsWith('.apk')) return { cls: 'apk', icon: 'fa-brands fa-android' };
  if (name.endsWith('.zip') || name.endsWith('.rar') || name.endsWith('.7z') || name.endsWith('.tar') || name.endsWith('.gz')) {
    return { cls: 'zip', icon: 'fa-solid fa-file-zipper' };
  }
  if (name.endsWith('.doc') || name.endsWith('.docx')) return { cls: 'doc', icon: 'fa-solid fa-file-word' };
  if (name.endsWith('.xls') || name.endsWith('.xlsx') || name.endsWith('.csv')) return { cls: 'xls', icon: 'fa-solid fa-file-excel' };
  return { cls: 'default', icon: 'fa-solid fa-file-lines' };
}

let roomInvitesState = [];

function updateFriendsAndInvitesBadge() {
  if (!friendsReqBadge) return;
  const cnt = (friendsState.incoming || []).length + (roomInvitesState || []).length;
  friendsReqBadge.textContent = cnt;
  friendsReqBadge.style.display = cnt > 0 ? 'inline-flex' : 'none';
}

async function loadRoomInvites() {
  if (!currentUser.handle || !currentUser.username) return;
  try {
    const res = await fetch(`/api/rooms/invites?handle=${encodeURIComponent(currentUser.handle)}`);
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.ok && Array.isArray(data.invites)) {
      roomInvitesState = data.invites;
      updateFriendsAndInvitesBadge();
      renderRoomInvitesSection();
    }
  } catch (e) {}
}

function renderRoomInvitesSection() {
  const sec = document.getElementById('room-invites-section');
  const listEl = document.getElementById('room-invites-list');
  if (!sec || !listEl) return;
  const list = Array.isArray(roomInvitesState) ? roomInvitesState : [];
  if (list.length === 0) {
    sec.style.display = 'none';
    listEl.innerHTML = '';
    return;
  }
  sec.style.display = 'block';
  listEl.innerHTML = '';
  list.forEach(inv => {
    const row = document.createElement('div');
    row.className = 'friend-req-card';
    const kindLabel = inv.room_kind === 'group' ? 'Grup' : 'Sunucu';
    row.innerHTML = `
      <div class="avatar sm room-avatar-icon">${renderRoomIconHtml(inv.room_icon, inv.room_avatar_url)}</div>
      <div class="friend-req-info">
        <strong>${escapeHtml(inv.room_name || 'Oda')} <span class="room-kind-pill">${kindLabel}</span></strong>
        <small>${escapeHtml((inv.from_handle || '').split('#')[0])} seni davet etti</small>
      </div>
      <div class="friend-req-actions">
        <button type="button" class="friend-action-accept" title="Katıl"><i class="fa-solid fa-check"></i> Katıl</button>
        <button type="button" class="friend-action-decline" title="Reddet"><i class="fa-solid fa-xmark"></i></button>
      </div>
    `;
    row.querySelector('.friend-action-accept').addEventListener('click', () => respondRoomInvite(inv.id, true));
    row.querySelector('.friend-action-decline').addEventListener('click', () => respondRoomInvite(inv.id, false));
    listEl.appendChild(row);
  });
}

async function respondRoomInvite(inviteId, accept) {
  try {
    const res = await fetch(`/api/rooms/invites/${encodeURIComponent(inviteId)}/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ handle: currentUser.handle, accept: !!accept })
    });
    const data = await res.json();
    if (data.ok) {
      if (Array.isArray(data.invites)) roomInvitesState = data.invites;
      if (Array.isArray(data.rooms)) {
        rooms = data.rooms;
        renderRoomsList();
      }
      updateFriendsAndInvitesBadge();
      renderRoomInvitesSection();
      if (accept && data.room) {
        if (friendsModal) friendsModal.style.display = 'none';
        showToast(`"${data.room.name}" odasına katıldın!`);
        await switchChat(data.room.id, data.room.name, false);
      } else {
        showToast('Davet reddedildi.');
      }
    } else {
      showToast(data.error || 'Davet yanıtlanamadı.');
    }
  } catch (e) {
    showToast('Davet yanıtlanırken hata oluştu.');
  }
}

function getFriendHandleSet() {
  const list = (friendsState && Array.isArray(friendsState.friends)) ? friendsState.friends : [];
  return new Set(list.map(f => String(f.handle || '').toLowerCase()).filter(Boolean));
}

function isFriendHandle(handle) {
  return Boolean(handle && getFriendHandleSet().has(String(handle).toLowerCase()));
}

function getOnlineFriends() {
  const fset = getFriendHandleSet();
  return (onlineUsers || []).filter(u => u && u.handle && fset.has(u.handle.toLowerCase()));
}

function getSidebarFriendItems() {
  const friends = (friendsState && Array.isArray(friendsState.friends)) ? friendsState.friends : [];
  const onlineMap = new Map();
  (onlineUsers || []).forEach(u => {
    if (u && u.handle) onlineMap.set(u.handle.toLowerCase(), u);
  });
  const myLow = (currentUser.handle || '').toLowerCase();
  const seen = new Set();
  const items = [];
  friends.forEach(fr => {
    const cleanHandle = (fr && fr.handle ? String(fr.handle).trim() : '');
    const low = cleanHandle.toLowerCase();
    if (!low || low === myLow || seen.has(low)) return;
    seen.add(low);
    const live = onlineMap.get(low);
    const parts = cleanHandle.split('#');
    const uname = (live && live.username) || fr.username || parts[0] || cleanHandle;
    const tag = (live && live.tag) || fr.tag || parts[1] || '0000';
    items.push({
      handle: cleanHandle,
      username: uname,
      tag,
      color: (live && live.color) || fr.color || '',
      avatar_url: (live && live.avatar_url) || fr.avatar_url || '',
      status_text: (live && live.status_text) || fr.status_text || '',
      spotify_track: (live && live.spotify_track) || {},
      youtube_track: (live && live.youtube_track) || {},
      twitch_track: (live && live.twitch_track) || {},
      online: Boolean(live)
    });
  });
  items.sort((a, b) => Number(b.online) - Number(a.online));
  return items;
}

async function loadFriends() {
  if (!currentUser.handle || !currentUser.username) return;
  try {
    const res = await fetch(`/api/friends?handle=${encodeURIComponent(currentUser.handle)}`);
    if (!res.ok) return;
    friendsState = await res.json();
    updateFriendsAndInvitesBadge();
    renderFriendsModal();
    renderUsersList();
  } catch (e) {}
}

async function sendFriendRequest(targetHandle) {
  const clean = (targetHandle || '').trim();
  if (!clean || !clean.includes('#')) {
    showToast('Geçerli bir kullanıcı ID girin (ör: Ahmet#1234).');
    return;
  }
  try {
    const res = await fetch('/api/friends/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ from_handle: currentUser.handle, to_handle: clean })
    });
    const data = await res.json();
    if (data.ok) {
      showToast(data.auto_accepted ? `${clean.split('#')[0]} ile arkadaş oldunuz!` : `${clean} kişisine arkadaşlık isteği gönderildi.`);
      if (friendHandleInput) friendHandleInput.value = '';
      await loadFriends();
    } else {
      showToast(data.error || 'İstek gönderilemedi.');
    }
  } catch (e) {
    showToast('İstek gönderilemedi.');
  }
}

async function respondFriendRequest(requestId, accept) {
  try {
    const res = await fetch('/api/friends/respond', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ request_id: requestId, handle: currentUser.handle, accept })
    });
    const data = await res.json();
    if (data.ok) {
      showToast(accept ? 'Arkadaşlık isteği kabul edildi.' : 'Arkadaşlık isteği reddedildi.');
      await loadFriends();
    } else {
      showToast(data.error || 'İşlem başarısız.');
    }
  } catch (e) {
    showToast('İşlem başarısız.');
  }
}

async function removeFriend(friendHandle) {
  try {
    const res = await fetch('/api/friends/remove', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ handle: currentUser.handle, friend_handle: friendHandle })
    });
    const data = await res.json();
    if (data.ok) {
      showToast('Arkadaşlıktan çıkarıldı.');
      await loadFriends();
    }
  } catch (e) {}
}

function renderFriendsModal() {
  if (!friendsIncomingList || !friendsOutgoingList || !friendsListContainer) return;

  const incoming = friendsState.incoming || [];
  friendsIncomingList.innerHTML = incoming.length === 0
    ? '<div class="friends-empty">Bekleyen gelen istek yok.</div>'
    : '';
  incoming.forEach(req => {
    const row = document.createElement('div');
    row.className = 'friend-req-card';
    const name = req.from_handle.split('#')[0];
    const prof = req.profile || {};
    row.innerHTML = `
      <div class="avatar sm friend-av"></div>
      <div class="friend-req-info">
        <strong>${escapeHtml(name)}</strong>
        <small>${escapeHtml(req.from_handle)}</small>
      </div>
      <div class="friend-req-actions">
        <button type="button" class="friend-action-accept" title="Kabul Et"><i class="fa-solid fa-check"></i> Kabul</button>
        <button type="button" class="friend-action-decline" title="Reddet"><i class="fa-solid fa-xmark"></i></button>
      </div>
    `;
    setAvatarElement(row.querySelector('.friend-av'), name, prof.color, prof.avatar_url);
    row.querySelector('.friend-action-accept').addEventListener('click', () => respondFriendRequest(req.id, true));
    row.querySelector('.friend-action-decline').addEventListener('click', () => respondFriendRequest(req.id, false));
    friendsIncomingList.appendChild(row);
  });

  const outgoing = friendsState.outgoing || [];
  friendsOutgoingList.innerHTML = outgoing.length === 0
    ? '<div class="friends-empty">Gönderilen bekleyen istek yok.</div>'
    : '';
  outgoing.forEach(req => {
    const row = document.createElement('div');
    row.className = 'friend-req-card';
    const name = req.to_handle.split('#')[0];
    const prof = req.profile || {};
    row.innerHTML = `
      <div class="avatar sm friend-av"></div>
      <div class="friend-req-info">
        <strong>${escapeHtml(name)}</strong>
        <small>${escapeHtml(req.to_handle)}</small>
      </div>
      <span class="friend-pending-pill">Bekliyor</span>
    `;
    setAvatarElement(row.querySelector('.friend-av'), name, prof.color, prof.avatar_url);
    friendsOutgoingList.appendChild(row);
  });

  const friends = friendsState.friends || [];
  friendsListContainer.innerHTML = friends.length === 0
    ? '<div class="friends-empty">Henüz arkadaş eklenmemiş.</div>'
    : '';
  friends.forEach(fr => {
    const row = document.createElement('div');
    row.className = 'friend-req-card';
    const name = fr.handle.split('#')[0];
    row.innerHTML = `
      <div class="avatar sm friend-av"></div>
      <div class="friend-req-info">
        <strong>${escapeHtml(name)}</strong>
        <small>${escapeHtml(fr.handle)}</small>
      </div>
      <div class="friend-req-actions">
        <button type="button" class="friend-action-dm" title="Mesaj Gönder"><i class="fa-solid fa-message"></i></button>
        <button type="button" class="friend-action-decline" title="Arkadaşlıktan Çıkar"><i class="fa-solid fa-user-minus"></i></button>
      </div>
    `;
    setAvatarElement(row.querySelector('.friend-av'), name, fr.color, fr.avatar_url);
    row.querySelector('.friend-action-dm').addEventListener('click', () => {
      if (friendsModal) friendsModal.style.display = 'none';
      switchChat(getDmRoomId(currentUser.handle, fr.handle), name, true, fr.handle);
    });
    row.querySelector('.friend-action-decline').addEventListener('click', () => removeFriend(fr.handle));
    friendsListContainer.appendChild(row);
  });
}

function getProfileFor(handleOrName) {
  if (!handleOrName) return null;
  const key = handleOrName.toLowerCase();
  if (profilesMap[key]) return profilesMap[key];
  const exactOnline = onlineUsers.find(u => u.handle.toLowerCase() === key || u.username.toLowerCase() === key);
  if (exactOnline) {
    return {
      avatar_url: exactOnline.avatar_url || '',
      status_text: exactOnline.status_text || 'Müsait',
      color: exactOnline.color || stringToColor(exactOnline.username),
      spotify_track: exactOnline.spotify_track || {},
      youtube_track: exactOnline.youtube_track || {},
      twitch_track: exactOnline.twitch_track || {}
    };
  }
  const byName = Object.values(profilesMap).find(p => p.handle && p.handle.split('#')[0].toLowerCase() === key.split('#')[0]);
  return byName || null;
}

function setAvatarElement(el, name, customColor, avatarUrl) {
  if (!el) return;
  const bg = customColor || stringToColor(name);
  el.style.background = bg;
  if (avatarUrl) {
    el.innerHTML = `<img src="${escapeHtml(avatarUrl)}" class="avatar-img" alt="${escapeHtml(name || '')}">`;
  } else {
    el.textContent = getInitials(name);
  }
}

function refreshMyProfileUI() {
  setAvatarElement(myAvatar, currentUser.username, currentUser.color, currentUser.avatar_url);
  const myDot = document.getElementById('my-avatar-presence-dot');
  const onlineNow = (socket && socket.readyState === WebSocket.OPEN) || isSocketOnline;
  applyPresenceDot(myDot, currentUser.status_text || 'Müsait', onlineNow);
  const openProfBtn = document.getElementById('open-profile-btn');
  if (openProfBtn) {
    openProfBtn.title = `${currentUser.username || 'Kullanıcı'} • ${normalizeStatusText(currentUser.status_text || 'Müsait')}`;
  }
  if (myNameDisplay) myNameDisplay.textContent = currentUser.username;
  if (myStatusText) myStatusText.innerHTML = renderStatusWithIcon(currentUser.status_text || 'Müsait');
  if (mySpotifyBadge) {
    const spLabel = formatSpotifyLabel(currentUser.spotify_track);
    if (spLabel) {
      mySpotifyBadge.style.display = 'inline-flex';
      mySpotifyBadge.innerHTML = `<i class="fa-brands fa-spotify"></i> <span>${escapeHtml(spLabel)}</span>`;
      mySpotifyBadge.title = `Spotify: ${spLabel}`;
    } else {
      mySpotifyBadge.style.display = 'none';
      mySpotifyBadge.innerHTML = '';
    }
  }
  if (myYoutubeBadge) {
    const ytLabel = formatYoutubeLabel(currentUser.youtube_track);
    if (ytLabel) {
      myYoutubeBadge.style.display = 'inline-flex';
      myYoutubeBadge.innerHTML = `<i class="fa-brands fa-youtube"></i> <span>${escapeHtml(ytLabel)}</span>`;
      myYoutubeBadge.title = `YouTube: ${ytLabel}`;
    } else {
      myYoutubeBadge.style.display = 'none';
      myYoutubeBadge.innerHTML = '';
    }
  }
  if (myTwitchBadge) {
    const twLabel = formatTwitchLabel(currentUser.twitch_track);
    if (twLabel) {
      myTwitchBadge.style.display = 'inline-flex';
      myTwitchBadge.innerHTML = `<i class="fa-brands fa-twitch"></i> <span>${escapeHtml(twLabel)}</span>`;
      myTwitchBadge.title = `Twitch: ${twLabel}`;
    } else {
      myTwitchBadge.style.display = 'none';
      myTwitchBadge.innerHTML = '';
    }
  }
}

function refreshMessageAvatars(targetHandle = null) {
  const targetKey = targetHandle ? targetHandle.toLowerCase() : null;
  const targetShort = targetKey ? targetKey.split('#')[0] : null;
  document.querySelectorAll('.msg-sender-avatar').forEach(el => {
    const h = el.dataset.senderHandle || '';
    if (!h) return;
    const hKey = h.toLowerCase();
    const hShort = hKey.split('#')[0];
    if (targetKey && hKey !== targetKey && hShort !== targetShort) return;
    const prof = getProfileFor(h);
    setAvatarElement(el, h.split('#')[0], prof && prof.color, prof && prof.avatar_url);
  });
}

async function loadProfiles() {
  try {
    const res = await fetch('/api/profiles');
    if (res.ok) {
      const data = await res.json();
      Object.entries(data || {}).forEach(([h, p]) => {
        profilesMap[h.toLowerCase()] = { ...p, handle: h };
        if (h.toLowerCase() === currentUser.handle.toLowerCase()) {
          if (p.avatar_url !== undefined) {
            currentUser.avatar_url = p.avatar_url || '';
            localStorage.setItem('chat_avatar_url', currentUser.avatar_url);
          }
          if (p.status_text) {
            currentUser.status_text = p.status_text;
            localStorage.setItem('chat_status_text', currentUser.status_text);
          }
          if (p.color) {
            currentUser.color = p.color;
            localStorage.setItem('chat_color', currentUser.color);
          }
          if (p.spotify_track && p.spotify_track.title) {
            currentUser.spotify_track = p.spotify_track;
            localStorage.setItem('chat_spotify_track', JSON.stringify(p.spotify_track));
          }
          if (p.youtube_track && p.youtube_track.title) {
            currentUser.youtube_track = p.youtube_track;
            localStorage.setItem('chat_youtube_track', JSON.stringify(p.youtube_track));
          }
          if (p.twitch_track && (p.twitch_track.channel || p.twitch_track.title)) {
            currentUser.twitch_track = p.twitch_track;
            localStorage.setItem('chat_twitch_track', JSON.stringify(p.twitch_track));
          }
        }
      });
      refreshMyProfileUI();
      renderUsersList();
      updateActiveChatStatus();
      refreshMessageAvatars();
    }
  } catch (e) {}
}

// ==================== THEME MANAGEMENT ====================
function initTheme() {
  const savedPreset = localStorage.getItem('chat_theme_preset') || (localStorage.getItem('chat_theme') === 'light' ? 'light' : 'obsidian');
  applyThemePreset(savedPreset);
  const savedWp = localStorage.getItem('chat_wallpaper') || 'default';
  applyWallpaper(savedWp);
}

function applyWallpaper(wp) {
  const normalized = wp === 'stars' ? 'dots' : (wp || 'default');
  document.body.classList.remove('wp-default', 'wp-aurora', 'wp-grid', 'wp-dots', 'wp-stars', 'wp-waves', 'wp-solid');
  document.body.classList.add(`wp-${normalized}`);
  localStorage.setItem('chat_wallpaper', normalized);
  document.querySelectorAll('[data-wallpaper]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.wallpaper === normalized);
  });
}

function spawnFloatingCallEmoji(emoji) {
  const box = document.getElementById('active-call-screen-box');
  if (!box || !emoji) return;
  const labelMap = {
    love: '<i class="fa-solid fa-heart" style="color:#f43f5e;"></i>',
    laugh: '<i class="fa-solid fa-face-laugh" style="color:#f59e0b;"></i>',
    fire: '<i class="fa-solid fa-fire" style="color:#fb923c;"></i>',
    clap: '<i class="fa-solid fa-hands-clapping" style="color:#38bdf8;"></i>'
  };
  const el = document.createElement('div');
  el.className = 'floating-call-emoji';
  if (labelMap[emoji]) el.innerHTML = labelMap[emoji];
  else el.textContent = emoji;
  el.style.left = `${20 + Math.random() * 60}%`;
  box.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

function applyThemePreset(preset) {
  const normalized = preset === 'midnight' ? 'obsidian' : (preset || 'obsidian');
  document.body.classList.remove(
    'light-theme',
    'dark-theme',
    'theme-obsidian',
    'theme-midnight',
    'theme-emerald',
    'theme-crimson',
    'theme-amber',
    'theme-ocean',
    'theme-cyberpunk'
  );
  if (normalized === 'light') {
    document.body.classList.add('light-theme');
    if (themeToggle) themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    localStorage.setItem('chat_theme', 'light');
  } else {
    document.body.classList.add('dark-theme');
    if (['emerald', 'crimson', 'amber', 'ocean', 'cyberpunk'].includes(normalized)) {
      document.body.classList.add(`theme-${normalized}`);
    } else {
      document.body.classList.add('theme-obsidian');
    }
    if (themeToggle) themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
    localStorage.setItem('chat_theme', 'dark');
  }
  localStorage.setItem('chat_theme_preset', normalized);
  document.querySelectorAll('.theme-option-card').forEach(card => {
    card.classList.toggle('active', card.dataset.themePreset === normalized);
  });
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    const computedBg = getComputedStyle(document.body).getPropertyValue('--bg-app').trim();
    if (computedBg) themeMeta.setAttribute('content', computedBg);
  }
}

function applyTheme(theme) {
  applyThemePreset(theme === 'light' ? 'light' : 'obsidian');
}

// ==================== INITIALIZATION & LOGIN ====================
function initApp() {
  cacheDomElements();
  initTheme();

  if (userTagInput) {
    userTagInput.value = currentUser.tag;
    userTagInput.addEventListener('input', () => {
      userTagInput.value = userTagInput.value.replace(/\D/g, '').slice(0, 4);
    });
  }
  if (randomTagBtn) {
    randomTagBtn.addEventListener('click', () => {
      const rand = String(Math.floor(1000 + Math.random() * 9000));
      if (userTagInput) userTagInput.value = rand;
      currentUser.tag = rand;
    });
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.body.classList.contains('light-theme') ? 'light' : 'dark';
      applyTheme(current === 'light' ? 'dark' : 'light');
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = usernameInput.value.trim();
      if (!val) return;
      let tagVal = userTagInput ? userTagInput.value.trim() : '';
      if (!tagVal || tagVal.length !== 4) {
        tagVal = String(Math.floor(1000 + Math.random() * 9000));
      }

      const prevName = localStorage.getItem('chat_username') || '';
      if (!localStorage.getItem('chat_color') || prevName !== val) {
        currentUser.color = pickRandomAvatarColor();
      }
      currentUser.username = val;
      currentUser.tag = tagVal;
      localStorage.setItem('chat_username', currentUser.username);
      localStorage.setItem('chat_tag', currentUser.tag);
      localStorage.setItem('chat_color', currentUser.color);
      unlockAudio();
      enterApp();
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      if (confirm(t('confirm_logout', 'Çıkış yapmak istediğinize emin misiniz?'))) {
        localStorage.removeItem('chat_username');
        localStorage.removeItem('chat_color');
        if (socket) socket.close();
        location.reload();
      }
    });
  }

  setupEventListeners();
  initDesktopActivityBridge();

  const savedLang = localStorage.getItem('chat_lang');
  if (!savedLang || !I18N_DICT[savedLang]) {
    applyLanguage('en', false);
    if (loginModal) loginModal.style.display = 'none';
    openLanguagePickerModal(false);
  } else {
    applyLanguage(savedLang, false);
    if (currentUser.username) {
      enterApp();
    } else {
      if (loginModal) loginModal.style.display = 'flex';
    }
  }
}

function enterApp() {
  if (loginModal) loginModal.style.display = 'none';
  if (appLayout) appLayout.style.display = 'flex';

  refreshMyProfileUI();
  if (myTagDisplay) {
    myTagDisplay.innerHTML = `#${currentUser.tag} <i class="fa-regular fa-copy"></i>`;
    myTagDisplay.onclick = (e) => {
      e.stopPropagation();
      navigator.clipboard.writeText(currentUser.handle).then(() => {
        showToast(`ID Kopyalandı: ${currentUser.handle}`);
      }).catch(() => {
        showToast(currentUser.handle);
      });
    };
  }

  initNotifications();
  initEmojiPicker();
  loadStickersAndFavorites();
  loadIceServers();
  loadProfiles();

  renderRoomsList();
  loadRooms().finally(async () => {
    connectWebSocket();
    const urlParams = new URLSearchParams(location.search);
    const joinRoomId = urlParams.get('join');
    const joinCode = urlParams.get('code');
    if (joinRoomId && joinCode) {
      try {
        const res = await fetch('/api/rooms/join_invite', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ room_id: joinRoomId, code: joinCode, handle: currentUser.handle })
        });
        const jData = await res.json();
        if (jData.ok && jData.room) {
          if (Array.isArray(jData.rooms)) rooms = jData.rooms;
          renderRoomsList();
          history.replaceState({}, '', '/');
          switchChat(jData.room.id, jData.room.name, false);
          showToast(`${jData.room.name} odasına davetle katıldınız!`);
          return;
        } else if (jData.error) {
          showToast(jData.error);
        }
      } catch (e) {}
    }
    selectFirstAvailableRoomOrEmpty();
  });
}

// ==================== WEBSOCKET ====================
let wsReconnectTimer = null;
let wsHeartbeatTimer = null;
let wsReconnectAttempt = 0;
let wsHasConnectedOnce = false;
let isSocketOnline = false;
let isAccountDeleting = false;

function connectWebSocket() {
  if (isAccountDeleting) return;
  if (wsReconnectTimer) {
    clearTimeout(wsReconnectTimer);
    wsReconnectTimer = null;
  }
  if (wsHeartbeatTimer) {
    clearInterval(wsHeartbeatTimer);
    wsHeartbeatTimer = null;
  }
  if (socket) {
    try {
      socket.onclose = null;
      socket.onerror = null;
      if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
        socket.close();
      }
    } catch (e) {}
  }

  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${location.host}/ws?username=${encodeURIComponent(currentUser.username)}&tag=${encodeURIComponent(currentUser.tag)}&status=${encodeURIComponent(currentUser.status_text || 'Müsait')}&color=${encodeURIComponent(currentUser.color || '#10b981')}`;

  socket = new WebSocket(wsUrl);

  socket.onopen = () => {
    console.log('WebSocket bağlandı:', currentUser.handle);
    const isReconnect = wsHasConnectedOnce;
    wsHasConnectedOnce = true;
    wsReconnectAttempt = 0;
    isSocketOnline = true;
    refreshMyProfileUI();

    if (wsHeartbeatTimer) clearInterval(wsHeartbeatTimer);
    wsHeartbeatTimer = setInterval(() => {
      if (socket && socket.readyState === WebSocket.OPEN) {
        try {
          socket.send(JSON.stringify({ action: 'ping' }));
        } catch (e) {}
      }
    }, 25000);

    loadFriends();
    loadRoomInvites();
    if (activeChat.id) {
      socket.send(JSON.stringify({ action: 'join_room', room_id: activeChat.id }));
      if (isReconnect) {
        loadMessages(activeChat.id);
      }
    }
    if ((currentUser.spotify_track && currentUser.spotify_track.title) || (currentUser.youtube_track && currentUser.youtube_track.title) || (currentUser.twitch_track && (currentUser.twitch_track.channel || currentUser.twitch_track.title))) {
      socket.send(JSON.stringify({
        action: 'update_profile',
        status_text: currentUser.status_text,
        color: currentUser.color,
        spotify_track: currentUser.spotify_track,
        youtube_track: currentUser.youtube_track,
        twitch_track: currentUser.twitch_track
      }));
    } else if (desktopActivityEnabled && lastDesktopActivity && lastDesktopActivity.active) {
      applyDesktopActivityStatus(lastDesktopActivity);
    }
  };

  socket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (data && data.type === 'pong') return;
      handleSocketMessage(data);
    } catch (e) {
      console.error('Mesaj parse hatası:', e);
    }
  };

  socket.onerror = () => {
    if (socket && socket.readyState !== WebSocket.CLOSING && socket.readyState !== WebSocket.CLOSED) {
      try { socket.close(); } catch (e) {}
    }
  };

  socket.onclose = () => {
    isSocketOnline = false;
    refreshMyProfileUI();
    if (wsHeartbeatTimer) {
      clearInterval(wsHeartbeatTimer);
      wsHeartbeatTimer = null;
    }
    if (isAccountDeleting) return;
    if (wsReconnectTimer) return;
    const delay = Math.min(10000, Math.round(1500 * Math.pow(1.6, Math.min(wsReconnectAttempt, 5))));
    wsReconnectAttempt++;
    console.warn(`WebSocket koptu, ${delay}ms sonra yeniden bağlanılıyor...`);
    wsReconnectTimer = setTimeout(() => {
      wsReconnectTimer = null;
      connectWebSocket();
    }, delay);
  };
}

function handleSocketMessage(data) {
  if (data.type === 'online_users') {
    const rawUsers = data.users || [];
    rawUsers.forEach(u => {
      if (u && typeof u === 'object' && u.handle) {
        profilesMap[u.handle.toLowerCase()] = {
          handle: u.handle,
          avatar_url: u.avatar_url || '',
          status_text: u.status_text || 'Müsait',
          color: u.color || stringToColor(u.username),
          spotify_track: u.spotify_track || {},
          youtube_track: u.youtube_track || {},
          twitch_track: u.twitch_track || {}
        };
      }
    });

    onlineUsers = rawUsers
      .map(u => typeof u === 'string' ? { username: u.split('#')[0], tag: u.split('#')[1] || '0000', handle: u } : u)
      .filter(u => u.handle.toLowerCase() !== currentUser.handle.toLowerCase());

    if (onlineCount) onlineCount.textContent = getOnlineFriends().length;
    renderUsersList();
    updateActiveChatStatus();
    refreshMessageAvatars();
  } else if (data.type === 'profile_updated') {
    if (data.handle && data.profile) {
      profilesMap[data.handle.toLowerCase()] = { ...data.profile, handle: data.handle };
      if (data.handle.toLowerCase() === currentUser.handle.toLowerCase()) {
        currentUser.avatar_url = data.profile.avatar_url || '';
        currentUser.status_text = data.profile.status_text || 'Müsait';
        currentUser.color = data.profile.color || currentUser.color;
        currentUser.spotify_track = data.profile.spotify_track || {};
        currentUser.youtube_track = data.profile.youtube_track || {};
        currentUser.twitch_track = data.profile.twitch_track || {};
        localStorage.setItem('chat_avatar_url', currentUser.avatar_url);
        localStorage.setItem('chat_status_text', currentUser.status_text);
        localStorage.setItem('chat_color', currentUser.color);
        localStorage.setItem('chat_spotify_track', JSON.stringify(currentUser.spotify_track));
        localStorage.setItem('chat_youtube_track', JSON.stringify(currentUser.youtube_track));
        localStorage.setItem('chat_twitch_track', JSON.stringify(currentUser.twitch_track));
        refreshMyProfileUI();
      }
      renderUsersList();
      updateActiveChatStatus();
      refreshMessageAvatars(data.handle);
    }
  } else if (data.type === 'new_message') {
    const quietSub = findSubchannelById(data.room_id);
    const isQuietRoom = !!(quietSub && quietSub.channel && quietSub.channel.channel_type === 'quiet');
    if (currentCall && currentCall.peerUser && data.room_id === getCurrentCallChatRoomId()) {
      pushInCallFeedMessage(data);
    }
    if (data.room_id === activeChat.id) {
      appendMessage(data);
      scrollToBottom();
      if (activeChat.channelType === 'poll') updateSubPollCount();
      if (data.sender !== currentUser.handle && data.sender !== currentUser.username) {
        if (!isQuietRoom) {
          playNotificationSound();
          const displaySender = data.sender.split('#')[0];
          sendSystemNotification(`💬 ${displaySender}`, data.content || 'Yeni bildirim');
          startTitleFlash(`💬 ${displaySender}: ${data.content || 'Yeni Mesaj'}`);
        }
        markActiveRoomAsRead();
      }
    } else {
      unreadCounts[data.room_id] = (unreadCounts[data.room_id] || 0) + 1;
      updateBadge(data.room_id);
      if (!isQuietRoom) {
        playNotificationSound();
        const displaySender = data.sender.split('#')[0];
        sendSystemNotification(`💬 ${displaySender}`, data.content || 'Yeni mesaj');
        startTitleFlash(`🔔 (1) Yeni Mesaj - ${displaySender}`);
      }
    }
  } else if (data.type === 'message_edited') {
    if (data.room_id === activeChat.id) {
      handleMessageEditedDOM(data.msg_id, data.content);
    }
  } else if (data.type === 'message_deleted') {
    if (data.room_id === activeChat.id) {
      handleMessageDeletedDOM(data.msg_id);
    }
  } else if (data.type === 'message_pinned') {
    if (data.room_id === activeChat.id) {
      renderPinnedBanner(data.pinned);
    }
  } else if (data.type === 'message_unpinned') {
    if (data.room_id === activeChat.id) {
      renderPinnedBanner(null);
    }
  } else if (data.type === 'poll_updated' || data.type === 'game_updated') {
    if (data.room_id === activeChat.id) {
      updateMessageExtraDOM(data.msg_id, data.extra_data);
    }
  } else if (data.type === 'game_invite_received') {
    const chName = (data.challenger || '').split('#')[0] || 'Bir oyuncu';
    showToast(`🎮 ${chName} seni ${data.title || 'mini oyun'} oynamaya davet etti!`);
    playNotificationSound();
  } else if (data.type === 'watch_sync') {
    if (data.room_id === activeChat.id) {
      handleIncomingWatchSync(data);
    }
  } else if (data.type === 'broadcast_alert') {
    if (data.host_handle && data.host_handle.toLowerCase() === currentUser.handle.toLowerCase()) {
      showToast('🔴 Yayının başladı! Çevrimiçi herkese bildirim gönderildi.');
    } else {
      showBroadcastAlert(data);
    }
  } else if (data.type === 'rooms_updated') {
    if (Array.isArray(data.rooms)) {
      rooms = data.rooms;
      renderRoomsList();
      const targetSrvId = activeChat.parentRoomId || activeChat.id;
      const curRoom = rooms.find(r => r.id === targetSrvId);
      if (!activeChat.isDirect && curRoom && serverBotsBadge) {
        const cnt = Number(curRoom.active_bots_count || 0);
        serverBotsBadge.textContent = String(cnt);
        serverBotsBadge.style.display = cnt > 0 ? 'inline-flex' : 'none';
      }
      if (activeChat.parentRoomId) {
        const subHit = findSubchannelById(activeChat.id);
        if (subHit) {
          activeChat.subchannel = subHit.channel;
          renderSubchannelWorkspace();
        }
      }
    }
  } else if (data.type === 'subchannels_updated') {
    if (data.parent_room_id && Array.isArray(data.subchannels)) {
      const idx = rooms.findIndex(r => r.id === data.parent_room_id);
      if (idx >= 0) {
        rooms[idx] = { ...rooms[idx], subchannels: data.subchannels };
      }
      renderRoomsList();
      if (activeChat.parentRoomId === data.parent_room_id) {
        const subHit = findSubchannelById(activeChat.id);
        if (subHit) {
          activeChat.subchannel = subHit.channel;
          activeChat.name = subHit.channel.name;
          if (activeChatTitle) activeChatTitle.textContent = subHit.channel.name;
          renderSubchannelWorkspace();
        }
      }
      if (typeof window.refreshServerChannelsTab === 'function') {
        window.refreshServerChannelsTab(data.parent_room_id, data.subchannels);
      }
    }
  } else if (data.type === 'subchannel_deleted') {
    if (data.channel_id && activeChat.id === data.channel_id) {
      const parentRoom = rooms.find(r => r.id === data.parent_room_id);
      showToast('Bu alt kanal kurucu tarafından silindi.');
      if (currentVoiceRoomId === data.channel_id) leaveVoiceChannel();
      if (parentRoom) switchChat(parentRoom.id, parentRoom.name, false);
      else selectFirstAvailableRoomOrEmpty();
    }
  } else if (data.type === 'room_settings_updated') {
    if (data.room && data.room.id) {
      const idx = rooms.findIndex(r => r.id === data.room.id);
      if (idx >= 0) rooms[idx] = { ...rooms[idx], ...data.room };
      renderRoomsList();
      if (activeChat.id === data.room.id || activeChat.parentRoomId === data.room.id) {
        if (activeChat.id === data.room.id) {
          activeChat.name = data.room.name || activeChat.name;
          if (activeChatTitle) activeChatTitle.textContent = activeChat.name;
          if (activeChatAvatar) {
            const hasRoomPhoto = Boolean(data.room.avatar_url);
            activeChatAvatar.innerHTML = renderRoomIconHtml(data.room.icon, hasRoomPhoto ? data.room.avatar_url : '');
            activeChatAvatar.style.background = hasRoomPhoto ? 'transparent' : 'var(--accent)';
          }
          if (activeChatStatus) {
            const lockTxt = data.room.invite_only ? 'Davetle Özel Oda • ' : '';
            activeChatStatus.textContent = lockTxt + (data.room.description || 'Herkes için sohbet odası');
          }
        }
        if (serverBotsBadge) {
          const cnt = Number(data.room.active_bots_count || 0);
          serverBotsBadge.textContent = String(cnt);
          serverBotsBadge.style.display = cnt > 0 ? 'inline-flex' : 'none';
        }
      }
      const ginfoModal = document.getElementById('group-info-modal');
      if (ginfoModal && ginfoModal.style.display === 'flex' && typeof window.openGroupInfoModal === 'function') {
        if (ginfoModal.dataset.roomId === data.room.id) {
          window.openGroupInfoModal(data.room.id, true);
        }
      }
    }
  } else if (data.type === 'room_kicked') {
    showToast(`"${data.room_name || 'Sunucu'}" sunucusundan çıkarıldınız.`);
    if (data.room_id && (activeChat.id === data.room_id || activeChat.parentRoomId === data.room_id)) {
      loadRooms().then(() => selectFirstAvailableRoomOrEmpty());
    } else {
      loadRooms();
    }
  } else if (data.type === 'room_cleared') {
    if (data.room_id === activeChat.id && Array.isArray(data.cleared_ids)) {
      data.cleared_ids.forEach(cid => handleMessageDeletedDOM(cid));
    }
  } else if (data.type === 'room_deleted') {
    if (data.room_id) {
      rooms = rooms.filter(r => r.id !== data.room_id);
      renderRoomsList();
      if (activeChat.id === data.room_id || activeChat.parentRoomId === data.room_id) {
        showToast('Bu özel oda kurucusu tarafından silindi.');
        selectFirstAvailableRoomOrEmpty();
      }
    }
  } else if (data.type === 'account_deleted') {
    if (data.handle) {
      delete profilesMap[data.handle.toLowerCase()];
      if (typeof loadFriends === 'function') loadFriends();
      if (typeof loadRooms === 'function') loadRooms();
      renderUsersList();
    }
  } else if (data.type === 'voice_rooms_update') {
    voiceRoomsMap = data.voice_rooms || {};
    renderVoiceChannelBox();
    renderRoomsList();
    if (activeChat.channelType === 'voice') renderVoiceSubchannelStage();
  } else if (data.type === 'screen_shares_snapshot') {
    screenSharesMap = data.screen_shares || {};
    renderRoomsList();
    if (activeChat.channelType === 'netflix') renderCinemaScreenStage();
    if (activeChat.channelType === 'voice') renderVoiceSubchannelStage();
  } else if (data.type === 'screen_share_state') {
    if (data.room_id) {
      if (data.share) {
        screenSharesMap[data.room_id] = data.share;
      } else {
        delete screenSharesMap[data.room_id];
        if (screenViewerRoomId === data.room_id) {
          resetScreenViewerState(false);
          showToast('Ekran paylaşımı sonlandırıldı.');
        }
      }
      renderRoomsList();
      if (activeChat.id === data.room_id) {
        if (activeChat.channelType === 'netflix') renderCinemaScreenStage();
        if (activeChat.channelType === 'voice') renderVoiceSubchannelStage();
      }
    }
  } else if (data.type === 'screen_viewer_joined') {
    handleScreenViewerJoined(data);
  } else if (data.type === 'screen_viewer_left') {
    handleScreenViewerLeft(data);
  } else if (data.type === 'screen_signal') {
    handleScreenSignal(data);
  } else if (data.type === 'voice_joined') {
    handleVoiceJoined(data);
  } else if (data.type === 'voice_peer_joined') {
    handleVoicePeerJoined(data);
  } else if (data.type === 'voice_peer_left') {
    handleVoicePeerLeft(data);
  } else if (data.type === 'voice_signal') {
    handleVoiceSignal(data);
  } else if (data.type === 'toast_error') {
    showToast(data.message || 'İşlem gerçekleştirilemedi.');
  } else if (data.type === 'friends_updated') {
    loadFriends();
    if (data.event === 'incoming_request' && data.from_handle) {
      showToast(`${data.from_handle.split('#')[0]} arkadaşlık isteği gönderdi.`);
    } else if (data.event === 'accepted' && data.to_handle) {
      showToast('Arkadaşlık isteği kabul edildi.');
    }
  } else if (data.type === 'room_invite_received') {
    if (Array.isArray(data.invites)) {
      roomInvitesState = data.invites;
    } else if (data.invite) {
      roomInvitesState = [data.invite, ...roomInvitesState.filter(x => x.id !== data.invite.id)];
    }
    updateFriendsAndInvitesBadge();
    renderRoomInvitesSection();
    if (data.invite && typeof showRoomInviteToast === 'function') {
      showRoomInviteToast(data.invite);
    }
  } else if (data.type === 'room_invites_updated') {
    if (Array.isArray(data.invites)) {
      roomInvitesState = data.invites;
      updateFriendsAndInvitesBadge();
      renderRoomInvitesSection();
    }
  } else if (data.type === 'room_invite_responded') {
    const who = (data.to_handle || '').split('#')[0] || 'Kullanıcı';
    showToast(data.accepted
      ? `${who}, "${data.room_name || 'oda'}" davetinizi kabul etti!`
      : `${who}, "${data.room_name || 'oda'}" davetinizi reddetti.`);
  } else if (data.type === 'user_typing') {
    if (data.room_id === activeChat.id && data.user !== currentUser.handle && data.user !== currentUser.username) {
      const displayUser = data.user.split('#')[0];
      if (data.is_typing) {
        if (typingText) typingText.textContent = `${displayUser} yazıyor...`;
        if (typingBar) typingBar.style.display = 'flex';
      } else {
        if (typingBar) typingBar.style.display = 'none';
      }
    }
  } else if (data.type === 'messages_read') {
    if (data.room_id === activeChat.id) {
      document.querySelectorAll('.message-row.me .msg-tick').forEach(tickEl => {
        tickEl.className = 'fa-solid fa-check-double msg-tick read';
        tickEl.title = 'Okundu (2 Mavi Tik)';
      });
    }
  } else if (data.type === 'messages_delivered') {
    document.querySelectorAll('.message-row.me .msg-tick').forEach(tickEl => {
      if (!tickEl.classList.contains('read')) {
        tickEl.className = 'fa-solid fa-check-double msg-tick delivered';
        tickEl.title = 'İletildi (2 Beyaz Tik)';
      }
    });
  } else if (data.type === 'incoming_call') {
    handleIncomingCall(data);
  } else if (data.type === 'call_response') {
    handleCallResponse(data);
  } else if (data.type === 'webrtc_signal') {
    handleWebRTCSignal(data);
  } else if (data.type === 'call_ended') {
    showToast(`${data.sender.split('#')[0]} aramayı sonlandırdı.`);
    endCall(false);
  } else if (data.type === 'call_error') {
    showToast(data.message || 'Arama başlatılamadı.');
    endCall(false);
  } else if (data.type === 'message_reaction') {
    if (data.room_id === activeChat.id) {
      updateReactionsInDOM(data.msg_id, data.reactions);
    }
  }
}

// ==================== ROOMS & NAVIGATION ====================
async function loadRooms() {
  try {
    const res = await fetch(`/api/rooms?handle=${encodeURIComponent(currentUser.handle || '')}`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        rooms = data;
        renderRoomsList();
      }
    }
  } catch (e) {
    console.warn('Odalar sunucudan yüklenirken hata:', e);
  }
}

function showEmptyChatState() {
  activeChat.id = '';
  activeChat.name = '';
  activeChat.isDirect = false;
  activeChat.recipient = '';
  activeChat.parentRoomId = null;
  activeChat.channelType = null;
  activeChat.subchannel = null;
  messagesStore = {};
  currentPinnedMsg = null;
  cancelEdit();
  cancelReply();
  resetWatchUIForRoomSwitch();
  renderPinnedBanner(null);

  if (activeChatTitle) activeChatTitle.textContent = 'Sunucu veya Sohbet Seçin';
  if (activeChatStatus) activeChatStatus.textContent = 'Başlamak için yeni bir sunucu kurun veya bir kişi seçin';
  if (activeChatAvatar) {
    activeChatAvatar.innerHTML = '<i class="fa-solid fa-comments"></i>';
    activeChatAvatar.style.background = 'var(--accent)';
  }
  if (serverBotsBtn) serverBotsBtn.style.display = 'none';
  const inviteBtn = document.getElementById('invite-member-btn');
  if (inviteBtn) inviteBtn.style.display = 'none';
  if (copyInviteBtn) copyInviteBtn.style.display = 'none';
  if (deleteRoomBtn) deleteRoomBtn.style.display = 'none';
  const editSubBtn = document.getElementById('edit-subchannel-btn');
  if (editSubBtn) editSubBtn.style.display = 'none';
  if (headerVoiceBtn) headerVoiceBtn.style.display = 'none';
  if (watchTogetherBtn) watchTogetherBtn.style.display = 'none';
  if (voiceCallBtn) voiceCallBtn.style.display = 'none';
  if (videoCallBtn) videoCallBtn.style.display = 'none';
  const botsDock = document.getElementById('room-bots-dock');
  if (botsDock) botsDock.style.display = 'none';

  const inputBar = document.querySelector('.chat-input-bar');
  if (inputBar) inputBar.style.display = 'none';
  if (typeof renderSubchannelWorkspace === 'function') renderSubchannelWorkspace();
  renderVoiceChannelBox();

  if (messagesContainer) {
    messagesContainer.innerHTML = `
      <div class="welcome-box empty-home-box">
        <div class="welcome-icon"><i class="fa-solid fa-comments"></i></div>
        <h3>Sohbete başlayalım</h3>
        <p>Bir sohbet seç veya yeni bir alan oluştur.</p>
        <div class="empty-chat-actions">
          <button type="button" class="btn-primary empty-chat-cta-btn" id="empty-create-server-btn" data-create-room-kind="server"><i class="fa-solid fa-server"></i> Sunucu kur</button>
          <button type="button" class="btn-secondary empty-chat-cta-btn" id="empty-create-group-btn" data-create-room-kind="group"><i class="fa-solid fa-user-group"></i> Grup kur</button>
        </div>
      </div>
    `;
  }
  updateRightInfoPanel();
}

function selectFirstAvailableRoomOrEmpty() {
  if (Array.isArray(rooms) && rooms.length > 0) {
    return switchChat(rooms[0].id, rooms[0].name, false);
  }
  showEmptyChatState();
  return Promise.resolve();
}

function renderRoomsList() {
  if (railRoomsList) {
    railRoomsList.innerHTML = '';
    rooms.forEach(r => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `rail-room-btn ${r.id === activeChat.id ? 'active' : ''}`;
      btn.dataset.roomId = r.id;
      btn.title = `${r.name}${r.has_password ? ' 🔒' : ''}${r.description ? ' — ' + r.description : ''}`;
      const unread = unreadCounts[r.id] || 0;
      const hasVoice = Array.isArray(voiceRoomsMap[r.id]) && voiceRoomsMap[r.id].length > 0;
      btn.innerHTML = `
        ${r.avatar_url ? `<img class="rail-room-avatar-img" src="${escapeHtml(r.avatar_url)}" alt="${escapeHtml(r.name)}">` : renderRoomIconHtml(r.icon)}
        ${unread > 0 ? `<span class="rail-badge">${unread}</span>` : ''}
        ${r.has_password ? '<span class="rail-lock-dot" title="Şifreli Özel Oda"><i class="fa-solid fa-lock"></i></span>' : ''}
        ${hasVoice ? '<span class="rail-voice-dot" title="Aktif Sesli Sohbet"><i class="fa-solid fa-volume-high"></i></span>' : ''}
      `;
      btn.addEventListener('click', () => switchChat(r.id, r.name, false));
      railRoomsList.appendChild(btn);
    });
  }

  if (!roomsList) return;
  roomsList.innerHTML = '';
  if (rooms.length === 0) {
    const emptyDiv = document.createElement('div');
    emptyDiv.className = 'sidebar-empty-rooms';
    emptyDiv.innerHTML = `
      <p>Henüz katıldığın veya kurduğun bir sunucu yok.</p>
      <button type="button" class="sidebar-empty-create-btn">
        <i class="fa-solid fa-plus"></i> Sunucu / Grup Kur
      </button>
    `;
    const cBtn = emptyDiv.querySelector('.sidebar-empty-create-btn');
    if (cBtn && railAddRoomBtn) {
      cBtn.addEventListener('click', () => railAddRoomBtn.click());
    }
    roomsList.appendChild(emptyDiv);
    return;
  }

  rooms.forEach(r => {
    const isCustomServer = r.room_kind !== 'group';
    const owner = isRoomOwner(r);
    const subs = Array.isArray(r.subchannels) ? r.subchannels : [];
    const showTree = isCustomServer && (subs.length > 0 || owner);
    const isExpanded = !collapsedServerIds.has(r.id);

    const wrap = isCustomServer ? document.createElement('div') : null;
    if (wrap) {
      wrap.className = `server-group-block ${r.id === activeChat.id || r.id === activeChat.parentRoomId ? 'has-active' : ''}`;
    }

    const item = document.createElement('div');
    item.className = `chat-item ${r.id === activeChat.id ? 'active' : ''}`;
    item.dataset.roomId = r.id;

    const unread = unreadCounts[r.id] || 0;
    const voiceCnt = Array.isArray(voiceRoomsMap[r.id]) ? voiceRoomsMap[r.id].length : 0;
    const botCnt = Number(r.active_bots_count || 0);

    item.innerHTML = `
      <div class="avatar room-avatar-icon">${renderRoomIconHtml(r.icon, r.avatar_url)}</div>
      <div class="chat-item-info">
        <div class="top-row">
          <span class="name">
            ${showTree ? `<button type="button" class="server-expand-btn" title="${isExpanded ? 'Alt kanalları gizle' : 'Alt kanalları göster'}"><i class="fa-solid ${isExpanded ? 'fa-chevron-down' : 'fa-chevron-right'}"></i></button>` : ''}
            ${escapeHtml(r.name)}
            ${r.invite_only ? `<i class="fa-solid fa-link" style="font-size:10px;opacity:0.75;" title="Davet bağlantısıyla özel ${r.room_kind === 'group' ? 'grup' : 'sunucu'}"></i>` : ''}
            ${botCnt > 0 ? `<span class="room-bot-pill" title="Aktif Botlar"><i class="fa-solid fa-robot"></i> ${botCnt}</span>` : ''}
          </span>
          <span class="time">
            ${voiceCnt > 0 ? `<span class="voice-room-pill"><i class="fa-solid fa-volume-high"></i> ${voiceCnt}</span>` : ''}
            ${(isCustomServer && owner) ? `<button type="button" class="server-quick-add-btn" title="Alt Kanal Ekle"><i class="fa-solid fa-plus"></i></button>` : ''}
          </span>
        </div>
        <div class="bottom-row">
          <span class="preview">${escapeHtml(r.description || '')}</span>
          ${unread > 0 ? `<span class="unread-badge">${unread}</span>` : ''}
        </div>
      </div>
    `;

    const expBtn = item.querySelector('.server-expand-btn');
    if (expBtn) {
      expBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (collapsedServerIds.has(r.id)) collapsedServerIds.delete(r.id);
        else collapsedServerIds.add(r.id);
        renderRoomsList();
      });
    }
    const quickAddBtn = item.querySelector('.server-quick-add-btn');
    if (quickAddBtn) {
      quickAddBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof window.openSubchannelModal === 'function') {
          window.openSubchannelModal(r.id);
        }
      });
    }

    item.addEventListener('click', () => switchChat(r.id, r.name, false));

    if (!wrap) {
      roomsList.appendChild(item);
      return;
    }

    wrap.appendChild(item);

    if (showTree && isExpanded) {
      const tree = document.createElement('div');
      tree.className = 'server-subchannels-tree';

      subs.forEach(sub => {
        const meta = getSubchannelTypeMeta(sub.channel_type);
        const subUnread = unreadCounts[sub.id] || 0;
        const subVoiceMembers = Array.isArray(voiceRoomsMap[sub.id]) ? voiceRoomsMap[sub.id] : [];
        const hasLiveScreen = !!screenSharesMap[sub.id];
        const isActiveSub = activeChat.id === sub.id;

        const subBtn = document.createElement('div');
        subBtn.className = `subchannel-item ${isActiveSub ? 'active' : ''}`;
        subBtn.dataset.roomId = sub.id;
        subBtn.dataset.channelType = sub.channel_type;

        subBtn.innerHTML = `
          <span class="subchannel-ico type-${escapeHtml(sub.channel_type)}" style="--sub-color:${escapeHtml(meta.color)}">
            ${renderRoomIconHtml(sub.channel_type === 'netflix' ? 'brand-netflix' : (sub.icon || meta.icon))}
          </span>
          <span class="subchannel-name">${escapeHtml(sub.name)}</span>
          <span class="subchannel-right-meta">
            ${hasLiveScreen ? '<span class="sub-live-pill">CANLI</span>' : ''}
            ${sub.channel_type === 'voice' && subVoiceMembers.length > 0 ? `<span class="voice-room-pill"><i class="fa-solid fa-volume-high"></i> ${subVoiceMembers.length}</span>` : ''}
            ${subUnread > 0 ? `<span class="unread-badge">${subUnread}</span>` : ''}
            ${owner ? `
              <button type="button" class="subch-mini-act edit" title="Düzenle"><i class="fa-solid fa-pen"></i></button>
              <button type="button" class="subch-mini-act del" title="Sil"><i class="fa-solid fa-trash"></i></button>
            ` : ''}
          </span>
        `;

        if (owner) {
          const editAct = subBtn.querySelector('.subch-mini-act.edit');
          const delAct = subBtn.querySelector('.subch-mini-act.del');
          if (editAct) {
            editAct.addEventListener('click', (e) => {
              e.stopPropagation();
              if (typeof window.openSubchannelModal === 'function') {
                window.openSubchannelModal(r.id, sub);
              }
            });
          }
          if (delAct) {
            delAct.addEventListener('click', (e) => {
              e.stopPropagation();
              if (typeof window.deleteSubchannelById === 'function') {
                window.deleteSubchannelById(r.id, sub);
              }
            });
          }
        }

        subBtn.addEventListener('click', async () => {
          await switchChat(sub.id, sub.name, false);
          if (sub.channel_type === 'voice' && currentVoiceRoomId !== sub.id) {
            joinVoiceChannel(sub.id);
          }
        });

        tree.appendChild(subBtn);

        if (sub.channel_type === 'voice' && subVoiceMembers.length > 0) {
          const vList = document.createElement('div');
          vList.className = 'subchannel-voice-members';
          subVoiceMembers.forEach(vm => {
            const vmRow = document.createElement('div');
            vmRow.className = 'subchannel-voice-member';
            const avEl = document.createElement('div');
            avEl.className = `avatar sub-vm-av ${vm.speaking && !vm.muted ? 'speaking' : ''}`;
            setAvatarElement(avEl, vm.username || vm.handle, vm.color, vm.avatar_url);
            const nm = document.createElement('span');
            nm.textContent = vm.username || (vm.handle || '').split('#')[0];
            vmRow.appendChild(avEl);
            vmRow.appendChild(nm);
            if (vm.muted) {
              const micOff = document.createElement('i');
              micOff.className = 'fa-solid fa-microphone-slash text-danger';
              vmRow.appendChild(micOff);
            }
            vmRow.addEventListener('click', (e) => {
              e.stopPropagation();
              openUserProfileCard(vm.handle);
            });
            vList.appendChild(vmRow);
          });
          tree.appendChild(vList);
        }
      });

      if (owner) {
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'add-subchannel-inline-btn';
        addBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Alt Kanal Ekle';
        addBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (typeof window.openSubchannelModal === 'function') {
            window.openSubchannelModal(r.id);
          }
        });
        tree.appendChild(addBtn);
      }

      wrap.appendChild(tree);
    }

    roomsList.appendChild(wrap);
  });
}

function renderStoriesBar() {
  const onlineFriends = getOnlineFriends();
  if (navOnlinePill) navOnlinePill.textContent = onlineFriends.length;
  const storiesBar = document.getElementById('stories-bar');
  if (storiesBar) {
    storiesBar.style.display = onlineFriends.length > 0 ? 'flex' : 'none';
  }
  if (!storiesList) return;
  storiesList.innerHTML = '';
  onlineFriends.forEach(u => {
    const prof = getProfileFor(u.handle) || {};
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'story-item';
    btn.title = `${u.username} — ${prof.status_text || 'Çevrimiçi'}`;
    btn.innerHTML = `
      <div class="story-ring"><div class="avatar story-avatar"></div><span class="story-online-dot"></span></div>
      <span>${escapeHtml(u.username)}</span>
    `;
    const av = btn.querySelector('.story-avatar');
    setAvatarElement(av, u.username, prof.color || u.color, prof.avatar_url || u.avatar_url);
    btn.addEventListener('click', () => {
      switchChat(getDmRoomId(currentUser.handle, u.handle), u.username, true, u.handle);
    });
    storiesList.appendChild(btn);
  });
}

function setSidebarFilter(mode = 'all') {
  if (navChatsBtn) navChatsBtn.classList.toggle('active', mode === 'all');
  if (navRoomsBtn) navRoomsBtn.classList.toggle('active', mode === 'rooms');
  if (navPeopleBtn) navPeopleBtn.classList.toggle('active', mode === 'people');
  if (mobNavHome) mobNavHome.classList.toggle('active', mode === 'all');
  if (mobNavRooms) mobNavRooms.classList.toggle('active', mode === 'rooms');

  const showRooms = mode === 'all' || mode === 'rooms';
  const showUsers = mode === 'all' || mode === 'people';
  if (roomsList) roomsList.style.display = showRooms ? 'flex' : 'none';
  if (roomsSectionTitle) roomsSectionTitle.style.display = showRooms ? 'flex' : 'none';
  if (usersList) usersList.style.display = showUsers ? 'flex' : 'none';
  if (usersSectionTitle) usersSectionTitle.style.display = showUsers ? 'flex' : 'none';
}

function updateRightInfoPanel() {
  if (!rightInfoPanel) return;

  if (activeChat.isDirect && activeChat.recipient) {
    const prof = getProfileFor(activeChat.recipient) || {};
    const isOnline = onlineUsers.some(u =>
      u.handle.toLowerCase() === activeChat.recipient.toLowerCase() ||
      u.username.toLowerCase() === activeChat.recipient.toLowerCase()
    );
    if (rpanelAvatar) setAvatarElement(rpanelAvatar, activeChat.name, prof.color, prof.avatar_url);
    if (rpanelTitle) rpanelTitle.textContent = activeChat.name;
    if (rpanelSubtitle) rpanelSubtitle.textContent = isOnline ? `🟢 ${t('online', 'Çevrimiçi')}` : `⚫ ${t('offline', 'Çevrimdışı')}`;
    if (rpanelAboutText) rpanelAboutText.textContent = prof.status_text || '🟢';

    const sp = prof.spotify_track && prof.spotify_track.title ? prof.spotify_track : null;
    if (rpanelSpotifySlot) {
      if (sp) {
        rpanelSpotifySlot.style.display = 'flex';
        rpanelSpotifySlot.className = 'rpanel-spotify-chip';
        rpanelSpotifySlot.innerHTML = `<i class="fa-brands fa-spotify"></i> <span>${escapeHtml(formatSpotifyLabel(sp))}</span>`;
      } else {
        rpanelSpotifySlot.style.display = 'none';
      }
    }
    const yt = prof.youtube_track && prof.youtube_track.title ? prof.youtube_track : null;
    if (rpanelYoutubeSlot) {
      if (yt) {
        rpanelYoutubeSlot.style.display = 'flex';
        rpanelYoutubeSlot.className = 'rpanel-youtube-chip';
        rpanelYoutubeSlot.innerHTML = `<i class="fa-brands fa-youtube"></i> <span>${escapeHtml(formatYoutubeLabel(yt))}</span>`;
      } else {
        rpanelYoutubeSlot.style.display = 'none';
      }
    }
    const tw = prof.twitch_track && (prof.twitch_track.channel || prof.twitch_track.title) ? prof.twitch_track : null;
    if (rpanelTwitchSlot) {
      if (tw) {
        rpanelTwitchSlot.style.display = 'flex';
        rpanelTwitchSlot.className = 'rpanel-twitch-chip';
        rpanelTwitchSlot.innerHTML = `<i class="fa-brands fa-twitch"></i> <span>Twitch'te izliyor: ${escapeHtml(formatTwitchLabel(tw))}</span>`;
      } else {
        rpanelTwitchSlot.style.display = 'none';
      }
    }

    if (rpanelAction1) {
      rpanelAction1.innerHTML = `<span class="rpanel-action-circle"><i class="fa-solid fa-phone"></i></span><small>${escapeHtml(t('action_call', 'Ara'))}</small>`;
      rpanelAction1.onclick = () => startCallTo(activeChat.recipient, false);
    }
    if (rpanelAction2) {
      rpanelAction2.innerHTML = `<span class="rpanel-action-circle"><i class="fa-solid fa-video"></i></span><small>${escapeHtml(t('action_video', 'Görüntülü'))}</small>`;
      rpanelAction2.onclick = () => startCallTo(activeChat.recipient, true);
    }
    if (rpanelAction3) {
      rpanelAction3.innerHTML = `<span class="rpanel-action-circle"><i class="fa-solid fa-user"></i></span><small>${escapeHtml(t('action_profile', 'Profil'))}</small>`;
      rpanelAction3.onclick = () => openUserProfileCard(activeChat.recipient);
    }
  } else if (!activeChat.id) {
    if (rpanelAvatar) {
      rpanelAvatar.innerHTML = '<i class="fa-solid fa-comments"></i>';
      rpanelAvatar.style.background = '#2563eb';
    }
    if (rpanelTitle) rpanelTitle.textContent = 'Sohbet';
    if (rpanelSubtitle) rpanelSubtitle.textContent = 'Henüz sohbet seçilmedi';
    if (rpanelAboutText) rpanelAboutText.textContent = 'Yeni bir sunucu kurabilir veya çevrimiçi arkadaşlarınızla sohbet edebilirsiniz.';
    if (rpanelSpotifySlot) rpanelSpotifySlot.style.display = 'none';
    if (rpanelYoutubeSlot) rpanelYoutubeSlot.style.display = 'none';
    if (rpanelTwitchSlot) rpanelTwitchSlot.style.display = 'none';
  } else {
    const subHit = findSubchannelById(activeChat.id);
    const roomObj = subHit ? subHit.channel : rooms.find(r => r.id === activeChat.id);
    const typeMeta = subHit ? getSubchannelTypeMeta(subHit.channel.channel_type) : null;
    if (rpanelAvatar) {
      const hasRoomPhoto = Boolean(!subHit && roomObj && roomObj.avatar_url);
      const rIcon = (subHit && subHit.channel.channel_type === 'netflix') ? 'brand-netflix' : (roomObj && roomObj.icon);
      rpanelAvatar.innerHTML = renderRoomIconHtml(rIcon, hasRoomPhoto ? roomObj.avatar_url : '');
      rpanelAvatar.style.background = hasRoomPhoto ? 'transparent' : (typeMeta ? typeMeta.color : '#2563eb');
    }
    if (rpanelTitle) rpanelTitle.textContent = activeChat.name;
    const voiceCnt = Array.isArray(voiceRoomsMap[activeChat.id]) ? voiceRoomsMap[activeChat.id].length : 0;
    if (rpanelSubtitle) {
      if (subHit) {
        rpanelSubtitle.textContent = voiceCnt > 0
          ? `🔊 ${voiceCnt} ${t('people_unit', 'kişi')} • ${subHit.parent.name}`
          : `${subHit.parent.name} • ${typeMeta.label}`;
      } else {
        const memCnt = (roomObj && roomObj.member_count) ? roomObj.member_count : 1;
        rpanelSubtitle.textContent = voiceCnt > 0 ? `🔊 ${voiceCnt} ${t('people_unit', 'kişi')}` : `${memCnt} üye`;
      }
    }
    if (rpanelAboutText) rpanelAboutText.textContent = (roomObj && roomObj.description) || (subHit && subHit.parent.description) || activeChat.name;
    if (rpanelSpotifySlot) rpanelSpotifySlot.style.display = 'none';

    if (rpanelAction1) {
      rpanelAction1.innerHTML = `<span class="rpanel-action-circle"><i class="fa-solid fa-volume-high"></i></span><small>${escapeHtml(t('action_voice', 'Sesli'))}</small>`;
      rpanelAction1.onclick = () => joinVoiceChannel(activeChat.id);
    }
    if (rpanelAction2) {
      rpanelAction2.innerHTML = `<span class="rpanel-action-circle"><i class="fa-solid fa-tv"></i></span><small>${escapeHtml(t('action_watch', 'İzle'))}</small>`;
      rpanelAction2.onclick = () => { if (watchTogetherBtn) watchTogetherBtn.click(); };
    }
    if (rpanelAction3) {
      rpanelAction3.innerHTML = `<span class="rpanel-action-circle"><i class="fa-solid fa-magnifying-glass"></i></span><small>${escapeHtml(t('action_search', 'Ara'))}</small>`;
      rpanelAction3.onclick = () => { if (searchChatBtn) searchChatBtn.click(); };
    }
  }

  // Paylaşılan Medyalar (3x2 grid)
  if (rpanelMediaGrid) {
    const mediaItems = Object.values(messagesStore)
      .filter(m => !m.deleted && (m.msg_type === 'image' || m.msg_type === 'gif') && m.file_url)
      .slice(-6)
      .reverse();
    const totalMedia = Object.values(messagesStore).filter(m => !m.deleted && (m.msg_type === 'image' || m.msg_type === 'gif') && m.file_url).length;
    if (mediaItems.length === 0) {
      rpanelMediaGrid.innerHTML = `<div class="rpanel-empty-text">${escapeHtml(t('no_media', 'Henüz medya paylaşılmadı'))}</div>`;
    } else {
      rpanelMediaGrid.innerHTML = '';
      mediaItems.forEach((m, idx) => {
        const cell = document.createElement('div');
        cell.className = 'rpanel-media-thumb';
        cell.innerHTML = `<img src="${escapeHtml(m.file_url)}" loading="lazy" alt="Medya">`;
        if (idx === 5 && totalMedia > 6) {
          cell.innerHTML += `<span class="rpanel-media-more">+${totalMedia - 6}</span>`;
        }
        cell.addEventListener('click', () => openImageModal(m.file_url));
        rpanelMediaGrid.appendChild(cell);
      });
    }
  }

  // Sabitlenen Mesajlar
  if (rpanelPinnedBox) {
    if (currentPinnedMsg && currentPinnedMsg.msg_id) {
      const sName = (currentPinnedMsg.sender || '').split('#')[0];
      rpanelPinnedBox.innerHTML = `
        <div class="rpanel-pin-card">
          <strong>📌 ${escapeHtml(sName)}</strong>
          <p>${escapeHtml(currentPinnedMsg.preview_text || '')}</p>
        </div>
      `;
      rpanelPinnedBox.onclick = () => scrollToMessage(currentPinnedMsg.msg_id);
    } else {
      rpanelPinnedBox.innerHTML = `<div class="rpanel-empty-text">${escapeHtml(t('no_pinned', 'Sabitlenmiş mesaj yok'))}</div>`;
      rpanelPinnedBox.onclick = null;
    }
  }
}

function renderUsersList() {
  if (!usersList) return;
  if (onlineCount) onlineCount.textContent = getOnlineFriends().length;
  usersList.innerHTML = '';
  const friendItems = getSidebarFriendItems();
  if (friendItems.length === 0) {
    usersList.innerHTML = `
      <div style="padding: 20px 14px; text-align: center; color: var(--text-muted); font-size: 13px;">
        <div>Henüz arkadaşın yok.</div>
        <button type="button" class="feature-btn-secondary" id="sidebar-add-friend-btn" style="margin-top: 10px; padding: 6px 12px; font-size: 12px;">
          <i class="fa-solid fa-user-plus"></i> Arkadaş Ekle
        </button>
      </div>
    `;
    const addFrBtn = document.getElementById('sidebar-add-friend-btn');
    if (addFrBtn) {
      addFrBtn.addEventListener('click', () => {
        if (friendsModal) {
          friendsModal.style.display = 'flex';
          setTimeout(() => { if (friendHandleInput) friendHandleInput.focus(); }, 60);
        }
      });
    }
    renderStoriesBar();
    return;
  }

  friendItems.forEach(u => {
    const dmRoomId = getDmRoomId(currentUser.handle, u.handle);
    const item = document.createElement('div');
    item.className = `chat-item ${dmRoomId === activeChat.id ? 'active' : ''}`;
    item.dataset.roomId = dmRoomId;

    const unread = unreadCounts[dmRoomId] || 0;
    const prof = getProfileFor(u.handle) || {};
    const statusLine = prof.status_text || u.status_text || (u.online ? 'Özel sohbet için tıkla' : 'Çevrimdışı');
    const spotifyObj = (prof.spotify_track && prof.spotify_track.title) ? prof.spotify_track : (u.spotify_track || {});
    const spotifyLabel = u.online ? formatSpotifyLabel(spotifyObj) : '';
    const spotifyUrl = spotifyObj.url || '';
    const youtubeObj = (prof.youtube_track && prof.youtube_track.title) ? prof.youtube_track : (u.youtube_track || {});
    const youtubeLabel = u.online ? formatYoutubeLabel(youtubeObj) : '';
    const youtubeUrl = youtubeObj.url || '';
    const twitchObj = (prof.twitch_track && (prof.twitch_track.channel || prof.twitch_track.title)) ? prof.twitch_track : (u.twitch_track || {});
    const twitchLabel = u.online ? formatTwitchLabel(twitchObj) : '';
    const twitchUrl = twitchObj.url || '';

    item.innerHTML = `
      <div class="avatar-presence-wrap">
        <div class="avatar user-list-avatar"></div>
        <span class="avatar-presence-dot user-list-presence-dot"></span>
      </div>
      <div class="chat-item-info">
        <div class="top-row">
          <span class="name">${escapeHtml(u.username)} <span class="user-tag">#${u.tag}</span></span>
        </div>
        <div class="bottom-row">
          <span class="preview">${renderStatusWithIcon(statusLine)}</span>
          ${unread > 0 ? `<span class="unread-badge">${unread}</span>` : ''}
        </div>
        ${spotifyLabel ? `<div class="spotify-now-playing" data-spotify-url="${escapeHtml(spotifyUrl)}" title="Spotify'da Dinliyor: ${escapeHtml(spotifyLabel)}"><i class="fa-brands fa-spotify"></i> <span>${escapeHtml(spotifyLabel)}</span></div>` : ''}
        ${youtubeLabel ? `<div class="youtube-now-playing" data-youtube-url="${escapeHtml(youtubeUrl)}" title="YouTube'da İzliyor: ${escapeHtml(youtubeLabel)}"><i class="fa-brands fa-youtube"></i> <span>${escapeHtml(youtubeLabel)}</span></div>` : ''}
        ${twitchLabel ? `<div class="twitch-now-playing" data-twitch-url="${escapeHtml(twitchUrl)}" title="Twitch'te İzliyor: ${escapeHtml(twitchLabel)}"><i class="fa-brands fa-twitch"></i> <span>Twitch'te izliyor: ${escapeHtml(twitchLabel)}</span></div>` : ''}
      </div>
      <div class="user-row-actions">
        <button class="user-action-btn voice" title="Sesli Ara" ${!u.online ? 'style="opacity:0.45;"' : ''}><i class="fa-solid fa-phone"></i></button>
        <button class="user-action-btn video" title="Görüntülü Ara" ${!u.online ? 'style="opacity:0.45;"' : ''}><i class="fa-solid fa-video"></i></button>
      </div>
    `;

    const avatarEl = item.querySelector('.user-list-avatar');
    const presenceDotEl = item.querySelector('.user-list-presence-dot');
    setAvatarElement(avatarEl, u.username, prof.color || u.color, prof.avatar_url || u.avatar_url);
    applyPresenceDot(presenceDotEl, prof.status_text || u.status_text || 'Müsait', !!u.online);
    if (avatarEl) {
      avatarEl.title = 'Profil Kartını Aç';
      avatarEl.addEventListener('click', (e) => {
        e.stopPropagation();
        openUserProfileCard(u.handle);
      });
    }

    const spEl = item.querySelector('.spotify-now-playing');
    if (spEl && spotifyUrl) {
      spEl.addEventListener('click', (e) => {
        e.stopPropagation();
        window.open(spotifyUrl, '_blank', 'noopener');
      });
    }
    const ytEl = item.querySelector('.youtube-now-playing');
    if (ytEl && youtubeUrl) {
      ytEl.addEventListener('click', (e) => {
        e.stopPropagation();
        window.open(youtubeUrl, '_blank', 'noopener');
      });
    }

    item.addEventListener('click', () => switchChat(dmRoomId, u.username, true, u.handle));

    const vBtn = item.querySelector('.user-action-btn.voice');
    if (vBtn) {
      vBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!u.online) {
          showToast('Aramak için arkadaşın çevrimiçi olmalı.');
          return;
        }
        startCallTo(u.handle, false);
      });
    }

    const vidBtn = item.querySelector('.user-action-btn.video');
    if (vidBtn) {
      vidBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!u.online) {
          showToast('Aramak için arkadaşın çevrimiçi olmalı.');
          return;
        }
        startCallTo(u.handle, true);
      });
    }

    usersList.appendChild(item);
  });
  renderStoriesBar();
}

function updateActiveChatStatus() {
  if (activeChat.isDirect && activeChat.recipient) {
    const prof = getProfileFor(activeChat.recipient);
    if (activeChatAvatar) {
      setAvatarElement(activeChatAvatar, activeChat.name, prof && prof.color, prof && prof.avatar_url);
    }
    if (activeChatStatus) {
      const isOnline = onlineUsers.some(u =>
        u.handle.toLowerCase() === activeChat.recipient.toLowerCase() ||
        u.username.toLowerCase() === activeChat.recipient.toLowerCase()
      );
      const statusText = prof && prof.status_text ? ` • ${renderStatusWithIcon(prof.status_text)}` : '';
      const spLabel = formatSpotifyLabel(prof && prof.spotify_track);
      const spHtml = spLabel ? ` <span class="header-spotify-tag"><i class="fa-brands fa-spotify"></i> ${escapeHtml(spLabel)}</span>` : '';
      const ytLabel = formatYoutubeLabel(prof && prof.youtube_track);
      const ytHtml = ytLabel ? ` <span class="header-youtube-tag"><i class="fa-brands fa-youtube"></i> ${escapeHtml(ytLabel)}</span>` : '';
      const twLabel = formatTwitchLabel(prof && prof.twitch_track);
      const twHtml = twLabel ? ` <span class="header-twitch-tag"><i class="fa-brands fa-twitch"></i> ${escapeHtml(twLabel)}</span>` : '';
      activeChatStatus.innerHTML = (isOnline
        ? `<span class="status-indicator online"></span> ${escapeHtml(t('online', 'Çevrimiçi'))}${statusText}`
        : `<span class="status-indicator"></span> ${escapeHtml(t('offline', 'Çevrimdışı'))}${statusText}`) + spHtml + ytHtml + twHtml;
    }
  }
  updateRightInfoPanel();
}

function getDmRoomId(user1Handle, user2Handle) {
  const sorted = [user1Handle.toLowerCase(), user2Handle.toLowerCase()].sort();
  return `dm_${sorted[0]}__${sorted[1]}`;
}

async function switchChat(roomId, name, isDirect = false, recipient = '') {
  const subHit = !isDirect ? findSubchannelById(roomId) : null;
  if (!isDirect) {
    const targetRoom = subHit ? subHit.parent : rooms.find(r => r.id === roomId);
    const isCreator = targetRoom && targetRoom.created_by && targetRoom.created_by.toLowerCase() === currentUser.handle.toLowerCase();
    if (targetRoom && targetRoom.has_password && !unlockedRoomIds.has(targetRoom.id) && !isCreator) {
      pendingPasswordRoom = targetRoom;
      if (roomPwTitle) roomPwTitle.innerHTML = `<i class="fa-solid fa-lock"></i> ${escapeHtml(targetRoom.name)}`;
      if (roomPwInput) roomPwInput.value = '';
      if (roomPasswordModal) roomPasswordModal.style.display = 'flex';
      setTimeout(() => { if (roomPwInput) roomPwInput.focus(); }, 60);
      return;
    }
  }

  if (typeof leaveGroupScreenShareViewer === 'function' && screenViewerRoomId && screenViewerRoomId !== roomId) {
    leaveGroupScreenShareViewer();
  }

  activeChat.id = roomId;
  activeChat.name = subHit ? subHit.channel.name : name;
  activeChat.isDirect = isDirect;
  activeChat.recipient = recipient;
  activeChat.parentRoomId = subHit ? subHit.parent.id : null;
  activeChat.channelType = subHit ? subHit.channel.channel_type : null;
  activeChat.subchannel = subHit ? subHit.channel : null;
  if (subHit) collapsedServerIds.delete(subHit.parent.id);
  subPollFilterMode = 'all';
  if (messagesContainer) messagesContainer.classList.remove('poll-only-mode');

  messagesStore = {};
  cancelEdit();
  cancelReply();
  resetWatchUIForRoomSwitch();

  unreadCounts[roomId] = 0;
  updateBadge(roomId);

  const inputBar = document.querySelector('.chat-input-bar');
  if (inputBar) inputBar.style.display = 'flex';
  if (headerVoiceBtn) headerVoiceBtn.style.display = isDirect ? 'none' : 'inline-flex';
  if (watchTogetherBtn) watchTogetherBtn.style.display = isDirect ? 'none' : 'inline-flex';
  if (voiceCallBtn) voiceCallBtn.style.display = isDirect ? 'inline-flex' : 'none';
  if (videoCallBtn) videoCallBtn.style.display = isDirect ? 'inline-flex' : 'none';

  if (activeChatTitle) activeChatTitle.textContent = activeChat.name;
  const parentRoomObj = !isDirect ? (subHit ? subHit.parent : rooms.find(r => r.id === roomId)) : null;
  const isDefault = false;
  const inviteBtn = document.getElementById('invite-member-btn');
  if (inviteBtn) {
    inviteBtn.style.display = (!isDirect && !!parentRoomObj) ? 'inline-flex' : 'none';
    inviteBtn.onclick = (!isDirect && !!parentRoomObj && typeof window.openInviteMemberModal === 'function')
      ? () => window.openInviteMemberModal(parentRoomObj)
      : null;
  }
  if (serverBotsBtn) {
    const showBotsBtn = !isDirect && !isDefault && !!parentRoomObj;
    serverBotsBtn.style.display = showBotsBtn ? 'inline-flex' : 'none';
    if (serverBotsBadge) {
      const botCnt = Number((parentRoomObj && parentRoomObj.active_bots_count) || 0);
      serverBotsBadge.textContent = String(botCnt);
      serverBotsBadge.style.display = showBotsBtn && botCnt > 0 ? 'inline-flex' : 'none';
    }
  }
  if (deleteRoomBtn) {
    const canDelete = !!(!subHit && parentRoomObj && !isDefault && parentRoomObj.created_by && parentRoomObj.created_by.toLowerCase() === currentUser.handle.toLowerCase());
    deleteRoomBtn.style.display = canDelete ? 'inline-flex' : 'none';
  }
  const editSubBtn = document.getElementById('edit-subchannel-btn');
  if (editSubBtn) {
    const canEditSub = !!(subHit && isRoomOwner(subHit.parent));
    editSubBtn.style.display = canEditSub ? 'inline-flex' : 'none';
    editSubBtn.onclick = canEditSub ? () => {
      if (typeof window.openSubchannelModal === 'function') {
        window.openSubchannelModal(subHit.parent.id, subHit.channel);
      }
    } : null;
  }
  if (copyInviteBtn) {
    copyInviteBtn.style.display = 'none';
  }
  if (isDirect) {
    const prof = getProfileFor(recipient || name);
    if (activeChatAvatar) {
      setAvatarElement(activeChatAvatar, name, prof && prof.color, prof && prof.avatar_url);
    }
    updateActiveChatStatus();
  } else if (subHit) {
    const meta = getSubchannelTypeMeta(subHit.channel.channel_type);
    if (activeChatAvatar) {
      activeChatAvatar.innerHTML = renderRoomIconHtml(subHit.channel.channel_type === 'netflix' ? 'brand-netflix' : (subHit.channel.icon || meta.icon));
      activeChatAvatar.style.background = meta.color;
    }
    if (activeChatStatus) {
      const desc = subHit.channel.description ? ` • ${subHit.channel.description}` : '';
      activeChatStatus.textContent = `${subHit.parent.name} • ${meta.label}${desc}`;
    }
  } else {
    const roomObj = parentRoomObj;
    if (activeChatAvatar) {
      const hasRoomPhoto = Boolean(roomObj && roomObj.avatar_url);
      activeChatAvatar.innerHTML = renderRoomIconHtml(roomObj && roomObj.icon, hasRoomPhoto ? roomObj.avatar_url : '');
      activeChatAvatar.style.background = hasRoomPhoto ? 'transparent' : 'var(--accent)';
    }
    if (activeChatStatus) {
      const lockTxt = (roomObj && roomObj.invite_only) ? 'Davetle Özel Oda • ' : '';
      activeChatStatus.textContent = lockTxt + ((roomObj && roomObj.description) || 'Herkes için sohbet odası');
    }
  }
  renderVoiceChannelBox();
  if (typeof renderSubchannelWorkspace === 'function') {
    renderSubchannelWorkspace();
  }

  document.querySelectorAll('.chat-item, .subchannel-item').forEach(el => {
    el.classList.toggle('active', el.dataset.roomId === roomId);
  });
  document.querySelectorAll('.rail-room-btn').forEach(el => {
    el.classList.toggle('active', el.dataset.roomId === roomId);
  });

  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ action: 'join_room', room_id: roomId }));
  }

  closeInChatSearchBarFunc();
  updateRightInfoPanel();
  await Promise.all([loadMessages(roomId), loadRoomState(roomId)]);
  updateRightInfoPanel();

  if (appLayout) {
    appLayout.classList.add('chat-open');
    appLayout.classList.add('mobile-chat-open');
  }
}

function updateBadge(roomId) {
  const count = unreadCounts[roomId] || 0;
  const items = document.querySelectorAll(`.chat-item[data-room-id="${roomId}"]`);
  items.forEach(item => {
    let badge = item.querySelector('.unread-badge');
    if (count > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'unread-badge';
        const bottomRow = item.querySelector('.bottom-row');
        if (bottomRow) bottomRow.appendChild(badge);
      }
      badge.textContent = count;
    } else if (badge) {
      badge.remove();
    }
  });

  const subItems = document.querySelectorAll(`.subchannel-item[data-room-id="${roomId}"]`);
  subItems.forEach(subEl => {
    let badge = subEl.querySelector('.unread-badge');
    if (count > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'unread-badge';
        const rightMeta = subEl.querySelector('.subchannel-right-meta');
        if (rightMeta) rightMeta.prepend(badge);
      }
      badge.textContent = count;
    } else if (badge) {
      badge.remove();
    }
  });

  const railBtns = document.querySelectorAll(`.rail-room-btn[data-room-id="${roomId}"]`);
  railBtns.forEach(btn => {
    let badge = btn.querySelector('.rail-badge');
    if (count > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'rail-badge';
        btn.appendChild(badge);
      }
      badge.textContent = count;
    } else if (badge) {
      badge.remove();
    }
  });

  if (navUnreadPill) {
    const totalUnread = Object.values(unreadCounts).reduce((sum, n) => sum + (n || 0), 0);
    if (totalUnread > 0) {
      navUnreadPill.style.display = 'inline-flex';
      navUnreadPill.textContent = totalUnread;
    } else {
      navUnreadPill.style.display = 'none';
    }
  }
}

// ==================== ROOM STATE (PIN & WATCH TOGETHER) ====================
async function loadRoomState(roomId) {
  try {
    const res = await fetch(`/api/room_state?room_id=${encodeURIComponent(roomId)}`);
    if (!res.ok) return;
    const state = await res.json();
    if (activeChat.id !== roomId) return;
    renderPinnedBanner(state.pinned || null);

    const watches = Array.isArray(state.watches) ? state.watches : (state.watch && state.watch.active ? [state.watch] : []);
    if (watches.length > 0) {
      applyWatchRoomList(watches, true);
      if (watchTogetherPanel) watchTogetherPanel.style.display = 'flex';
      const jumpId = pendingJumpStreamId && watches.some(w => w.stream_id === pendingJumpStreamId)
        ? pendingJumpStreamId
        : watches[0].stream_id;
      pendingJumpStreamId = null;
      await selectWatchStream(jumpId, true);
    } else {
      pendingJumpStreamId = null;
      applyWatchRoomList([], true);
    }
  } catch (e) {}
}

function renderPinnedBanner(pinned) {
  currentPinnedMsg = pinned;
  if (pinnedBanner) {
    if (!pinned || !pinned.msg_id) {
      pinnedBanner.style.display = 'none';
    } else {
      const senderName = (pinned.sender || '').split('#')[0];
      if (pinnedSenderLabel) pinnedSenderLabel.textContent = `📌 Sabitlenen Mesaj (${senderName})`;
      if (pinnedPreviewText) pinnedPreviewText.textContent = pinned.preview_text || '';
      pinnedBanner.style.display = 'flex';
    }
  }
  updateRightInfoPanel();
}

function pinMessage(msgId) {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  socket.send(JSON.stringify({
    action: 'pin_message',
    room_id: activeChat.id,
    msg_id: msgId
  }));
}

function unpinMessage() {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  socket.send(JSON.stringify({
    action: 'unpin_message',
    room_id: activeChat.id
  }));
}

// ==================== MESSAGES, EDIT, DELETE, POLLS, GAMES ====================
async function loadMessages(roomId) {
  if (!messagesContainer) return;
  messagesContainer.innerHTML = '<div style="text-align:center; padding:20px; color:var(--text-muted);">Yükleniyor...</div>';
  try {
    const res = await fetch(`/api/messages?room_id=${encodeURIComponent(roomId)}`);
    const data = await res.json();
    messagesContainer.innerHTML = '';

    if (data.length === 0) {
      messagesContainer.innerHTML = `
        <div class="welcome-box">
          <div class="welcome-icon">💬</div>
          <h3>${escapeHtml(activeChat.name)}</h3>
          <p>Henüz mesaj yok. İlk mesajı siz gönderin!</p>
        </div>
      `;
    } else {
      data.forEach(m => appendMessage(m, true));
      scrollToBottom();
      markActiveRoomAsRead();
      updateRightInfoPanel();
    }
    if (activeChat.channelType === 'poll' && typeof updateSubPollCount === 'function') {
      updateSubPollCount();
    }
  } catch (e) {
    messagesContainer.innerHTML = '<div style="text-align:center; padding:20px; color:var(--text-muted);">Henüz mesaj yok.</div>';
  }
}

function getTickIconHTML(status) {
  if (status === 'read') {
    return '<i class="fa-solid fa-check-double msg-tick read" title="Okundu (2 Mavi Tik)"></i>';
  } else if (status === 'delivered') {
    return '<i class="fa-solid fa-check-double msg-tick delivered" title="İletildi (2 Beyaz Tik)"></i>';
  } else {
    return '<i class="fa-solid fa-check msg-tick sent" title="Gönderildi (1 Beyaz Tik)"></i>';
  }
}

function markActiveRoomAsRead() {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      action: 'read_messages',
      room_id: activeChat.id
    }));
  }
}

function getMessagePreviewLabel(m) {
  if (!m) return '';
  if (m.deleted) return 'Bu mesaj silindi';
  if (m.msg_type === 'image') return '📷 Fotoğraf';
  if (m.msg_type === 'video') return '🎬 Video';
  if (m.msg_type === 'audio') return '🎤 Ses Kaydı';
  if (m.msg_type === 'file') return `📎 ${m.file_name || 'Dosya'}`;
  if (m.msg_type === 'poll') return `📊 ${(m.extra_data && m.extra_data.question) || 'Anket'}`;
  if (m.msg_type === 'game') return m.content || '🎮 Mini Oyun';
  if (m.msg_type === 'location') return '📍 Konum Paylaşımı';
  if (m.msg_type === 'gif') return '🎞️ GIF';
  if (m.msg_type === 'sticker') return '🎨 Sticker';
  return m.content || '';
}

function buildLocationBodyHTML(m) {
  const loc = m.extra_data || {};
  const lat = Number(loc.lat);
  const lng = Number(loc.lng);
  if (isNaN(lat) || isNaN(lng)) {
    return `<div class="msg-text">📍 Konum bilgisi okunamadı.</div>`;
  }
  const delta = 0.0045;
  const bbox = `${(lng - delta).toFixed(5)},${(lat - delta).toFixed(5)},${(lng + delta).toFixed(5)},${(lat + delta).toFixed(5)}`;
  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat.toFixed(6)},${lng.toFixed(6)}`;
  const mapsUrl = `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
  const accText = loc.accuracy ? `±${loc.accuracy} m` : '';

  return `
    <div class="location-card">
      <iframe class="location-map-frame" src="${osmUrl}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Konum Haritası"></iframe>
      <div class="location-card-footer">
        <div class="location-title-row">
          <span><i class="fa-solid fa-location-dot" style="color:#ef4444;"></i> ${escapeHtml(loc.label || 'Paylaşılan Konum')}</span>
          ${accText ? `<span class="location-coords">${escapeHtml(accText)}</span>` : ''}
        </div>
        <div class="location-coords">${lat.toFixed(5)}, ${lng.toFixed(5)}</div>
        <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="location-open-btn">
          <i class="fa-solid fa-map-location-dot"></i> Google Haritalar'da Aç
        </a>
      </div>
    </div>
  `;
}

function buildPollBodyHTML(m) {
  const extra = m.extra_data || {};
  const options = Array.isArray(extra.options) ? extra.options : [];
  let totalVotes = 0;
  options.forEach(opt => { totalVotes += (opt.votes || []).length; });

  const optsHTML = options.map(opt => {
    const votes = opt.votes || [];
    const pct = totalVotes > 0 ? Math.round((votes.length / totalVotes) * 100) : 0;
    const votedByMe = votes.includes(currentUser.handle) || votes.includes(currentUser.username);
    return `
      <button type="button" class="poll-option-btn ${votedByMe ? 'voted' : ''}" data-poll-opt="${escapeHtml(opt.id)}">
        <span class="poll-option-fill" style="width:${pct}%"></span>
        <span class="poll-option-content">
          <span class="poll-option-left">
            ${votedByMe ? '<i class="fa-solid fa-circle-check" style="color:#10b981;"></i>' : '<i class="fa-regular fa-circle" style="opacity:0.55;"></i>'}
            <span>${escapeHtml(opt.text)}</span>
          </span>
          <span class="poll-option-stats">${votes.length} (${pct}%)</span>
        </span>
      </button>
    `;
  }).join('');

  return `
    <div class="poll-card">
      <div class="poll-header">
        <i class="fa-solid fa-square-poll-vertical poll-badge-icon"></i>
        <div class="poll-question">${escapeHtml(extra.question || m.content || 'Anket')}</div>
      </div>
      <div class="poll-sub">${extra.multi ? 'Çoklu seçim açık' : 'Tek seçim'}</div>
      <div class="poll-options-list">${optsHTML}</div>
      <div class="poll-total-footer">Toplam ${totalVotes} oy</div>
    </div>
  `;
}

const TR_ALPHABET = [
  'A','B','C','Ç','D','E','F','G','Ğ','H','I','İ','J','K','L',
  'M','N','O','Ö','P','R','S','Ş','T','U','Ü','V','Y','Z'
];

function trUpperJS(str) {
  return (str || '').trim().toLocaleUpperCase('tr-TR');
}

function formatScoresSummary(scores) {
  if (!scores || Object.keys(scores).length === 0) return '';
  return Object.entries(scores)
    .map(([u, sc]) => `${escapeHtml(u.split('#')[0])}: <b>${sc}</b>`)
    .join(' • ');
}

function buildGameBodyHTML(m) {
  const g = m.extra_data || {};
  const type = g.game_type;
  const titleMap = { xox: 'XOX Oyunu', rps: 'Taş-Kağıt-Makas', word: 'Kelime Oyunu' };
  const gameTitle = titleMap[type] || 'Mini Oyun';
  const players = Array.isArray(g.players) ? g.players : [];
  const hasMatchPlayers = players.length >= 2;
  const myLow = (currentUser.handle || '').toLowerCase();
  const isParticipant = !hasMatchPlayers || players.some(p => String(p).toLowerCase() === myLow);
  const p1Name = players[0] ? String(players[0]).split('#')[0] : ((g.challenger || '').split('#')[0] || 'Oyuncu 1');
  const p2Name = players[1] ? String(players[1]).split('#')[0] : ((g.opponent || '').split('#')[0] || 'Oyuncu 2');
  const versusHTML = hasMatchPlayers
    ? `<div class="game-versus-bar">⚔️ ${escapeHtml(p1Name)} vs ${escapeHtml(p2Name)}</div>`
    : '';
  const spectatorHTML = (!isParticipant && hasMatchPlayers)
    ? `<div class="game-spectator-note">👀 İzleyici modu — bu oyun yalnızca ${escapeHtml(p1Name)} ve ${escapeHtml(p2Name)} arasında oynanıyor.</div>`
    : '';

  if (g.invite_status === 'pending') {
    const chalName = (g.challenger || '').split('#')[0] || 'Bir oyuncu';
    const oppName = (g.opponent || '').split('#')[0] || 'Rakip';
    const isOpp = !!(g.opponent && myLow === g.opponent.toLowerCase());
    const isChal = !!(g.challenger && myLow === g.challenger.toLowerCase());
    let actionsHTML = '';
    if (isOpp) {
      actionsHTML = `
        <div class="game-invite-actions">
          <button type="button" class="btn-primary" data-game-action="accept_invite"><i class="fa-solid fa-check"></i> Kabul Et</button>
          <button type="button" class="feature-btn-danger-outline" data-game-action="decline_invite"><i class="fa-solid fa-xmark"></i> Reddet</button>
        </div>`;
    } else if (isChal) {
      actionsHTML = `
        <div class="game-invite-actions">
          <button type="button" class="feature-btn-danger-outline" data-game-action="decline_invite"><i class="fa-solid fa-xmark"></i> Daveti İptal Et</button>
        </div>`;
    }
    return `
      <div class="game-card">
        <div class="game-card-header">
          <span><i class="fa-solid fa-gamepad"></i> ${escapeHtml(gameTitle)}</span>
          <span class="game-round-pill">Davet</span>
        </div>
        ${versusHTML}
        <div class="game-invite-card-body">
          <div class="game-invite-desc"><strong>${escapeHtml(chalName)}</strong>, <strong>${escapeHtml(oppName)}</strong> kişisini ${escapeHtml(gameTitle)} oynamaya davet etti! ${isOpp ? 'Kabul edersen oyun başlayacak.' : `${escapeHtml(oppName)} yanıtı bekleniyor...`}</div>
          ${actionsHTML}
        </div>
      </div>
    `;
  }

  if (g.invite_status === 'declined') {
    const oppName = (g.opponent || '').split('#')[0] || 'Rakip';
    return `
      <div class="game-card">
        <div class="game-card-header">
          <span><i class="fa-solid fa-gamepad"></i> ${escapeHtml(gameTitle)}</span>
          <span class="game-round-pill">Reddedildi</span>
        </div>
        ${versusHTML}
        <div class="game-status-text">❌ ${escapeHtml(oppName)} oyun davetini reddetti.</div>
      </div>
    `;
  }

  if (type === 'xox') {
    const board = g.board || Array(9).fill('');
    const winLine = g.win_line || [];
    const pxName = g.player_x ? g.player_x.split('#')[0] : 'Oyuncu 1';
    const poName = g.player_o ? g.player_o.split('#')[0] : 'Bekleniyor';

    let statusText = '';
    if (g.status === 'win') {
      statusText = `${(g.winner || '').split('#')[0]} Kazandı!`;
    } else if (g.status === 'draw') {
      statusText = 'Berabere Bitti!';
    } else {
      statusText = g.turn === 'X'
        ? `Sıra: X (${pxName})`
        : (g.player_o ? `Sıra: O (${poName})` : 'Sıra: O (Katılmak için kareye tıkla)');
    }

    const cellsHTML = board.map((cell, idx) => {
      const cls = cell === 'X' ? 'mark-x' : (cell === 'O' ? 'mark-o' : '');
      const winCls = winLine.includes(idx) ? 'win-cell' : '';
      const disabled = !isParticipant || cell !== '' || g.status !== 'playing' ? 'disabled' : '';
      return `<button type="button" class="xox-cell ${cls} ${winCls}" data-xox-idx="${idx}" ${disabled}>${escapeHtml(cell)}</button>`;
    }).join('');

    const scoresStr = formatScoresSummary(g.scores);

    return `
      <div class="game-card">
        <div class="game-card-header">
          <span><i class="fa-solid fa-table-cells"></i> XOX Oyunu</span>
          <span class="game-round-pill">${g.round || 1}. El</span>
        </div>
        ${versusHTML}
        <div class="game-status-text">${escapeHtml(statusText)}</div>
        <div class="xox-board">${cellsHTML}</div>
        ${scoresStr ? `<div class="game-scores-line">Skor: ${scoresStr}</div>` : ''}
        ${(g.status !== 'playing' && isParticipant) ? `<button type="button" class="game-rematch-btn" data-game-action="rematch"><i class="fa-solid fa-rotate"></i> Tekrar Oyna</button>` : ''}
        ${spectatorHTML}
      </div>
    `;
  }

  if (type === 'rps') {
    const icons = { rock: 'Taş', paper: 'Kağıt', scissors: 'Makas' };
    const localKey = `${m.id}_r${g.round || 1}`;
    const myLocal = myLocalRpsPicks[localKey] || '';
    const pickedUsers = g.picked_users || [];
    const iPicked = pickedUsers.includes(currentUser.handle) || pickedUsers.includes(currentUser.username);
    const revealedPicks = g.revealed_picks || {};

    let statusText = 'Seçimini yap (rakip göremez)';
    if (g.revealed) {
      statusText = g.last_result || 'Sonuç Açıklandı!';
    } else if (pickedUsers.length === 1) {
      const who = pickedUsers[0].split('#')[0];
      statusText = iPicked ? 'Seçimin kilitlendi! Rakip bekleniyor...' : `${who} seçti, şimdi sen seç!`;
    }

    let contentHTML = '';
    if (g.revealed) {
      const rows = Object.entries(revealedPicks).map(([u, ch]) => `
        <div class="rps-reveal-row">
          <strong>${escapeHtml(u.split('#')[0])}</strong>
          <span>${icons[ch] || ch}</span>
        </div>
      `).join('');
      contentHTML = `<div class="rps-reveal-box">${rows}</div>`;
    } else {
      const choices = [
        { k: 'rock', ico: 'fa-hand-back-fist', l: 'Taş' },
        { k: 'paper', ico: 'fa-hand', l: 'Kağıt' },
        { k: 'scissors', ico: 'fa-hand-scissors', l: 'Makas' }
      ];
      contentHTML = `
        <div class="rps-choices-row">
          ${choices.map(c => `
            <button type="button" class="rps-choice-btn ${myLocal === c.k ? 'picked' : ''}" data-rps-pick="${c.k}" ${(!isParticipant || iPicked) ? 'disabled' : ''}>
              <span><i class="fa-solid ${c.ico}"></i></span>
              <small>${c.l}</small>
            </button>
          `).join('')}
        </div>
      `;
    }

    const scoresStr = formatScoresSummary(g.scores);
    return `
      <div class="game-card">
        <div class="game-card-header">
          <span><i class="fa-solid fa-hand-back-fist"></i> Taş-Kağıt-Makas</span>
          <span class="game-round-pill">${g.round || 1}. El</span>
        </div>
        ${versusHTML}
        <div class="game-status-text">${escapeHtml(statusText)}</div>
        ${contentHTML}
        ${scoresStr ? `<div class="game-scores-line">Skor: ${scoresStr}</div>` : ''}
        ${(g.revealed && isParticipant) ? `<button type="button" class="game-rematch-btn" data-game-action="next_round"><i class="fa-solid fa-forward"></i> Sonraki El</button>` : ''}
        ${spectatorHTML}
      </div>
    `;
  }

  if (type === 'word') {
    const masked = g.masked_word || [];
    const guessed = g.guessed_letters || [];
    const wrong = g.wrong_letters || [];
    const maxWrong = g.max_wrong || 6;
    const livesLeft = Math.max(0, maxWrong - wrong.length);

    let statusText = `İpucu: ${g.hint || 'Genel'}`;
    if (g.status === 'won') {
      statusText = `${(g.winner || '').split('#')[0]} kelimeyi bildi: ${g.revealed_word || ''}`;
    } else if (g.status === 'lost') {
      statusText = `Hak bitti! Kelime: ${g.revealed_word || ''}`;
    }

    const wordBoxes = masked.map(ch =>
      ch === ' ' ? `<span class="word-space-gap"></span>` : `<span class="word-letter-box">${ch === '_' ? '&nbsp;' : escapeHtml(ch)}</span>`
    ).join('');

    const kbDisabled = !isParticipant || g.status !== 'playing';
    const keysHTML = TR_ALPHABET.map(l => {
      let cls = '';
      if (guessed.includes(l)) cls = 'correct';
      else if (wrong.includes(l)) cls = 'wrong';
      const dis = kbDisabled || cls !== '' ? 'disabled' : '';
      return `<button type="button" class="word-key-btn ${cls}" data-word-letter="${l}" ${dis}>${l}</button>`;
    }).join('');

    const scoresStr = formatScoresSummary(g.scores);

    return `
      <div class="game-card word-game-card">
        <div class="game-card-header">
          <span><i class="fa-solid fa-font"></i> Kelime Oyunu</span>
          <span class="game-round-pill">${livesLeft}/${maxWrong} Hak</span>
        </div>
        ${versusHTML}
        <div class="game-status-text">${escapeHtml(statusText)}</div>
        <div class="word-masked-row">${wordBoxes}</div>
        ${g.status === 'playing' ? (isParticipant ? `
          <div class="word-keyboard">${keysHTML}</div>
          <div class="word-full-guess-row">
            <input type="text" class="word-full-input" placeholder="Tüm kelimeyi yaz..." maxlength="24">
            <button type="button" class="word-full-btn">Bil</button>
          </div>
        ` : '') : (isParticipant ? `
          <button type="button" class="game-rematch-btn" data-game-action="new_word">
            <i class="fa-solid fa-dice"></i> Yeni Kelime Başlat
          </button>
        ` : '')}
        ${scoresStr ? `<div class="game-scores-line">Puan: ${scoresStr}</div>` : ''}
        ${spectatorHTML}
      </div>
    `;
  }

  return `<div class="msg-text">${escapeHtml(m.content || 'Oyun')}</div>`;
}

function buildMessageBodyHTML(m) {
  if (m.deleted) {
    return `<div class="msg-deleted"><i class="fa-solid fa-ban"></i> Bu mesaj silindi</div>`;
  }
  if (m.msg_type === 'bot') {
    const ex = m.extra_data || {};
    if (ex.bot_card === 'announcement') {
      return `
        <div class="bot-card-box">
          <div class="bot-card-title"><i class="fa-solid fa-bullhorn"></i> Resmi Duyuru</div>
          <div>${linkify(escapeHtml(m.content || ''))}</div>
        </div>
      `;
    }
    if (ex.bot_card === 'rules') {
      return `
        <div class="bot-card-box">
          <div class="bot-card-title"><i class="fa-solid fa-scroll"></i> ${escapeHtml(ex.title || 'Sunucu Kuralları')}</div>
          <div>${linkify(escapeHtml(m.content || ''))}</div>
        </div>
      `;
    }
    if (ex.bot_card === 'leaderboard' && Array.isArray(ex.leaders)) {
      const rowsHtml = ex.leaders.map(l => `
        <div class="bot-leader-row">
          <span><strong>#${l.rank}</strong> ${escapeHtml(l.name)}</span>
          <span>Sv.${l.level} • ${l.xp} XP</span>
        </div>
      `).join('');
      return `
        <div class="bot-card-box">
          <div class="bot-card-title"><i class="fa-solid fa-trophy"></i> Sunucu Sıralaması</div>
          ${rowsHtml}
        </div>
      `;
    }
    return `<div class="msg-text">${linkify(escapeHtml(m.content || ''))}</div>`;
  }
  if (m.msg_type === 'poll') {
    return buildPollBodyHTML(m);
  }
  if (m.msg_type === 'game') {
    return buildGameBodyHTML(m);
  }
  if (m.msg_type === 'location') {
    return buildLocationBodyHTML(m);
  }
  if (m.msg_type === 'sticker' && m.file_url) {
    const isFav = isMediaFavorited('sticker', m.file_url);
    return `
      <div class="msg-sticker-wrap">
        <img src="${escapeHtml(m.file_url)}" class="msg-sticker-img" onclick="openImageModal('${escapeHtml(m.file_url)}')" loading="lazy" alt="${escapeHtml(m.file_name || 'Sticker')}">
        <button type="button" class="media-fav-float-btn ${isFav ? 'favorited' : ''}" data-fav-kind="sticker" data-fav-url="${escapeHtml(m.file_url)}" data-fav-title="${escapeHtml(m.file_name || 'Sticker')}" title="${isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}"><i class="fa-solid fa-star"></i></button>
      </div>
    `;
  }
  if (m.msg_type === 'gif' && m.file_url) {
    const isFav = isMediaFavorited('gif', m.file_url);
    return `
      <div class="msg-gif-wrap">
        <img src="${escapeHtml(m.file_url)}" class="msg-gif-img" onclick="openImageModal('${escapeHtml(m.file_url)}')" loading="lazy" alt="${escapeHtml(m.file_name || m.content || 'GIF')}">
        <button type="button" class="media-fav-float-btn ${isFav ? 'favorited' : ''}" data-fav-kind="gif" data-fav-url="${escapeHtml(m.file_url)}" data-fav-title="${escapeHtml(m.file_name || m.content || 'GIF')}" title="${isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}"><i class="fa-solid fa-star"></i></button>
        <span class="msg-gif-badge">GIF</span>
      </div>
    `;
  }
  if (m.msg_type === 'image' && m.file_url) {
    return `
      <img src="${m.file_url}" class="msg-image" onclick="openImageModal('${m.file_url}')" alt="Resim" />
      ${m.content ? `<div style="margin-top: 6px;">${linkify(escapeHtml(m.content))}</div>` : ''}
    `;
  }
  if (m.msg_type === 'video' && m.file_url) {
    return `
      <video src="${m.file_url}" controls playsinline class="msg-image"></video>
      ${m.content ? `<div style="margin-top: 6px;">${linkify(escapeHtml(m.content))}</div>` : ''}
    `;
  }
  if (m.msg_type === 'audio' && m.file_url) {
    return createAudioPlayerHTML(m.file_url);
  }
  if (m.msg_type === 'file' && m.file_url) {
    const fInfo = getFileIconInfo(m.file_name || m.file_url);
    const sizeText = typeof m.file_size === 'string' && m.file_size.trim() ? escapeHtml(m.file_size) : formatBytes(m.file_size || 0);
    return `
      <div class="file-attachment">
        <div class="file-icon ${fInfo.cls}"><i class="${fInfo.icon}"></i></div>
        <div class="file-info">
          <span class="file-name">${escapeHtml(m.file_name || 'Dosya')}</span>
          <span class="file-size">${sizeText}</span>
        </div>
        <a href="${m.file_url}" download="${escapeHtml(m.file_name || 'dosya')}" class="file-download-btn" title="İndir"><i class="fa-solid fa-download"></i></a>
      </div>
      ${m.content ? `<div style="margin-top: 6px;">${linkify(escapeHtml(m.content))}</div>` : ''}
    `;
  }
  return `<div class="msg-text">${linkify(escapeHtml(m.content))}</div>`;
}

function bindInteractiveMessageBody(row, m) {
  const bodyEl = row.querySelector('.bubble-body');
  if (!bodyEl) return;

  bodyEl.querySelectorAll('[data-fav-kind]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMediaFavorite(btn.dataset.favKind, btn.dataset.favUrl, btn.dataset.favTitle || '');
    });
  });

  bodyEl.querySelectorAll('[data-poll-opt]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          action: 'vote_poll',
          msg_id: m.id,
          room_id: activeChat.id,
          option_id: btn.dataset.pollOpt
        }));
      }
    });
  });

  bodyEl.querySelectorAll('[data-xox-idx]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          action: 'game_action',
          msg_id: m.id,
          room_id: activeChat.id,
          index: parseInt(btn.dataset.xoxIdx, 10)
        }));
      }
    });
  });

  bodyEl.querySelectorAll('[data-rps-pick]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const choice = btn.dataset.rpsPick;
      const g = m.extra_data || {};
      myLocalRpsPicks[`${m.id}_r${g.round || 1}`] = choice;
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          action: 'game_action',
          msg_id: m.id,
          room_id: activeChat.id,
          choice: choice
        }));
      }
      btn.classList.add('picked');
    });
  });

  bodyEl.querySelectorAll('[data-word-letter]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          action: 'game_action',
          msg_id: m.id,
          room_id: activeChat.id,
          action_type: 'guess',
          letter: btn.dataset.wordLetter
        }));
      }
    });
  });

  const fullInput = bodyEl.querySelector('.word-full-input');
  const fullBtn = bodyEl.querySelector('.word-full-btn');
  if (fullBtn && fullInput) {
    const sendWordGuess = () => {
      const val = fullInput.value.trim();
      if (!val || !socket || socket.readyState !== WebSocket.OPEN) return;
      socket.send(JSON.stringify({
        action: 'game_action',
        msg_id: m.id,
        room_id: activeChat.id,
        action_type: 'guess_word',
        word: val
      }));
    };
    fullBtn.addEventListener('click', (e) => { e.stopPropagation(); sendWordGuess(); });
    fullInput.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); sendWordGuess(); }
    });
  }

  bodyEl.querySelectorAll('[data-game-action]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          action: 'game_action',
          msg_id: m.id,
          room_id: activeChat.id,
          action_type: btn.dataset.gameAction
        }));
      }
    });
  });
}

function renderMessageActionsHTML(m, isMe) {
  if (m.deleted) return '';
  return `
    <button class="action-btn reply-btn" title="Yanıtla"><i class="fa-solid fa-reply"></i></button>
    <button class="action-btn react-btn" title="Tepki Ver"><i class="fa-regular fa-face-smile"></i></button>
    <button class="action-btn pin-btn" title="Sabitle"><i class="fa-solid fa-thumbtack"></i></button>
    ${isMe && m.msg_type === 'text' ? '<button class="action-btn edit-btn" title="Düzenle"><i class="fa-solid fa-pen"></i></button>' : ''}
    ${isMe ? '<button class="action-btn delete-btn" title="Herkesten Sil"><i class="fa-solid fa-trash"></i></button>' : ''}
  `;
}

function bindMessageActions(row, m, displaySender) {
  const actionsEl = row.querySelector('.msg-actions');
  if (!actionsEl) return;

  const replyBtn = actionsEl.querySelector('.reply-btn');
  const reactBtn = actionsEl.querySelector('.react-btn');
  const pinBtn = actionsEl.querySelector('.pin-btn');
  const editBtn = actionsEl.querySelector('.edit-btn');
  const deleteBtn = actionsEl.querySelector('.delete-btn');

  if (replyBtn) {
    replyBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      row.classList.remove('actions-open');
      setReplyTarget(m.id, displaySender, getMessagePreviewLabel(messagesStore[m.id] || m));
    });
  }
  if (reactBtn) {
    reactBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      row.classList.remove('actions-open');
      showQuickReactions(reactBtn, m.id);
    });
  }
  if (pinBtn) {
    pinBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      row.classList.remove('actions-open');
      pinMessage(m.id);
    });
  }
  if (editBtn) {
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      row.classList.remove('actions-open');
      startEditMessage(m.id);
    });
  }
  if (deleteBtn) {
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      row.classList.remove('actions-open');
      deleteMessageForEveryone(m.id);
    });
  }
}

function appendMessage(m, skipPanelRefresh = false) {
  if (!messagesContainer) return;
  const welcome = messagesContainer.querySelector('.welcome-box');
  if (welcome) welcome.remove();

  messagesStore[m.id] = m;
  const isBotMsg = m.msg_type === 'bot';
  const isMe = !isBotMsg && (m.sender === currentUser.handle || m.sender === currentUser.username);
  const botExtra = (isBotMsg && m.extra_data) ? m.extra_data : {};
  const isStickerMsg = !m.deleted && m.msg_type === 'sticker' && !!m.file_url;
  const isFramelessMedia = !m.deleted && (isStickerMsg || (m.msg_type === 'gif' && !!m.file_url) || (m.msg_type === 'image' && !!m.file_url && !m.content));
  const isPollMsg = m.msg_type === 'poll' && !m.deleted;
  const row = document.createElement('div');
  row.className = `message-row ${isMe ? 'me' : 'other'}${isBotMsg ? ' bot-msg' : ''}${isPollMsg ? ' is-poll-msg' : ''}`;
  row.dataset.msgId = m.id;
  if (isBotMsg && botExtra.bot_color) {
    row.style.setProperty('--bot-color', botExtra.bot_color);
  }

  const timeStr = m.timestamp ? m.timestamp.split(' ')[1].slice(0, 5) : '';
  const displaySender = m.sender ? m.sender.split('#')[0] : '';
  const senderProf = isBotMsg ? null : getProfileFor(m.sender);
  const senderTitle = senderProf && senderProf.status_text ? `title="${escapeHtml(senderProf.status_text)}"` : '';

  let replyHTML = '';
  if (!m.deleted && m.reply_to_id && m.reply_to_text) {
    replyHTML = `
      <div class="msg-reply-quote" onclick="scrollToMessage('${m.reply_to_id}')">
        <strong class="quote-sender">${escapeHtml(m.reply_to_sender || '')}</strong>
        <p class="quote-text">${escapeHtml(m.reply_to_text)}</p>
      </div>
    `;
  }

  const senderHeaderHtml = isBotMsg
    ? `<span class="bot-sender-head"><span class="sender-name" style="color: ${escapeHtml(botExtra.bot_color || 'var(--accent)')}">${escapeHtml(displaySender || 'Sunucu Botu')}</span><span class="bot-tag-pill">BOT</span></span>`
    : (!isMe && !activeChat.isDirect ? `<span class="sender-name clickable-sender" ${senderTitle} style="color: ${stringToColor(displaySender)}">${escapeHtml(displaySender)}</span>` : '');

  row.innerHTML = `
    <div class="msg-bubble-wrap">
      <div class="message-bubble bubble ${isFramelessMedia ? 'media-frameless' : ''}${isStickerMsg ? ' sticker-bubble' : ''}">
        ${senderHeaderHtml}
        ${replyHTML}
        <div class="bubble-body">${buildMessageBodyHTML(m)}</div>
        <div class="bubble-meta">
          ${m.edited && !m.deleted ? '<span class="msg-edited-badge">(düzenlendi)</span>' : ''}
          <span class="msg-time">${timeStr}</span>
          ${isMe ? getTickIconHTML(m.status) : ''}
        </div>
        <div class="reactions-container"></div>
      </div>
      <div class="msg-actions">${renderMessageActionsHTML(m, isMe)}</div>
    </div>
    ${!isMe ? `<div class="avatar msg-sender-avatar ${isBotMsg ? 'bot-avatar-badge' : ''}" data-sender-handle="${escapeHtml(m.sender || '')}" title="${escapeHtml(displaySender)}"></div>` : ''}
  `;

  messagesContainer.appendChild(row);
  if (!isMe) {
    const msgAvatarEl = row.querySelector('.msg-sender-avatar');
    if (msgAvatarEl) {
      if (isBotMsg) {
        msgAvatarEl.innerHTML = `<i class="fa-solid ${escapeHtml(botExtra.bot_icon || 'fa-robot')}"></i>`;
        msgAvatarEl.style.background = botExtra.bot_color || '#6366f1';
      } else if (m.sender) {
        setAvatarElement(msgAvatarEl, displaySender, senderProf && senderProf.color, senderProf && senderProf.avatar_url);
        msgAvatarEl.addEventListener('click', (e) => {
          e.stopPropagation();
          openUserProfileCard(m.sender);
        });
      }
    }
  }
  const senderLabelEl = row.querySelector('.sender-name.clickable-sender');
  if (senderLabelEl && m.sender) {
    senderLabelEl.addEventListener('click', (e) => {
      e.stopPropagation();
      openUserProfileCard(m.sender);
    });
  }
  bindInteractiveMessageBody(row, m);
  bindMessageActions(row, m, displaySender);
  renderReactions(row.querySelector('.reactions-container'), (!m.deleted && m.reactions) || {}, m.id);
  if (!skipPanelRefresh && (m.msg_type === 'image' || m.msg_type === 'gif')) {
    updateRightInfoPanel();
  }

  // Mobile tap-to-toggle action toolbar on bubble
  const bubbleEl = row.querySelector('.message-bubble');
  if (bubbleEl) {
    bubbleEl.addEventListener('click', (e) => {
      if (e.target.closest('button, a, input, img, video, audio, .msg-reply-quote, .reaction-pill')) return;
      const wasOpen = row.classList.contains('actions-open');
      document.querySelectorAll('.message-row.actions-open').forEach(r => r.classList.remove('actions-open'));
      if (!wasOpen && !messagesStore[m.id].deleted) row.classList.add('actions-open');
    });
  }
}

function handleMessageEditedDOM(msgId, newContent) {
  const m = messagesStore[msgId];
  if (m) {
    m.content = newContent;
    m.edited = true;
  }
  const row = document.querySelector(`.message-row[data-msg-id="${msgId}"]`);
  if (!row) return;
  const bodyEl = row.querySelector('.bubble-body');
  if (bodyEl) bodyEl.innerHTML = `<div class="msg-text">${linkify(escapeHtml(newContent))}</div>`;
  const metaEl = row.querySelector('.bubble-meta');
  if (metaEl && !metaEl.querySelector('.msg-edited-badge')) {
    const badge = document.createElement('span');
    badge.className = 'msg-edited-badge';
    badge.textContent = '(düzenlendi)';
    metaEl.insertBefore(badge, metaEl.firstChild);
  }
}

function handleMessageDeletedDOM(msgId) {
  const m = messagesStore[msgId];
  if (m) {
    m.deleted = true;
    m.content = 'Bu mesaj silindi';
    m.extra_data = {};
  }
  const row = document.querySelector(`.message-row[data-msg-id="${msgId}"]`);
  if (!row) return;
  const quoteEl = row.querySelector('.msg-reply-quote');
  if (quoteEl) quoteEl.remove();
  const bodyEl = row.querySelector('.bubble-body');
  if (bodyEl) bodyEl.innerHTML = `<div class="msg-deleted"><i class="fa-solid fa-ban"></i> Bu mesaj silindi</div>`;
  const editedBadge = row.querySelector('.msg-edited-badge');
  if (editedBadge) editedBadge.remove();
  const reactsEl = row.querySelector('.reactions-container');
  if (reactsEl) reactsEl.innerHTML = '';
  const actionsEl = row.querySelector('.msg-actions');
  if (actionsEl) actionsEl.innerHTML = '';
}

function updateMessageExtraDOM(msgId, extraData) {
  const m = messagesStore[msgId];
  if (!m) return;
  m.extra_data = extraData;
  const row = document.querySelector(`.message-row[data-msg-id="${msgId}"]`);
  if (!row) return;
  const bodyEl = row.querySelector('.bubble-body');
  if (!bodyEl) return;
  bodyEl.innerHTML = buildMessageBodyHTML(m);
  bindInteractiveMessageBody(row, m);
}

function scrollToBottom() {
  if (!messagesContainer) return;
  setTimeout(() => {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }, 50);
}

// ==================== SENDING & EDITING MESSAGES ====================
function processSlashCommand(rawText) {
  const lower = rawText.toLowerCase();
  if (lower === '/zar') {
    const roll = Math.floor(1 + Math.random() * 6);
    return `🎲 ${currentUser.username} zar attı: ${roll}`;
  }
  if (lower === '/yazitura' || lower === '/para') {
    const side = Math.random() < 0.5 ? 'YAZI' : 'TURA';
    return `🪙 ${currentUser.username} para attı: ${side}!`;
  }
  if (lower.startsWith('/karar ')) {
    const opts = rawText.slice(7).split(',').map(s => s.trim()).filter(Boolean);
    if (opts.length >= 2) {
      const pick = opts[Math.floor(Math.random() * opts.length)];
      return `🎯 Karar (${opts.join(' / ')}): ${pick}`;
    }
  }
  return rawText;
}

function sendMessage() {
  if (!activeChat.id) {
    showToast('Önce bir sunucu veya sohbet seçin.');
    return;
  }
  if (!messageInput) return;
  const rawText = messageInput.value.trim();
  if (!rawText) return;
  const text = editTarget ? rawText : processSlashCommand(rawText);

  if (editTarget) {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        action: 'edit_message',
        msg_id: editTarget,
        room_id: activeChat.id,
        content: text
      }));
    }
    messageInput.value = '';
    messageInput.style.height = 'auto';
    cancelEdit();
    sendTypingStatus(false);
    return;
  }

  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      action: 'send_message',
      room_id: activeChat.id,
      content: text,
      msg_type: 'text',
      reply_to_id: replyTarget ? replyTarget.id : null,
      reply_to_text: replyTarget ? replyTarget.text : null,
      reply_to_sender: replyTarget ? replyTarget.sender : null
    }));
  }

  messageInput.value = '';
  messageInput.style.height = 'auto';
  cancelReply();
  sendTypingStatus(false);
}

function startEditMessage(msgId) {
  const m = messagesStore[msgId];
  if (!m || m.deleted || m.msg_type !== 'text') return;
  cancelReply();
  editTarget = msgId;
  if (editPreview) editPreview.textContent = m.content || '';
  if (editBanner) editBanner.style.display = 'flex';
  if (messageInput) {
    messageInput.value = m.content || '';
    messageInput.focus();
    messageInput.style.height = 'auto';
    messageInput.style.height = `${Math.min(messageInput.scrollHeight, 120)}px`;
  }
}

function cancelEdit() {
  if (editTarget && messageInput) {
    messageInput.value = '';
    messageInput.style.height = 'auto';
  }
  editTarget = null;
  if (editBanner) editBanner.style.display = 'none';
}

function deleteMessageForEveryone(msgId) {
  if (!confirm('Bu mesaj herkesten silinsin mi?')) return;
  if (editTarget === msgId) cancelEdit();
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      action: 'delete_message',
      msg_id: msgId,
      room_id: activeChat.id
    }));
  }
}

function sendTypingStatus(isTyping) {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      action: 'typing',
      room_id: activeChat.id,
      is_typing: isTyping
    }));
  }
}

// ==================== REPLY & REACTIONS ====================
function setReplyTarget(id, sender, text) {
  cancelEdit();
  replyTarget = { id, sender, text };
  if (replySender) replySender.textContent = sender;
  if (replyPreview) replyPreview.textContent = text;
  if (replyBanner) replyBanner.style.display = 'flex';
  if (messageInput) messageInput.focus();
}

function cancelReply() {
  replyTarget = null;
  if (replyBanner) replyBanner.style.display = 'none';
}

function showQuickReactions(btn, msgId) {
  document.querySelectorAll('.quick-reactions-popover').forEach(p => p.remove());

  const pop = document.createElement('div');
  pop.className = 'quick-reactions-popover';
  const quick = ['❤️', '👍', '😂', '🔥', '😮', '😢', '🙏', '🎉', '💯'];
  quick.forEach(emoji => {
    const s = document.createElement('span');
    s.className = 'pop-emoji';
    s.textContent = emoji;
    s.addEventListener('click', () => {
      sendReaction(msgId, emoji);
      pop.remove();
    });
    pop.appendChild(s);
  });

  document.body.appendChild(pop);
  const rect = btn.getBoundingClientRect();
  pop.style.top = `${Math.max(10, rect.top - 48)}px`;
  pop.style.left = `${Math.max(10, Math.min(window.innerWidth - 250, rect.left - 80))}px`;

  setTimeout(() => {
    document.addEventListener('click', function closePop(e) {
      if (!pop.contains(e.target) && e.target !== btn) {
        pop.remove();
        document.removeEventListener('click', closePop);
      }
    });
  }, 10);
}

function sendReaction(msgId, emoji) {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      action: 'reaction',
      msg_id: msgId,
      room_id: activeChat.id,
      emoji: emoji
    }));
  }
}

function renderReactions(container, reactions, msgId) {
  if (!container) return;
  container.innerHTML = '';
  for (const [emoji, users] of Object.entries(reactions)) {
    if (!users || users.length === 0) continue;
    const hasMine = users.includes(currentUser.handle) || users.includes(currentUser.username);
    const pill = document.createElement('span');
    pill.className = `reaction-pill ${hasMine ? 'my-reaction' : ''}`;
    pill.innerHTML = `${emoji} <small>${users.length}</small>`;
    pill.title = users.map(u => u.split('#')[0]).join(', ');
    pill.addEventListener('click', () => sendReaction(msgId, emoji));
    container.appendChild(pill);
  }
}

function updateReactionsInDOM(msgId, reactions) {
  const m = messagesStore[msgId];
  if (m) m.reactions = reactions;
  const row = document.querySelector(`.message-row[data-msg-id="${msgId}"]`);
  if (row) {
    const cont = row.querySelector('.reactions-container');
    renderReactions(cont, reactions, msgId);
  }
}

// ==================== WATCH TOGETHER (ÇOKLU YAYIN & YAYINCI KONTROLÜ) ====================
let ytApiLoadingPromise = null;
let ytPlayer = null;
let ytPlayerHostMode = null;
let currentWatchVideoId = '';
let isApplyingRemoteWatch = false;

function loadYouTubeIframeAPI() {
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (ytApiLoadingPromise) return ytApiLoadingPromise;
  ytApiLoadingPromise = new Promise((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      resolve();
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.onerror = () => resolve();
    document.head.appendChild(tag);
    setTimeout(resolve, 4000);
  });
  return ytApiLoadingPromise;
}

function extractYouTubeId(url) {
  if (!url) return '';
  const trimmed = url.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/live\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/
  ];
  for (const re of patterns) {
    const match = trimmed.match(re);
    if (match && match[1]) return match[1];
  }
  return '';
}

function getSelectedWatchStream() {
  if (!selectedWatchStreamId) return null;
  return roomWatchStreams.find(s => s.stream_id === selectedWatchStreamId) || null;
}

function getOwnWatchStream() {
  return roomWatchStreams.find(
    s => s.host_handle && s.host_handle.toLowerCase() === currentUser.handle.toLowerCase()
  ) || null;
}

function isSelectedStreamHost() {
  const s = getSelectedWatchStream();
  return !!(s && s.host_handle && s.host_handle.toLowerCase() === currentUser.handle.toLowerCase());
}

function computeLiveStreamTime(stream) {
  if (!stream) return 0;
  let t = Number(stream.current_time || 0);
  if (stream.playing && watchStreamReceivedAt[stream.stream_id]) {
    t += Math.max(0, (Date.now() - watchStreamReceivedAt[stream.stream_id]) / 1000);
  }
  return t;
}

function destroyWatchPlayerOnly() {
  currentWatchVideoId = '';
  ytPlayerHostMode = null;
  if (ytPlayer && typeof ytPlayer.destroy === 'function') {
    try { ytPlayer.destroy(); } catch (e) {}
    ytPlayer = null;
  }
  const cont = document.getElementById('yt-player-container');
  if (cont) cont.innerHTML = '';
  const directVid = document.getElementById('watch-direct-video');
  if (directVid) {
    directVid.pause();
    directVid.src = '';
    directVid.style.display = 'none';
  }
  const placeholder = document.getElementById('watch-yt-placeholder');
  if (placeholder) placeholder.style.display = 'flex';
}

function resetWatchUIForRoomSwitch() {
  watchRoomState = null;
  roomWatchStreams = [];
  selectedWatchStreamId = null;
  watchComposeMode = false;
  watchStreamReceivedAt = {};
  if (watchTogetherBtn) watchTogetherBtn.classList.remove('watch-active-btn');
  if (watchTogetherPanel) watchTogetherPanel.style.display = 'none';
  destroyWatchPlayerOnly();
  renderWatchStreamsBar();
  updateWatchControlsVisibility();
  if (watchSyncStatus) watchSyncStatus.textContent = 'Hazır';
}

function renderWatchStreamsBar() {
  if (!watchStreamsList) return;
  watchStreamsList.innerHTML = '';

  if (roomWatchStreams.length === 0) {
    const emptyChip = document.createElement('span');
    emptyChip.className = 'watch-no-streams-hint';
    emptyChip.textContent = 'Bu odada aktif yayın yok';
    watchStreamsList.appendChild(emptyChip);
  } else {
    roomWatchStreams.forEach(st => {
      const chip = document.createElement('button');
      chip.type = 'button';
      const isActive = st.stream_id === selectedWatchStreamId && !watchComposeMode;
      const isOwn = st.host_handle && st.host_handle.toLowerCase() === currentUser.handle.toLowerCase();
      chip.className = `watch-stream-chip ${isActive ? 'active' : ''}`;
      chip.dataset.streamId = st.stream_id;
      const hostLabel = st.host_name || (st.host_handle || '').split('#')[0] || 'Yayıncı';
      chip.innerHTML = `<span class="watch-live-dot ${st.playing ? 'playing' : ''}"></span> <span>${escapeHtml(hostLabel)}${isOwn ? ' (Sen)' : ''}</span>`;
      chip.title = `${hostLabel} yayını${st.playing ? ' (Oynatılıyor)' : ' (Duraklatıldı)'}`;
      chip.addEventListener('click', () => {
        selectWatchStream(st.stream_id, true);
      });
      watchStreamsList.appendChild(chip);
    });
  }

  if (watchNewStreamBtn) {
    const hasOwn = !!getOwnWatchStream();
    watchNewStreamBtn.innerHTML = hasOwn
      ? '<i class="fa-solid fa-pen"></i> Yayınımı Değiştir'
      : '<i class="fa-solid fa-plus"></i> Yayın Aç';
  }
}

function updateWatchControlsVisibility() {
  const s = getSelectedWatchStream();
  const isHost = isSelectedStreamHost();
  const hasStream = !!s && !watchComposeMode;

  if (watchHostControls) {
    watchHostControls.style.display = (hasStream && isHost) ? 'flex' : 'none';
  }
  if (watchCloseAllBtn) {
    watchCloseAllBtn.style.display = (hasStream && isHost) ? 'inline-flex' : 'none';
  }
  if (watchUrlBar) {
    watchUrlBar.style.display = (watchComposeMode || !s || isHost) ? 'flex' : 'none';
  }
  if (watchViewerBar) {
    watchViewerBar.style.display = (hasStream && !isHost) ? 'flex' : 'none';
  }
  if (watchViewerShield) {
    watchViewerShield.style.display = (hasStream && !isHost) ? 'block' : 'none';
  }
  if (watchViewerLabel && s && !isHost) {
    const hostLabel = s.host_name || (s.host_handle || '').split('#')[0] || 'Yayıncı';
    watchViewerLabel.textContent = `👁️ ${hostLabel} yayını • Kontrol sadece yayıncıda`;
  }
  const directVid = document.getElementById('watch-direct-video');
  if (directVid) {
    directVid.controls = !!isHost;
  }
}

function applyWatchRoomList(watches) {
  roomWatchStreams = Array.isArray(watches) ? watches : [];
  const now = Date.now();
  roomWatchStreams.forEach(s => {
    watchStreamReceivedAt[s.stream_id] = now;
  });
  if (watchTogetherBtn) {
    watchTogetherBtn.classList.toggle('watch-active-btn', roomWatchStreams.length > 0);
  }
  if (selectedWatchStreamId && !roomWatchStreams.some(s => s.stream_id === selectedWatchStreamId)) {
    selectedWatchStreamId = null;
  }
  renderWatchStreamsBar();
  updateWatchControlsVisibility();
}

async function selectWatchStream(streamId, forceMount = false) {
  const s = roomWatchStreams.find(item => item.stream_id === streamId);
  if (!s) return;

  const changedStream = selectedWatchStreamId !== streamId;
  selectedWatchStreamId = streamId;
  watchComposeMode = false;
  watchRoomState = s;

  renderWatchStreamsBar();
  updateWatchControlsVisibility();

  if (watchUrlInput && s.url) watchUrlInput.value = s.url;
  const who = s.host_name || (s.host_handle || '').split('#')[0];
  if (watchSyncStatus) {
    watchSyncStatus.textContent = s.playing ? `▶️ ${who} • Oynatılıyor` : `⏸️ ${who} • Duraklatıldı`;
  }

  const incomingVidId = s.video_id || extractYouTubeId(s.url);
  const host = isSelectedStreamHost();
  if (forceMount || changedStream || incomingVidId !== currentWatchVideoId || ytPlayerHostMode !== host) {
    await mountWatchVideo(incomingVidId, s.url, computeLiveStreamTime(s), !!s.playing, host);
  }
}

function getWatchCurrentTime() {
  if (ytPlayer && typeof ytPlayer.getCurrentTime === 'function') {
    try { return ytPlayer.getCurrentTime() || 0; } catch (e) {}
  }
  const directVid = document.getElementById('watch-direct-video');
  if (directVid && directVid.style.display !== 'none') {
    return directVid.currentTime || 0;
  }
  return 0;
}

function isWatchCurrentlyPlaying() {
  if (ytPlayer && typeof ytPlayer.getPlayerState === 'function') {
    try { return ytPlayer.getPlayerState() === 1; } catch (e) {}
  }
  const directVid = document.getElementById('watch-direct-video');
  if (directVid && directVid.style.display !== 'none') {
    return !directVid.paused;
  }
  return false;
}

function sendWatchSync(event, extra = {}) {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  if (event !== 'load' && !isSelectedStreamHost()) {
    showToast('Bu yayını sadece yayını açan kişi kontrol edebilir!');
    return;
  }
  const ownStreamId = `${activeChat.id}::${currentUser.handle.toLowerCase()}`;
  const targetStreamId = event === 'load' ? ownStreamId : (selectedWatchStreamId || ownStreamId);
  const sel = getSelectedWatchStream();

  socket.send(JSON.stringify({
    action: 'watch_sync',
    room_id: activeChat.id,
    stream_id: targetStreamId,
    event: event,
    video_id: currentWatchVideoId,
    url: (watchUrlInput && watchUrlInput.value.trim()) || (sel && sel.url) || '',
    current_time: extra.current_time !== undefined ? extra.current_time : getWatchCurrentTime(),
    playing: extra.playing !== undefined ? extra.playing : isWatchCurrentlyPlaying(),
    ...extra
  }));
}

async function mountWatchVideo(videoId, url, startSeconds = 0, autoPlay = true, isHost = false) {
  const placeholder = document.getElementById('watch-yt-placeholder');
  const cont = document.getElementById('yt-player-container');
  const directVid = document.getElementById('watch-direct-video');
  if (placeholder) placeholder.style.display = 'none';

  const twitchTarget = !videoId && url && /twitch\.tv/i.test(url) ? extractTwitchTarget(url) : null;
  if (twitchTarget && cont) {
    if (directVid) {
      directVid.pause();
      directVid.style.display = 'none';
    }
    cont.style.display = 'block';
    ytPlayerHostMode = isHost;
    const parentHost = location.hostname || 'localhost';
    const src = twitchTarget.type === 'video'
      ? `https://player.twitch.tv/?video=${encodeURIComponent(twitchTarget.value)}&parent=${encodeURIComponent(parentHost)}&autoplay=${autoPlay ? 'true' : 'false'}`
      : `https://player.twitch.tv/?channel=${encodeURIComponent(twitchTarget.value)}&parent=${encodeURIComponent(parentHost)}&autoplay=${autoPlay ? 'true' : 'false'}`;
    cont.innerHTML = `<iframe src="${src}" allow="autoplay; fullscreen" allowfullscreen style="width:100%;height:100%;border:0;"></iframe>`;
    return;
  }

  if (!videoId && url && isDrmStreamingUrl(url)) {
    if (directVid) {
      directVid.pause();
      directVid.style.display = 'none';
    }
    if (cont) {
      cont.style.display = 'none';
      cont.innerHTML = '';
    }
    if (placeholder) {
      placeholder.style.display = 'flex';
      placeholder.innerHTML = `
        <i class="fa-solid fa-film" style="color:#e50914;"></i>
        <p>Telif korumalı (DRM) platformlar doğrudan iframe içine gömülemez. <strong>Yeni sekmede açıp Ekran Paylaşımı</strong> ile gruba yayınlayabilirsiniz.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
          <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="btn-primary" style="text-decoration:none;padding:7px 14px;font-size:12.5px;">
            <i class="fa-solid fa-arrow-up-right-from-square"></i> Platformda Aç
          </a>
          <button type="button" class="feature-btn-secondary" onclick="if(typeof startGroupScreenShare==='function') startGroupScreenShare(activeChat.id);">
            <i class="fa-solid fa-display"></i> Ekran Paylaş
          </button>
        </div>
      `;
    }
    return;
  }

  if (videoId) {
    if (directVid) {
      directVid.pause();
      directVid.style.display = 'none';
    }
    if (cont) cont.style.display = 'block';
    currentWatchVideoId = videoId;

    await loadYouTubeIframeAPI();
    if (window.YT && window.YT.Player) {
      if (ytPlayer && ytPlayerHostMode !== isHost) {
        try { ytPlayer.destroy(); } catch (e) {}
        ytPlayer = null;
      }
      if (ytPlayer && typeof ytPlayer.loadVideoById === 'function') {
        isApplyingRemoteWatch = true;
        ytPlayer.loadVideoById({ videoId: videoId, startSeconds: Math.floor(startSeconds || 0) });
        if (!autoPlay) {
          setTimeout(() => { try { ytPlayer.pauseVideo(); } catch (e) {} }, 400);
        }
        setTimeout(() => { isApplyingRemoteWatch = false; }, 1200);
        return;
      }
      if (cont) {
        cont.innerHTML = '<div id="yt-player-mount"></div>';
        isApplyingRemoteWatch = true;
        ytPlayerHostMode = isHost;
        ytPlayer = new YT.Player('yt-player-mount', {
          videoId: videoId,
          playerVars: {
            autoplay: autoPlay ? 1 : 0,
            controls: isHost ? 1 : 0,
            disablekb: isHost ? 0 : 1,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            start: Math.floor(startSeconds || 0)
          },
          events: {
            onReady: (ev) => {
              if (startSeconds > 1) ev.target.seekTo(startSeconds, true);
              if (autoPlay) ev.target.playVideo();
              setTimeout(() => { isApplyingRemoteWatch = false; }, 1000);
            },
            onStateChange: (ev) => {
              if (isApplyingRemoteWatch || !isSelectedStreamHost()) return;
              if (ev.data === 1) {
                sendWatchSync('play', { current_time: ev.target.getCurrentTime(), playing: true });
              } else if (ev.data === 2) {
                sendWatchSync('pause', { current_time: ev.target.getCurrentTime(), playing: false });
              }
            }
          }
        });
        return;
      }
    }

    // Fallback plain embed if YT script blocked
    if (cont) {
      ytPlayerHostMode = isHost;
      cont.innerHTML = `<iframe src="https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=${autoPlay ? 1 : 0}&controls=${isHost ? 1 : 0}&disablekb=${isHost ? 0 : 1}&start=${Math.floor(startSeconds || 0)}&playsinline=1" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
    }
  } else if (url && directVid) {
    if (cont) cont.style.display = 'none';
    ytPlayerHostMode = isHost;
    directVid.controls = !!isHost;
    directVid.style.display = 'block';
    isApplyingRemoteWatch = true;
    directVid.src = url;
    directVid.currentTime = startSeconds || 0;
    if (autoPlay) directVid.play().catch(() => {});
    setTimeout(() => { isApplyingRemoteWatch = false; }, 1000);
  }
}

async function handleIncomingWatchSync(data) {
  const event = data.event;
  const watch = data.watch || {};
  const streamId = data.stream_id || watch.stream_id;
  const isMine = data.sender && (data.sender.toLowerCase() === currentUser.handle.toLowerCase() || data.sender === currentUser.username);
  const who = data.sender ? data.sender.split('#')[0] : (watch.host_name || '');

  if (Array.isArray(data.watches)) {
    roomWatchStreams = data.watches;
    const now = Date.now();
    roomWatchStreams.forEach(s => { watchStreamReceivedAt[s.stream_id] = now; });
  } else if (event === 'close') {
    roomWatchStreams = roomWatchStreams.filter(s => s.stream_id !== streamId);
  } else if (watch && watch.active && streamId) {
    const idx = roomWatchStreams.findIndex(s => s.stream_id === streamId);
    if (idx >= 0) roomWatchStreams[idx] = watch;
    else roomWatchStreams.unshift(watch);
    watchStreamReceivedAt[streamId] = Date.now();
  }

  if (watchTogetherBtn) {
    watchTogetherBtn.classList.toggle('watch-active-btn', roomWatchStreams.length > 0);
  }

  if (event === 'close') {
    if (who && !isMine) showToast(`📺 ${who} yayınını kapattı.`);
    if (selectedWatchStreamId === streamId) {
      selectedWatchStreamId = null;
      destroyWatchPlayerOnly();
      if (roomWatchStreams.length > 0) {
        await selectWatchStream(roomWatchStreams[0].stream_id, true);
      } else {
        watchRoomState = null;
        if (watchTogetherPanel && !watchComposeMode) watchTogetherPanel.style.display = 'none';
        if (watchSyncStatus) watchSyncStatus.textContent = 'Hazır';
      }
    }
    renderWatchStreamsBar();
    updateWatchControlsVisibility();
    return;
  }

  if (event === 'load') {
    renderWatchStreamsBar();
    if (isMine) {
      if (watchTogetherPanel) watchTogetherPanel.style.display = 'flex';
      await selectWatchStream(streamId, true);
      return;
    }
    if (!selectedWatchStreamId && (data.fromRestore || (watchTogetherPanel && watchTogetherPanel.style.display === 'flex'))) {
      await selectWatchStream(streamId, true);
    } else if (selectedWatchStreamId === streamId) {
      await selectWatchStream(streamId, true);
    } else {
      updateWatchControlsVisibility();
      if (who && !data.fromRestore) {
        showToast(`📺 ${who} bu odada yayın açtı! Üstten seçip izleyebilirsin.`);
      }
    }
    return;
  }

  // play / pause / seek: yalnızca kullanıcının şu an izlediği yayın ise uygula
  renderWatchStreamsBar();
  if (!streamId || streamId !== selectedWatchStreamId) return;

  watchRoomState = watch;
  const syncLabel = watch.playing ? `▶️ ${who ? who + ' • ' : ''}Oynatılıyor` : `⏸️ ${who ? who + ' • ' : ''}Duraklatıldı`;
  if (watchSyncStatus) watchSyncStatus.textContent = syncLabel;

  const incomingVidId = watch.video_id || extractYouTubeId(watch.url);
  if (incomingVidId !== currentWatchVideoId) {
    await mountWatchVideo(incomingVidId, watch.url, watch.current_time || 0, !!watch.playing, isSelectedStreamHost());
    return;
  }

  if (isMine && event !== 'seek') return;

  isApplyingRemoteWatch = true;
  const targetTime = Number(watch.current_time || 0);
  const directVid = document.getElementById('watch-direct-video');

  if (ytPlayer && typeof ytPlayer.seekTo === 'function') {
    const cur = getWatchCurrentTime();
    if (Math.abs(cur - targetTime) > 1.5 || event === 'seek') {
      ytPlayer.seekTo(targetTime, true);
    }
    if (watch.playing) {
      ytPlayer.playVideo();
    } else {
      ytPlayer.pauseVideo();
    }
  } else if (directVid && directVid.style.display !== 'none') {
    if (Math.abs(directVid.currentTime - targetTime) > 1.5 || event === 'seek') {
      directVid.currentTime = targetTime;
    }
    if (watch.playing) {
      directVid.play().catch(() => {});
    } else {
      directVid.pause();
    }
  }

  if (who && !isMine) {
    if (event === 'play') showToast(`▶️ ${who} yayını başlattı`);
    else if (event === 'pause') showToast(`⏸️ ${who} yayını duraklattı`);
    else if (event === 'seek') showToast(`⏩ ${who} yayını eşitledi`);
  }

  setTimeout(() => { isApplyingRemoteWatch = false; }, 900);
}

// ==================== TOPLU CANLI YAYIN BİLDİRİMİ ====================
function showBroadcastAlert(data) {
  if (!broadcastAlertContainer || !data) return;
  const durationMs = Number(data.duration_ms || 8000);
  const hostName = data.host_name || (data.host_handle || '').split('#')[0] || 'Bir kullanıcı';
  const roomName = data.room_name || 'Sohbet Odası';
  const msgText = data.message || `${hostName} yayın açtı, gelmiyor musunuz?`;

  const card = document.createElement('div');
  card.className = 'broadcast-alert-card';
  card.innerHTML = `
    <div class="broadcast-alert-top">
      <span class="broadcast-live-pill"><span class="broadcast-pulse"></span> CANLI YAYIN • ${escapeHtml(roomName)}</span>
      <button type="button" class="broadcast-close-btn" title="Bildirimi Kapat" aria-label="Kapat">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>
    <div class="broadcast-alert-body">
      <div class="broadcast-alert-icon">📺</div>
      <div class="broadcast-alert-text">
        <strong>${escapeHtml(msgText)}</strong>
        <small>Katılıp izlemek için hemen tıkla</small>
      </div>
      <button type="button" class="broadcast-watch-btn">İzle</button>
    </div>
    <div class="broadcast-progress-track">
      <div class="broadcast-progress-fill" style="animation-duration: ${durationMs}ms;"></div>
    </div>
  `;

  let closed = false;
  const closeCard = () => {
    if (closed) return;
    closed = true;
    card.classList.add('closing');
    setTimeout(() => card.remove(), 260);
  };

  const closeBtn = card.querySelector('.broadcast-close-btn');
  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeCard();
    });
  }

  const watchBtn = card.querySelector('.broadcast-watch-btn');
  if (watchBtn) {
    watchBtn.addEventListener('click', async () => {
      closeCard();
      pendingJumpStreamId = data.stream_id || null;
      if (data.room_id && data.room_id !== activeChat.id) {
        const isDm = data.room_id.startsWith('dm_');
        await switchChat(data.room_id, roomName, isDm, isDm ? data.host_handle : '');
      }
      if (watchTogetherPanel) watchTogetherPanel.style.display = 'flex';
      if (data.stream_id && roomWatchStreams.some(s => s.stream_id === data.stream_id)) {
        await selectWatchStream(data.stream_id, true);
      }
    });
  }

  broadcastAlertContainer.appendChild(card);
  playNotificationSound();
  sendSystemNotification('📺 Canlı Yayın Başladı!', msgText, `broadcast-${data.stream_id || Date.now()}`);
  setTimeout(closeCard, durationMs);
}

// ==================== DISCORD TARZI SESLİ KANALLAR ====================
function renderVoiceChannelBox() {
  if (!voiceChannelBox) return;
  const targetRoomId = currentVoiceRoomId || (activeChat.isDirect ? '' : activeChat.id);
  if (!targetRoomId) {
    voiceChannelBox.style.display = 'none';
    if (headerVoiceBtn) headerVoiceBtn.classList.remove('voice-connected-btn');
    return;
  }
  voiceChannelBox.style.display = 'flex';
  const roomObj = findRoomOrSubchannel(targetRoomId);
  const roomLabel = roomObj ? (roomObj.parentName ? `${roomObj.parentName} / ${roomObj.name}` : roomObj.name) : targetRoomId;
  const members = Array.isArray(voiceRoomsMap[targetRoomId]) ? voiceRoomsMap[targetRoomId] : [];
  const inThisRoom = currentVoiceRoomId === targetRoomId;

  if (voiceChannelTitle) voiceChannelTitle.textContent = `${t('voice_channel_prefix', 'Sesli Kanal')} — ${roomLabel}`;
  if (voiceChannelCount) voiceChannelCount.textContent = `${members.length} ${t('people_unit', 'kişi')}`;

  if (voiceChannelMembers) {
    voiceChannelMembers.innerHTML = '';
    if (members.length === 0) {
      voiceChannelMembers.innerHTML = `<span class="voice-empty-hint">${escapeHtml(t('voice_empty', 'Sesli odada kimse yok, ilk sen katıl!'))}</span>`;
    } else {
      members.forEach(m => {
        const row = document.createElement('div');
        row.className = 'voice-member-row';
        const avDiv = document.createElement('div');
        avDiv.className = `avatar voice-member-avatar ${m.speaking && !m.muted ? 'speaking' : ''}`;
        setAvatarElement(avDiv, m.username || m.handle, m.color, m.avatar_url);

        const nameSpan = document.createElement('span');
        nameSpan.className = 'voice-member-name';
        nameSpan.textContent = m.username || (m.handle || '').split('#')[0];

        const iconsSpan = document.createElement('span');
        iconsSpan.className = 'voice-member-icons';
        iconsSpan.innerHTML = `
          ${m.muted ? '<i class="fa-solid fa-microphone-slash text-danger" title="Mikrofon Kapalı"></i>' : ''}
          ${m.deafened ? '<i class="fa-solid fa-ear-deaf text-danger" title="Kulaklık Kapalı"></i>' : ''}
        `;

        row.appendChild(avDiv);
        row.appendChild(nameSpan);
        row.appendChild(iconsSpan);
        row.title = 'Profil Kartını Aç';
        row.addEventListener('click', () => openUserProfileCard(m.handle));
        voiceChannelMembers.appendChild(row);
      });
    }
  }

  if (voiceJoinBtn) {
    voiceJoinBtn.style.display = currentVoiceRoomId ? 'none' : 'flex';
  }
  if (voiceActiveControls) {
    voiceActiveControls.style.display = currentVoiceRoomId ? 'flex' : 'none';
  }
  if (headerVoiceBtn) {
    headerVoiceBtn.classList.toggle('voice-connected-btn', !!currentVoiceRoomId);
    headerVoiceBtn.title = inThisRoom ? 'Sesli Kanaldan Ayrıl' : 'Sesli Kanala Katıl';
  }
  if (voiceMuteBtn) {
    voiceMuteBtn.classList.toggle('active-off', voiceMuted);
    voiceMuteBtn.innerHTML = voiceMuted ? '<i class="fa-solid fa-microphone-slash"></i>' : '<i class="fa-solid fa-microphone"></i>';
  }
  if (voiceDeafenBtn) {
    voiceDeafenBtn.classList.toggle('active-off', voiceDeafened);
    voiceDeafenBtn.innerHTML = voiceDeafened ? '<i class="fa-solid fa-ear-deaf"></i>' : '<i class="fa-solid fa-headphones"></i>';
  }
}

function stopVoiceSpeakingDetector() {
  if (voiceAnalyserInterval) {
    clearInterval(voiceAnalyserInterval);
    voiceAnalyserInterval = null;
  }
  voiceSpeaking = false;
}

function startVoiceSpeakingDetector(stream) {
  stopVoiceSpeakingDetector();
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!globalAudioCtx) globalAudioCtx = new AudioCtx();
    if (globalAudioCtx.state === 'suspended') globalAudioCtx.resume().catch(() => {});
    const src = globalAudioCtx.createMediaStreamSource(stream);
    const analyser = globalAudioCtx.createAnalyser();
    analyser.fftSize = 256;
    src.connect(analyser);
    const buf = new Uint8Array(analyser.frequencyBinCount);

    voiceAnalyserInterval = setInterval(() => {
      if (!currentVoiceRoomId || voiceMuted) {
        if (voiceSpeaking) {
          voiceSpeaking = false;
          if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ action: 'voice_state', room_id: currentVoiceRoomId, speaking: false }));
          }
        }
        return;
      }
      analyser.getByteFrequencyData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) sum += buf[i];
      const avg = sum / buf.length;
      const nowSpeaking = avg > 14;
      if (nowSpeaking !== voiceSpeaking) {
        voiceSpeaking = nowSpeaking;
        if (socket && socket.readyState === WebSocket.OPEN) {
          socket.send(JSON.stringify({ action: 'voice_state', room_id: currentVoiceRoomId, speaking: nowSpeaking }));
        }
      }
    }, 280);
  } catch (e) {}
}

function createVoicePeerConnection(peerHandle, isInitiator, roomId) {
  const key = (peerHandle || '').toLowerCase();
  if (voicePeers[key]) {
    try { voicePeers[key].close(); } catch (e) {}
    delete voicePeers[key];
  }
  const pc = new RTCPeerConnection(RTC_CONFIG);
  voicePeers[key] = pc;
  voiceIceQueues[key] = [];

  if (voiceLocalStream && voiceLocalStream.getAudioTracks().length > 0) {
    voiceLocalStream.getTracks().forEach(t => pc.addTrack(t, voiceLocalStream));
  } else {
    try {
      pc.addTransceiver('audio', { direction: 'recvonly' });
    } catch (e) {}
  }

  pc.ontrack = (ev) => {
    if (!voiceRemoteAudios) return;
    const safeId = 'voice-audio-' + key.replace(/[^a-z0-9]/g, '_');
    let audioEl = document.getElementById(safeId);
    if (!audioEl) {
      audioEl = document.createElement('audio');
      audioEl.id = safeId;
      audioEl.autoplay = true;
      audioEl.playsInline = true;
      voiceRemoteAudios.appendChild(audioEl);
    }
    audioEl.srcObject = (ev.streams && ev.streams[0]) ? ev.streams[0] : new MediaStream([ev.track]);
    audioEl.volume = 1.0;
    audioEl.muted = !!voiceDeafened;
    audioEl.play().catch(() => {
      const retryPlay = () => {
        audioEl.play().catch(() => {});
        document.removeEventListener('pointerdown', retryPlay);
        document.removeEventListener('keydown', retryPlay);
      };
      document.addEventListener('pointerdown', retryPlay, { once: true });
      document.addEventListener('keydown', retryPlay, { once: true });
    });
  };

  pc.onicecandidate = (ev) => {
    if (ev.candidate && socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        action: 'voice_signal',
        room_id: roomId,
        target_user: peerHandle,
        signal: { type: 'candidate', candidate: ev.candidate }
      }));
    }
  };

  pc.oniceconnectionstatechange = () => {
    const st = pc.iceConnectionState;
    if (st === 'connected' || st === 'completed') {
      boostWebRTCBitrate(pc, { mode: 'audio' });
    } else if (st === 'failed' && typeof pc.restartIce === 'function') {
      pc.restartIce();
    }
  };

  boostWebRTCBitrate(pc, { mode: 'audio' });

  if (isInitiator) {
    pc.createOffer().then(async (offer) => {
      await safeSetLocalDescription(pc, offer, { isVideo: false, isScreen: false });
      const finalOffer = pc.localDescription || offer;
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          action: 'voice_signal',
          room_id: roomId,
          target_user: peerHandle,
          signal: { type: 'offer', sdp: finalOffer.sdp }
        }));
      }
    }).catch(() => {});
  }

  return pc;
}

async function joinVoiceChannel(roomId) {
  const targetRid = roomId || (activeChat.isDirect ? '' : activeChat.id);
  if (!targetRid) {
    showToast('Sesli kanala katılmak için önce bir sunucu veya sesli oda seçin.');
    return;
  }
  if (currentVoiceRoomId === targetRid) return;
  if (currentVoiceRoomId) leaveVoiceChannel();

  await ensureIceServersLoaded();

  let voiceListenOnly = false;
  try {
    voiceLocalStream = await navigator.mediaDevices.getUserMedia({
      audio: getOptimalAudioConstraints(),
      video: false
    });
  } catch (err1) {
    try {
      voiceLocalStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    } catch (err) {
      console.warn('Mikrofon erişilemedi, sesli odaya dinleme modunda katılınıyor:', err);
      voiceLocalStream = null;
      voiceListenOnly = true;
    }
  }

  currentVoiceRoomId = targetRid;
  voiceMuted = voiceListenOnly;
  voiceDeafened = false;
  if (voiceLocalStream) {
    startVoiceSpeakingDetector(voiceLocalStream);
  }

  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      action: 'voice_join',
      room_id: targetRid,
      muted: voiceMuted,
      deafened: false
    }));
  }
  renderVoiceChannelBox();
  showToast(voiceListenOnly
    ? '🎧 Mikrofon bulunamadı — Sesli odaya Dinleme Modu ile katıldınız. Yazılı sohbeti kullanabilirsiniz.'
    : '🎙️ Sesli kanala bağlanıldı!');
}

function leaveVoiceChannel() {
  const wasIn = !!currentVoiceRoomId;
  stopVoiceSpeakingDetector();
  Object.keys(voicePeers).forEach(k => {
    try { voicePeers[k].close(); } catch (e) {}
    delete voicePeers[k];
  });
  voiceIceQueues = {};
  if (voiceRemoteAudios) voiceRemoteAudios.innerHTML = '';
  if (voiceLocalStream) {
    voiceLocalStream.getTracks().forEach(t => t.stop());
    voiceLocalStream = null;
  }
  currentVoiceRoomId = null;
  voiceMuted = false;
  voiceDeafened = false;

  if (wasIn && socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ action: 'voice_leave' }));
  }
  renderVoiceChannelBox();
  if (wasIn) showToast('Sesli kanaldan ayrıldın.');
}

function handleVoiceJoined(data) {
  const rid = data.room_id;
  const peers = Array.isArray(data.peers) ? data.peers : [];
  peers.forEach(p => {
    if (p.handle && p.handle.toLowerCase() !== currentUser.handle.toLowerCase()) {
      createVoicePeerConnection(p.handle, true, rid);
    }
  });
  renderVoiceChannelBox();
}

function handleVoicePeerJoined(data) {
  if (data.peer && data.room_id === currentVoiceRoomId) {
    showToast(`🎧 ${data.peer.username || data.peer.handle.split('#')[0]} sesli odaya katıldı`);
  }
}

function handleVoicePeerLeft(data) {
  const key = (data.handle || '').toLowerCase();
  if (voicePeers[key]) {
    try { voicePeers[key].close(); } catch (e) {}
    delete voicePeers[key];
  }
  const safeId = 'voice-audio-' + key.replace(/[^a-z0-9]/g, '_');
  const el = document.getElementById(safeId);
  if (el) el.remove();
}

async function handleVoiceSignal(data) {
  if (!currentVoiceRoomId || data.room_id !== currentVoiceRoomId) return;
  const sender = data.sender;
  const key = (sender || '').toLowerCase();
  const sig = data.signal || {};

  try {
    if (sig.type === 'offer') {
      const pc = createVoicePeerConnection(sender, false, data.room_id);
      await pc.setRemoteDescription(new RTCSessionDescription({ type: 'offer', sdp: sig.sdp }));
      const ans = await pc.createAnswer();
      await safeSetLocalDescription(pc, ans, { isVideo: false, isScreen: false });
      const finalAns = pc.localDescription || ans;
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          action: 'voice_signal',
          room_id: data.room_id,
          target_user: sender,
          signal: { type: 'answer', sdp: finalAns.sdp }
        }));
      }
      boostWebRTCBitrate(pc, { mode: 'audio' });
      const q = voiceIceQueues[key] || [];
      while (q.length) {
        await safelyAddIceCandidate(pc, q.shift());
      }
    } else if (sig.type === 'answer') {
      const pc = voicePeers[key];
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription({ type: 'answer', sdp: sig.sdp }));
        boostWebRTCBitrate(pc, { mode: 'audio' });
        const q = voiceIceQueues[key] || [];
        while (q.length) {
          await safelyAddIceCandidate(pc, q.shift());
        }
      }
    } else if (sig.type === 'candidate' && sig.candidate) {
      const pc = voicePeers[key];
      if (pc && pc.remoteDescription) {
        await safelyAddIceCandidate(pc, sig.candidate);
      } else {
        voiceIceQueues[key] = voiceIceQueues[key] || [];
        voiceIceQueues[key].push(sig.candidate);
      }
    }
  } catch (e) {}
}

async function toggleVoiceMute() {
  if (!currentVoiceRoomId) return;
  if (!voiceLocalStream || voiceLocalStream.getAudioTracks().length === 0) {
    if (voiceMuted && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        try {
          voiceLocalStream = await navigator.mediaDevices.getUserMedia({
            audio: getOptimalAudioConstraints(),
            video: false
          });
        } catch (errAudio) {
          voiceLocalStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        }
        voiceMuted = false;
        startVoiceSpeakingDetector(voiceLocalStream);
        const audioTrack = voiceLocalStream.getAudioTracks()[0];
        if (audioTrack) {
          for (const key of Object.keys(voicePeers)) {
            const pc = voicePeers[key];
            if (!pc) continue;
            const tr = (pc.getTransceivers ? pc.getTransceivers() : []).find(
              t => t.receiver && t.receiver.track && t.receiver.track.kind === 'audio'
            );
            if (tr && tr.sender) {
              try {
                await tr.sender.replaceTrack(audioTrack);
                if (tr.direction === 'recvonly') tr.direction = 'sendrecv';
              } catch (e) {}
            } else {
              try { pc.addTrack(audioTrack, voiceLocalStream); } catch (e) {}
            }
          }
        }
        showToast('🎙️ Mikrofon bağlandı ve açıldı.');
      } catch (err) {
        voiceMuted = true;
        showToast('🎧 Dinleme Modu: Mikrofon bulunamadı, sohbetten yazabilirsiniz.');
      }
    } else {
      voiceMuted = true;
      showToast('🎧 Dinleme Modu: Mikrofon yok, sohbetten yazabilirsiniz.');
    }
  } else {
    voiceMuted = !voiceMuted;
    voiceLocalStream.getAudioTracks().forEach(t => { t.enabled = !voiceMuted; });
  }
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      action: 'voice_state',
      room_id: currentVoiceRoomId,
      muted: voiceMuted,
      speaking: false
    }));
  }
  renderVoiceChannelBox();
}

function toggleVoiceDeafen() {
  if (!currentVoiceRoomId) return;
  voiceDeafened = !voiceDeafened;
  if (voiceRemoteAudios) {
    voiceRemoteAudios.querySelectorAll('audio').forEach(a => { a.muted = voiceDeafened; });
  }
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      action: 'voice_state',
      room_id: currentVoiceRoomId,
      deafened: voiceDeafened
    }));
  }
  renderVoiceChannelBox();
}

// ==================== TIKLANABİLİR PROFİL KARTI ====================
function openUserProfileCard(handleOrName) {
  if (!userProfileCardModal || !handleOrName) return;
  const isSelf = handleOrName.toLowerCase() === currentUser.handle.toLowerCase() || handleOrName.toLowerCase() === currentUser.username.toLowerCase();
  const prof = isSelf ? {
    handle: currentUser.handle,
    avatar_url: currentUser.avatar_url,
    status_text: currentUser.status_text,
    color: currentUser.color,
    spotify_track: currentUser.spotify_track,
    youtube_track: currentUser.youtube_track,
    twitch_track: currentUser.twitch_track
  } : (getProfileFor(handleOrName) || {});

  const fullHandle = prof.handle || handleOrName;
  const parts = fullHandle.split('#');
  const displayName = parts[0] || handleOrName;
  const tagNum = parts[1] ? `#${parts[1]}` : '';
  const color = prof.color || stringToColor(displayName);
  const isOnline = isSelf || onlineUsers.some(u => u.handle.toLowerCase() === fullHandle.toLowerCase() || u.username.toLowerCase() === displayName.toLowerCase());

  activeProfileCardHandle = fullHandle;

  if (pcardBanner) pcardBanner.style.background = `linear-gradient(135deg, ${color}, #3b82f6)`;
  if (pcardAvatar) setAvatarElement(pcardAvatar, displayName, color, prof.avatar_url);
  if (pcardStatusDot) {
    pcardStatusDot.className = `pcard-status-dot ${isOnline ? 'online' : 'offline'}`;
  }
  if (pcardOnlineLabel) {
    pcardOnlineLabel.textContent = isOnline ? 'Çevrimiçi' : 'Çevrimdışı';
  }
  if (pcardName) pcardName.textContent = displayName;
  if (pcardTag) pcardTag.textContent = tagNum || '#0000';
  if (pcardStatusText) pcardStatusText.innerHTML = renderStatusWithIcon(prof.status_text || 'Müsait');

  const sp = prof.spotify_track && prof.spotify_track.title ? prof.spotify_track : null;
  if (pcardSpotifyBox) {
    if (sp) {
      const spLabel = formatSpotifyLabel(sp);
      pcardSpotifyBox.style.display = 'flex';
      pcardSpotifyBox.innerHTML = `
        ${sp.thumbnail ? `<img src="${escapeHtml(sp.thumbnail)}" alt="Spotify">` : '<span class="pcard-sp-icon"><i class="fa-brands fa-spotify"></i></span>'}
        <div class="pcard-sp-info">
          <span class="pcard-section-label">SPOTİFY'DA DİNLİYOR</span>
          <strong>${escapeHtml(spLabel)}</strong>
        </div>
        ${sp.url ? `<a href="${escapeHtml(sp.url)}" target="_blank" rel="noopener" class="pcard-sp-link"><i class="fa-solid fa-up-right-from-square"></i></a>` : ''}
      `;
    } else {
      pcardSpotifyBox.style.display = 'none';
      pcardSpotifyBox.innerHTML = '';
    }
  }

  const yt = prof.youtube_track && prof.youtube_track.title ? prof.youtube_track : null;
  if (pcardYoutubeBox) {
    if (yt) {
      const ytLabel = formatYoutubeLabel(yt);
      pcardYoutubeBox.style.display = 'flex';
      pcardYoutubeBox.innerHTML = `
        ${yt.thumbnail ? `<img src="${escapeHtml(yt.thumbnail)}" alt="YouTube">` : '<span class="pcard-yt-icon"><i class="fa-brands fa-youtube"></i></span>'}
        <div class="pcard-sp-info">
          <span class="pcard-section-label">YOUTUBE'DA İZLİYOR</span>
          <strong>${escapeHtml(ytLabel)}</strong>
        </div>
        ${yt.url ? `<a href="${escapeHtml(yt.url)}" target="_blank" rel="noopener" class="pcard-yt-link"><i class="fa-solid fa-up-right-from-square"></i></a>` : ''}
      `;
    } else {
      pcardYoutubeBox.style.display = 'none';
      pcardYoutubeBox.innerHTML = '';
    }
  }

  const tw = prof.twitch_track && (prof.twitch_track.channel || prof.twitch_track.title) ? prof.twitch_track : null;
  if (pcardTwitchBox) {
    if (tw) {
      const twLabel = formatTwitchLabel(tw);
      pcardTwitchBox.style.display = 'flex';
      pcardTwitchBox.innerHTML = `
        <span class="pcard-tw-icon"><i class="fa-brands fa-twitch"></i></span>
        <div class="pcard-sp-info">
          <span class="pcard-section-label">TWİTCH'TE İZLİYOR</span>
          <strong>${escapeHtml(twLabel)}</strong>
        </div>
        ${tw.url ? `<a href="${escapeHtml(tw.url)}" target="_blank" rel="noopener" class="pcard-tw-link"><i class="fa-solid fa-up-right-from-square"></i></a>` : ''}
      `;
    } else {
      pcardTwitchBox.style.display = 'none';
      pcardTwitchBox.innerHTML = '';
    }
  }

  if (pcardDmBtn) pcardDmBtn.style.display = isSelf ? 'none' : 'inline-flex';
  if (pcardVoiceBtn) pcardVoiceBtn.style.display = isSelf ? 'none' : 'inline-flex';
  if (pcardVideoBtn) pcardVideoBtn.style.display = isSelf ? 'none' : 'inline-flex';
  if (pcardAddFriendBtn) {
    if (isSelf) {
      pcardAddFriendBtn.style.display = 'none';
    } else {
      pcardAddFriendBtn.style.display = 'inline-flex';
      const isFriend = (friendsState.friends || []).some(f => f.handle.toLowerCase() === fullHandle.toLowerCase());
      const isOutgoing = (friendsState.outgoing || []).some(r => r.to_handle.toLowerCase() === fullHandle.toLowerCase());
      const incomingReq = (friendsState.incoming || []).find(r => r.from_handle.toLowerCase() === fullHandle.toLowerCase());
      pcardAddFriendBtn.disabled = false;
      if (isFriend) {
        pcardAddFriendBtn.innerHTML = '<i class="fa-solid fa-user-check"></i> Arkadaşsınız';
        pcardAddFriendBtn.disabled = true;
      } else if (incomingReq) {
        pcardAddFriendBtn.innerHTML = '<i class="fa-solid fa-check"></i> İsteği Kabul Et';
        pcardAddFriendBtn.onclick = () => respondFriendRequest(incomingReq.id, true).then(() => openUserProfileCard(fullHandle));
      } else if (isOutgoing) {
        pcardAddFriendBtn.innerHTML = '<i class="fa-solid fa-clock"></i> İstek Gönderildi';
        pcardAddFriendBtn.disabled = true;
      } else {
        pcardAddFriendBtn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Arkadaş Ekle';
        pcardAddFriendBtn.onclick = () => sendFriendRequest(fullHandle).then(() => openUserProfileCard(fullHandle));
      }
    }
  }
  if (pcardEditSelfBtn) pcardEditSelfBtn.style.display = isSelf ? 'inline-flex' : 'none';

  userProfileCardModal.style.display = 'flex';
}

// ==================== GIF ARAMA & GÖNDERME ====================
let activeMediaPickerTab = 'emoji';
let stickerFilterMode = 'all';
let favFilterMode = 'all';
let stickersState = { builtin: [], custom: [] };
let mediaFavorites = [];

function isMediaFavorited(kind, url) {
  const k = (kind || '').toLowerCase();
  const u = (url || '').trim();
  if (!k || !u) return false;
  return mediaFavorites.some(f => f.kind === k && f.url === u);
}

function updateMediaFavoriteBadgesAndStars() {
  const countBadge = document.getElementById('fav-media-count');
  if (countBadge) {
    countBadge.textContent = String(mediaFavorites.length);
    countBadge.style.display = mediaFavorites.length > 0 ? 'inline-flex' : 'none';
  }
  document.querySelectorAll('[data-fav-kind][data-fav-url]').forEach(btn => {
    const fav = isMediaFavorited(btn.dataset.favKind, btn.dataset.favUrl);
    btn.classList.toggle('favorited', fav);
    btn.title = fav ? 'Favorilerden çıkar' : 'Favorilere ekle';
  });
}

async function loadStickersAndFavorites() {
  const h = (currentUser && currentUser.handle) ? currentUser.handle : '';
  try {
    const [sRes, fRes] = await Promise.all([
      fetch(`/api/stickers?handle=${encodeURIComponent(h)}`),
      h ? fetch(`/api/favorites/media?handle=${encodeURIComponent(h)}`) : Promise.resolve(null)
    ]);
    if (sRes && sRes.ok) {
      const sData = await sRes.json();
      if (sData && sData.ok) {
        stickersState = {
          builtin: Array.isArray(sData.builtin) ? sData.builtin : [],
          custom: Array.isArray(sData.custom) ? sData.custom : []
        };
      }
    }
    if (fRes && fRes.ok) {
      const fData = await fRes.json();
      if (fData && fData.ok && Array.isArray(fData.favorites)) {
        mediaFavorites = fData.favorites;
      }
    }
  } catch (e) {}
  updateMediaFavoriteBadgesAndStars();
  if (activeMediaPickerTab === 'sticker') renderStickersGrid();
  if (activeMediaPickerTab === 'favorites') renderFavoritesMediaGrid();
}

async function toggleMediaFavorite(kind, url, title = '') {
  if (!currentUser || !currentUser.handle) {
    showToast('Favorilere eklemek için önce giriş yapın.');
    return;
  }
  try {
    const res = await fetch('/api/favorites/media/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        handle: currentUser.handle,
        kind,
        url,
        title: title || (kind === 'sticker' ? 'Sticker' : 'GIF')
      })
    });
    const data = await res.json();
    if (data && data.ok) {
      mediaFavorites = Array.isArray(data.favorites) ? data.favorites : [];
      updateMediaFavoriteBadgesAndStars();
      if (activeMediaPickerTab === 'favorites') renderFavoritesMediaGrid();
      showToast(data.favorited ? 'Favorilere eklendi ⭐' : 'Favorilerden çıkarıldı.');
    } else {
      showToast((data && data.error) || 'Favori güncellenemedi.');
    }
  } catch (e) {
    showToast('Favori güncellenirken bağlantı hatası oluştu.');
  }
}

function sendStickerMessage(url, title = 'Sticker') {
  if (!activeChat.id) {
    showToast('Önce bir sunucu, grup veya sohbet seçin.');
    return;
  }
  if (!url || !(/^(\/uploads\/|\/api\/stickers\/pack\/|https?:\/\/)/i.test(url))) {
    showToast('Geçersiz sticker bağlantısı.');
    return;
  }
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    showToast('Sunucu bağlantısı yok.');
    return;
  }
  socket.send(JSON.stringify({
    action: 'send_message',
    room_id: activeChat.id,
    content: '',
    msg_type: 'sticker',
    file_url: url,
    file_name: title
  }));
  if (emojiPicker) emojiPicker.style.display = 'none';
}

function resizeStickerFileIfNeeded(file) {
  return new Promise((resolve) => {
    const type = String(file.type || '').toLowerCase();
    if (type === 'image/gif' || !type.startsWith('image/')) {
      resolve(file);
      return;
    }
    const img = new Image();
    const objUrl = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const maxSide = 512;
        let w = img.naturalWidth || maxSide;
        let h = img.naturalHeight || maxSide;
        if (w > maxSide || h > maxSide) {
          const ratio = Math.min(maxSide / w, maxSide / h);
          w = Math.max(1, Math.round(w * ratio));
          h = Math.max(1, Math.round(h * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob((blob) => {
          URL.revokeObjectURL(objUrl);
          if (blob) {
            const baseName = (file.name || 'sticker').replace(/\.[^.]+$/, '');
            resolve(new File([blob], `${baseName}.png`, { type: 'image/png' }));
          } else {
            resolve(file);
          }
        }, 'image/png');
      } catch (e) {
        URL.revokeObjectURL(objUrl);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      resolve(file);
    };
    img.src = objUrl;
  });
}

async function handleCustomStickerUpload(file) {
  if (!file) return;
  if (!String(file.type || '').startsWith('image/')) {
    showToast('Lütfen PNG, WebP, JPG veya GIF seçin.');
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    showToast('Sticker en fazla 5 MB olabilir.');
    return;
  }
  showToast('Sticker hazırlanıyor...');
  try {
    const prepared = await resizeStickerFileIfNeeded(file);
    const fd = new FormData();
    fd.append('file', prepared);
    fd.append('handle', currentUser.handle);
    fd.append('title', (file.name || 'Özel Sticker').replace(/\.[^.]+$/, '').slice(0, 32));
    const res = await fetch('/api/stickers/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (res.ok && data.ok && data.sticker) {
      stickersState.custom = [data.sticker, ...(stickersState.custom || [])];
      renderStickersGrid();
      showToast('Sticker eklendi! 🎨');
    } else {
      showToast((data && data.error) || 'Sticker eklenemedi.');
    }
  } catch (e) {
    showToast('Sticker yüklenirken hata oluştu.');
  }
}

async function deleteCustomStickerById(stickerId) {
  try {
    const res = await fetch(`/api/stickers/${encodeURIComponent(stickerId)}?handle=${encodeURIComponent(currentUser.handle)}`, { method: 'DELETE' });
    const data = await res.json();
    if (data && data.ok) {
      const removed = (stickersState.custom || []).find(s => s.id === stickerId);
      stickersState.custom = (stickersState.custom || []).filter(s => s.id !== stickerId);
      if (removed) {
        mediaFavorites = mediaFavorites.filter(f => !(f.kind === 'sticker' && f.url === removed.url));
        updateMediaFavoriteBadgesAndStars();
      }
      renderStickersGrid();
      if (activeMediaPickerTab === 'favorites') renderFavoritesMediaGrid();
      showToast('Sticker silindi.');
    } else {
      showToast((data && data.error) || 'Sticker silinemedi.');
    }
  } catch (e) {
    showToast('Sticker silinirken hata oluştu.');
  }
}

function renderStickersGrid() {
  const grid = document.getElementById('sticker-grid');
  if (!grid) return;
  let items = [];
  if (stickerFilterMode === 'custom') items = stickersState.custom || [];
  else if (stickerFilterMode === 'builtin') items = stickersState.builtin || [];
  else items = [...(stickersState.custom || []), ...(stickersState.builtin || [])];

  grid.innerHTML = '';
  if (!items.length) {
    grid.innerHTML = `<div class="picker-empty-state">${stickerFilterMode === 'custom' ? 'Henüz kendi sticker\'ını eklemedin. Üstteki <strong>+ Sticker Ekle</strong> butonundan fotoğraf yükleyebilirsin.' : 'Sticker bulunamadı.'}</div>`;
    return;
  }

  items.forEach(stk => {
    const card = document.createElement('div');
    card.className = 'sticker-card-item';
    card.title = stk.title || 'Sticker Gönder';
    const isFav = isMediaFavorited('sticker', stk.url);
    card.innerHTML = `
      <img src="${escapeHtml(stk.url)}" loading="lazy" alt="${escapeHtml(stk.title || 'Sticker')}">
      <button type="button" class="media-fav-btn ${isFav ? 'favorited' : ''}" data-fav-kind="sticker" data-fav-url="${escapeHtml(stk.url)}" data-fav-title="${escapeHtml(stk.title || 'Sticker')}" title="${isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}"><i class="fa-solid fa-star"></i></button>
      ${stk.is_custom ? `<button type="button" class="sticker-del-btn" title="Sticker'ı sil"><i class="fa-solid fa-trash"></i></button>` : ''}
    `;
    card.addEventListener('click', () => sendStickerMessage(stk.url, stk.title || 'Sticker'));
    const favBtn = card.querySelector('.media-fav-btn');
    if (favBtn) {
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMediaFavorite('sticker', stk.url, stk.title || 'Sticker');
      });
    }
    const delBtn = card.querySelector('.sticker-del-btn');
    if (delBtn) {
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteCustomStickerById(stk.id);
      });
    }
    grid.appendChild(card);
  });
}

function renderFavoritesMediaGrid() {
  const grid = document.getElementById('favorites-media-grid');
  if (!grid) return;
  const filtered = mediaFavorites.filter(f => favFilterMode === 'all' || f.kind === favFilterMode);
  grid.innerHTML = '';
  if (!filtered.length) {
    grid.innerHTML = '<div class="picker-empty-state">Henüz favori eklemedin.<br>GIF veya Sticker üzerindeki <strong>⭐</strong> ikonuna tıklayarak buraya kaydedebilirsin.</div>';
    return;
  }
  filtered.forEach(item => {
    const card = document.createElement('div');
    card.className = `fav-card-item ${item.kind === 'gif' ? 'is-gif' : 'is-sticker'}`;
    card.title = item.title || (item.kind === 'gif' ? 'GIF Gönder' : 'Sticker Gönder');
    card.innerHTML = `
      <img src="${escapeHtml(item.url)}" loading="lazy" alt="${escapeHtml(item.title || '')}">
      <span class="fav-kind-pill">${item.kind === 'gif' ? 'GIF' : 'Sticker'}</span>
      <button type="button" class="media-fav-btn favorited" data-fav-kind="${escapeHtml(item.kind)}" data-fav-url="${escapeHtml(item.url)}" data-fav-title="${escapeHtml(item.title || '')}" title="Favorilerden çıkar"><i class="fa-solid fa-star"></i></button>
    `;
    card.addEventListener('click', () => {
      if (item.kind === 'gif') sendGifMessage(item.url, item.title || 'GIF');
      else sendStickerMessage(item.url, item.title || 'Sticker');
    });
    const favBtn = card.querySelector('.media-fav-btn');
    if (favBtn) {
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMediaFavorite(item.kind, item.url, item.title || '');
      });
    }
    grid.appendChild(card);
  });
}

function switchMediaPickerTab(tabName) {
  const valid = ['emoji', 'gif', 'sticker', 'favorites'];
  activeMediaPickerTab = valid.includes(tabName) ? tabName : 'emoji';
  document.querySelectorAll('#media-picker-tabs [data-media-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mediaTab === activeMediaPickerTab);
  });
  valid.forEach(t => {
    const pane = document.getElementById(`picker-pane-${t}`);
    if (pane) pane.style.display = t === activeMediaPickerTab ? 'flex' : 'none';
  });
  if (activeMediaPickerTab === 'gif') {
    fetchAndRenderGifs(gifSearchInput ? gifSearchInput.value.trim() : '', activeGifCategory);
    if (gifSearchInput) gifSearchInput.focus();
  } else if (activeMediaPickerTab === 'sticker') {
    if (!stickersState.builtin.length) {
      loadStickersAndFavorites();
    } else {
      renderStickersGrid();
    }
  } else if (activeMediaPickerTab === 'favorites') {
    loadStickersAndFavorites().then(() => renderFavoritesMediaGrid());
  }
}

async function fetchAndRenderGifs(query = '', category = 'populer') {
  if (!gifGrid) return;
  gifGrid.innerHTML = '<div class="gif-loading">GIFler yükleniyor...</div>';
  try {
    const res = await fetch(`/api/gifs/search?q=${encodeURIComponent(query)}&category=${encodeURIComponent(category)}`);
    const data = await res.json();
    const list = Array.isArray(data.gifs) ? data.gifs : [];
    gifGrid.innerHTML = '';
    if (list.length === 0) {
      gifGrid.innerHTML = '<div class="gif-loading">Sonuç bulunamadı, başka bir kelime deneyin.</div>';
      return;
    }
    list.forEach(g => {
      const btn = document.createElement('div');
      btn.className = 'gif-card-item';
      btn.title = g.title || 'GIF Gönder';
      const img = document.createElement('img');
      img.src = g.url;
      img.loading = 'lazy';
      img.alt = g.title || 'GIF';
      img.onerror = () => { btn.remove(); };
      const lbl = document.createElement('span');
      lbl.textContent = g.title || '';
      const favBtn = document.createElement('button');
      favBtn.type = 'button';
      const isFav = isMediaFavorited('gif', g.url);
      favBtn.className = `media-fav-btn ${isFav ? 'favorited' : ''}`;
      favBtn.dataset.favKind = 'gif';
      favBtn.dataset.favUrl = g.url;
      favBtn.dataset.favTitle = g.title || 'GIF';
      favBtn.title = isFav ? 'Favorilerden çıkar' : 'Favorilere ekle';
      favBtn.innerHTML = '<i class="fa-solid fa-star"></i>';
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMediaFavorite('gif', g.url, g.title || 'GIF');
      });
      btn.appendChild(img);
      btn.appendChild(favBtn);
      btn.appendChild(lbl);
      btn.addEventListener('click', () => sendGifMessage(g.url, g.title || 'GIF'));
      gifGrid.appendChild(btn);
    });
  } catch (e) {
    gifGrid.innerHTML = '<div class="gif-loading">GIFler yüklenemedi.</div>';
  }
}

function sendGifMessage(url, title = 'GIF') {
  if (!activeChat.id) {
    showToast('Önce bir sunucu veya sohbet seçin.');
    return;
  }
  if (!url || !/^https?:\/\/.+/i.test(url)) {
    showToast('Geçerli bir GIF linki girin (https://...).');
    return;
  }
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    showToast('Sunucu bağlantısı yok.');
    return;
  }
  socket.send(JSON.stringify({
    action: 'send_message',
    room_id: activeChat.id,
    content: '',
    msg_type: 'gif',
    file_url: url,
    file_name: title
  }));
  if (emojiPicker) emojiPicker.style.display = 'none';
}

// ==================== FILE & VOICE UPLOAD ====================
async function handleFileUpload(file, caption = '') {
  if (!file) return;
  if (!activeChat.id) {
    showToast('Önce bir sunucu veya sohbet seçin.');
    return;
  }
  const formData = new FormData();
  formData.append('file', file);
  formData.append('room_id', activeChat.id);
  formData.append('sender', currentUser.handle);
  if (caption) formData.append('caption', caption);

  showToast('Dosya yükleniyor...');
  try {
    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    });
    if (res.ok) {
      showToast('Dosya başarıyla gönderildi! ✅');
    } else {
      showToast('Dosya yüklenemedi.');
    }
  } catch (e) {
    showToast('Dosya yükleme hatası.');
  }
}

// ==================== EMOJI PICKER ====================
function initEmojiPicker() {
  const tabsContainer = document.getElementById('emoji-nav-tabs');
  const contentContainer = document.getElementById('emoji-scroll-content');
  const searchInput = document.getElementById('emoji-search-input');
  if (!tabsContainer || !contentContainer) return;

  tabsContainer.innerHTML = '';
  contentContainer.innerHTML = '';

  EMOJI_CATEGORIES.forEach((cat, idx) => {
    const tabBtn = document.createElement('button');
    tabBtn.className = `emoji-nav-btn ${idx === 0 ? 'active' : ''}`;
    tabBtn.textContent = cat.icon;
    tabBtn.title = cat.title;

    tabBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      document.querySelectorAll('.emoji-nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.emoji-grid-section').forEach(s => s.classList.remove('active'));
      tabBtn.classList.add('active');
      const targetSec = document.getElementById(`cat-grid-${cat.id}`);
      if (targetSec) targetSec.classList.add('active');
    });
    tabsContainer.appendChild(tabBtn);

    const gridSec = document.createElement('div');
    gridSec.className = `emoji-grid-section ${idx === 0 ? 'active' : ''}`;
    gridSec.id = `cat-grid-${cat.id}`;
    gridSec.dataset.keywords = `${cat.title} ${cat.keywords || ''}`.toLowerCase();

    cat.emojis.forEach(emojiChar => {
      const span = document.createElement('span');
      span.className = 'emoji-item';
      span.textContent = emojiChar;
      span.addEventListener('click', () => {
        insertEmoji(emojiChar);
      });
      gridSec.appendChild(span);
    });

    contentContainer.appendChild(gridSec);
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      const sections = contentContainer.querySelectorAll('.emoji-grid-section');
      if (!q) {
        const activeBtnIdx = Array.from(tabsContainer.children).findIndex(b => b.classList.contains('active'));
        const fallbackIdx = activeBtnIdx >= 0 ? activeBtnIdx : 0;
        sections.forEach((s, i) => s.classList.toggle('active', i === fallbackIdx));
        return;
      }
      sections.forEach(s => {
        const kw = s.dataset.keywords || '';
        const matchText = kw.includes(q) || s.textContent.includes(q);
        s.classList.toggle('active', matchText);
      });
    });
  }
}

function shareCurrentLocation() {
  if (toolsMenu) toolsMenu.style.display = 'none';
  if (!navigator.geolocation) {
    showToast('Tarayıcınız konum paylaşımını desteklemiyor.');
    return;
  }
  showToast('Konumunuz alınıyor... 📍');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      if (!socket || socket.readyState !== WebSocket.OPEN) {
        showToast('Sunucu bağlantısı yok.');
        return;
      }
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const accuracy = pos.coords.accuracy ? Math.round(pos.coords.accuracy) : null;
      socket.send(JSON.stringify({
        action: 'send_message',
        room_id: activeChat.id,
        content: '📍 Konum Paylaşıldı',
        msg_type: 'location',
        extra_data: {
          lat: lat,
          lng: lng,
          accuracy: accuracy,
          label: 'Mevcut Konum'
        }
      }));
      showToast('Konum gönderildi! 📍');
    },
    (err) => {
      console.warn('Geolocation error:', err);
      showToast('Konum alınamadı. Lütfen konum iznini açın.');
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
  );
}

function insertEmoji(char) {
  if (!messageInput) return;
  const start = messageInput.selectionStart;
  const end = messageInput.selectionEnd;
  const val = messageInput.value;
  messageInput.value = val.substring(0, start) + char + val.substring(end);
  messageInput.selectionStart = messageInput.selectionEnd = start + char.length;
  messageInput.focus();
  messageInput.dispatchEvent(new Event('input'));
}

// ==================== IN-CHAT SEARCH ====================
function closeInChatSearchBarFunc() {
  if (inChatSearchBar) inChatSearchBar.style.display = 'none';
  if (inChatSearchInput) inChatSearchInput.value = '';
  if (searchResultCount) searchResultCount.textContent = '';
  document.querySelectorAll('.message-row').forEach(row => row.classList.remove('search-hidden'));
}

// ==================== WEBRTC CALLING & SCREEN SHARE ====================
function showUserPickerForCall(isVideo) {
  const onlineFriends = getOnlineFriends();
  if (onlineFriends.length === 0) {
    showToast('Arama yapabileceğiniz çevrimiçi arkadaşınız bulunmuyor.');
    return;
  }
  if (!callPickerModal || !callPickerList) return;

  const titleEl = document.getElementById('call-picker-title');
  if (titleEl) {
    titleEl.textContent = isVideo ? 'Görüntülü Arama Başlat' : 'Sesli Arama Başlat';
  }

  callPickerList.innerHTML = '';
  onlineFriends.forEach(u => {
    const prof = getProfileFor(u.handle) || {};
    const item = document.createElement('div');
    item.className = 'call-picker-item';
    item.innerHTML = `
      <div class="avatar sm picker-av"></div>
      <div class="user-info">
        <span class="user-name">${escapeHtml(u.username)} <span class="user-tag">#${u.tag}</span></span>
      </div>
      <button class="call-btn-chip ${isVideo ? 'video' : 'voice'}">
        <i class="fa-solid ${isVideo ? 'fa-video' : 'fa-phone'}"></i> Ara
      </button>
    `;
    setAvatarElement(item.querySelector('.picker-av'), u.username, prof.color || u.color, prof.avatar_url || u.avatar_url);
    item.querySelector('button').onclick = () => {
      callPickerModal.style.display = 'none';
      startCallTo(u.handle, isVideo);
    };
    callPickerList.appendChild(item);
  });

  callPickerModal.style.display = 'flex';
}

async function acquireCallMediaStream(isVideo) {
  const audioConstraints = getOptimalAudioConstraints();
  const videoConstraints = {
    facingMode: { ideal: currentFacingMode },
    width: { ideal: 1280, max: 1920 },
    height: { ideal: 720, max: 1080 },
    frameRate: { ideal: 30 }
  };

  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    const attempts = isVideo
      ? [
          { audio: audioConstraints, video: videoConstraints },
          { audio: true, video: true },
          { audio: false, video: videoConstraints },
          { audio: audioConstraints, video: false }
        ]
      : [
          { audio: audioConstraints, video: false },
          { audio: true, video: false }
        ];

    for (const constraints of attempts) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        stream.getAudioTracks().forEach(t => { t.enabled = true; });
        stream.getVideoTracks().forEach(t => {
          try { if ('contentHint' in t) t.contentHint = 'motion'; } catch (e) {}
        });
        return { stream, listenOnly: stream.getAudioTracks().length === 0 };
      } catch (err) {}
    }
  }
  return { stream: null, listenOnly: true };
}

async function startCallTo(targetUser, isVideo = false) {
  unlockAudio();
  const remoteVideo = document.getElementById('remote-video');
  const remoteAudio = document.getElementById('remote-audio');
  if (remoteVideo) remoteVideo.play().catch(() => {});
  if (remoteAudio) remoteAudio.play().catch(() => {});

  if (!socket || socket.readyState !== WebSocket.OPEN) {
    showToast('Sunucu bağlantısı yok, aranamadı.');
    return;
  }

  currentCall.peerUser = targetUser;
  currentCall.isVideo = isVideo;
  currentCall.isCaller = true;
  currentCall.listenOnly = false;
  currentCall.minimized = false;
  currentCall.roomId = (currentUser && currentUser.handle)
    ? getDmRoomId(currentUser.handle, targetUser)
    : (activeChat ? activeChat.id : null);
  iceCandidateQueue = [];

  const displayName = targetUser.split('#')[0];
  showToast(`${displayName} aranıyor... Lütfen bekleyin.`);

  const mediaRes = await acquireCallMediaStream(isVideo);
  localStream = mediaRes.stream;
  currentCall.listenOnly = mediaRes.listenOnly;
  if (currentCall.listenOnly) {
    showToast('🎧 Mikrofon bulunamadı veya izinsiz — Dinleme Modu ile bağlanıldı. Mesaj yazabilirsiniz.');
  }

  setupActiveCallScreen(displayName, isVideo);

  socket.send(JSON.stringify({
    action: 'call_user',
    target_user: targetUser,
    is_video: isVideo,
    room_id: activeChat.id
  }));
}

function handleIncomingCall(data) {
  unlockAudio();
  playRingtone();

  currentCall.peerUser = data.caller;
  currentCall.isVideo = data.is_video;
  currentCall.isCaller = false;
  currentCall.listenOnly = false;
  currentCall.minimized = false;
  currentCall.roomId = (currentUser && currentUser.handle)
    ? getDmRoomId(currentUser.handle, data.caller)
    : (data.room_id || null);
  iceCandidateQueue = [];

  const callerName = data.caller.split('#')[0];
  const callerNameEl = document.getElementById('incoming-caller-name');
  const callBadge = document.getElementById('incoming-call-badge');
  const callTypeEl = document.getElementById('incoming-call-type');
  const avatarEl = document.getElementById('incoming-call-avatar');

  if (callerNameEl) callerNameEl.textContent = callerName;
  if (avatarEl) {
    const prof = getProfileFor(data.caller);
    setAvatarElement(avatarEl, callerName, prof && prof.color, prof && prof.avatar_url);
  }
  if (callBadge) {
    callBadge.textContent = data.is_video ? '📹 GÖRÜNTÜLÜ ARAMA' : '📞 SESLİ ARAMA';
  }
  if (callTypeEl) {
    callTypeEl.textContent = data.is_video ? 'Görüntülü WhatsApp Görüşmesi Geliyor...' : 'Sesli WhatsApp Araması Geliyor...';
  }

  if (incomingCallModal) incomingCallModal.style.display = 'flex';

  sendSystemNotification(`📞 Arama Geliyor!`, `${callerName} sizi ${data.is_video ? 'görüntülü' : 'sesli'} arıyor!`);
  startTitleFlash(`📞 ARAMA: ${callerName}`);
}

async function answerCall(accepted) {
  stopRingtone();
  stopTitleFlash();
  if (incomingCallModal) incomingCallModal.style.display = 'none';

  // Prime media elements for autoplay permissions
  const remoteVideo = document.getElementById('remote-video');
  const remoteAudio = document.getElementById('remote-audio');
  if (remoteVideo) remoteVideo.play().catch(() => {});
  if (remoteAudio) remoteAudio.play().catch(() => {});

  if (!accepted) {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        action: 'call_response',
        target_user: currentCall.peerUser,
        accepted: false
      }));
    }
    endCall(false);
    return;
  }

  const callerName = currentCall.peerUser.split('#')[0];
  const mediaRes = await acquireCallMediaStream(currentCall.isVideo);
  localStream = mediaRes.stream;
  currentCall.listenOnly = mediaRes.listenOnly;
  if (currentCall.listenOnly) {
    showToast('🎧 Mikrofon yok/bozuk — Dinleme Modu ile bağlanıldı. Karşı tarafı duyabilir ve yazabilirsiniz.');
  }

  setupActiveCallScreen(callerName, currentCall.isVideo);

  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      action: 'call_response',
      target_user: currentCall.peerUser,
      accepted: true
    }));
  }

  await initPeerConnection(true);
}

async function handleCallResponse(data) {
  if (!data.accepted) {
    showToast(`${data.responder.split('#')[0]} aramayı reddetti veya meşgul.`);
    endCall(false);
    return;
  }

  showToast(`${data.responder.split('#')[0]} aramayı kabul etti! Bağlanılıyor...`);
  currentCall.peerUser = data.responder; // Tam ve kesin kullanıcı adı
  await initPeerConnection(false);
}

let remoteStream = null;
let statsInterval = null;
let iceCandidatesReceivedCount = 0;

function waitForIceGathering(pc) {
  return new Promise((resolve) => {
    if (pc.iceGatheringState === 'complete') {
      resolve();
      return;
    }
    const checkState = () => {
      if (pc.iceGatheringState === 'complete') {
        pc.removeEventListener('icegatheringstatechange', checkState);
        resolve();
      }
    };
    pc.addEventListener('icegatheringstatechange', checkState);
    setTimeout(() => {
      pc.removeEventListener('icegatheringstatechange', checkState);
      resolve();
    }, 1000);
  });
}

async function safelyAddIceCandidate(pc, cand) {
  if (!cand || !cand.candidate) return;
  try {
    await pc.addIceCandidate(cand);
    iceCandidatesReceivedCount++;
  } catch (e1) {
    try {
      await pc.addIceCandidate(new RTCIceCandidate(cand));
      iceCandidatesReceivedCount++;
    } catch (e2) {
      console.warn('safelyAddIceCandidate hatasi:', e2);
    }
  }
}

let iceServersLoaded = false;
let iceServersPromise = null;

async function loadIceServers() {
  if (iceServersPromise) return iceServersPromise;
  iceServersPromise = (async () => {
    try {
      const res = await fetch('/api/ice');
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.iceServers) && data.iceServers.length) {
          const hasTurn = data.iceServers.some(s => {
            if (typeof s.urls === 'string') return s.urls.startsWith('turn:') || s.urls.startsWith('turns:');
            if (Array.isArray(s.urls)) return s.urls.some(u => u.startsWith('turn:') || u.startsWith('turns:'));
            return false;
          });
          if (hasTurn || data.iceServers.length > 0) {
            RTC_CONFIG = { iceServers: data.iceServers, iceCandidatePoolSize: 4 };
          }
        }
        iceServersLoaded = true;
      }
    } catch (e) {
      console.warn('ICE sunucuları alınamadı:', e);
    } finally {
      iceServersPromise = null;
    }
  })();
  return iceServersPromise;
}

async function ensureIceServersLoaded() {
  if (!iceServersLoaded) {
    await loadIceServers();
  }
}

function setCallDebug(text) {
  let el = document.getElementById('call-debug');
  if (!el) {
    const box = document.getElementById('active-call-screen-box');
    if (!box) return;
    el = document.createElement('div');
    el.id = 'call-debug';
    el.style.cssText = 'position:absolute;top:44px;left:20px;z-index:20;font-size:12px;color:#fbbf24;background:rgba(0,0,0,0.65);padding:6px 10px;border-radius:8px;max-width:90%;line-height:1.4;';
    box.appendChild(el);
  }
  el.textContent = text;
}

let wsMediaAudioCtx = null;
let wsMediaSource = null;
let wsMediaProcessor = null;
let wsMediaZeroGain = null;
let wsVideoInterval = null;
let wsVideoCanvas = null;
let wsFallbackTimer = null;
let wsBytesSent = 0;
let wsBytesReceived = 0;
let webrtcInAudioBytes = 0;
let webrtcInVideoBytes = 0;
let webrtcOutAudioBytes = 0;
let webrtcOutVideoBytes = 0;
let nextWsAudioTime = 0;

function downsampleToInt16(float32Arr, inRate, outRate) {
  if (outRate >= inRate) {
    const out = new Int16Array(float32Arr.length);
    for (let i = 0; i < float32Arr.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Arr[i]));
      out[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return out;
  }
  const ratio = inRate / outRate;
  const newLen = Math.round(float32Arr.length / ratio);
  const result = new Int16Array(newLen);
  for (let i = 0; i < newLen; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(float32Arr.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    let count = 0;
    for (let j = start; j < end; j++) {
      sum += float32Arr[j];
      count++;
    }
    const avg = count > 0 ? sum / count : (float32Arr[start] || 0);
    const s = Math.max(-1, Math.min(1, avg));
    result[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }
  return result;
}

function int16ToBase64(int16Arr) {
  const bytes = new Uint8Array(int16Arr.buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToInt16(b64) {
  const binary = atob(b64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Int16Array(bytes.buffer);
}

function playWsAudioChunk(b64, sampleRate = 24000) {
  try {
    if (webrtcInAudioBytes > 2048) return;
    if (peerConnection && (peerConnection.iceConnectionState === 'connected' || peerConnection.iceConnectionState === 'completed')) {
      return;
    }
    if (!globalAudioCtx) {
      globalAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (globalAudioCtx.state === 'suspended') {
      globalAudioCtx.resume().catch(() => {});
    }
    const int16 = base64ToInt16(b64);
    if (!int16.length) return;
    wsBytesReceived += int16.byteLength;

    const len = int16.length;
    const float32 = new Float32Array(len);
    const fadeLen = Math.min(8, Math.floor(len / 16));
    for (let i = 0; i < len; i++) {
      let sample = int16[i] / 32768.0;
      if (fadeLen > 0 && i < fadeLen) {
        sample *= (i / fadeLen);
      } else if (fadeLen > 0 && i >= len - fadeLen) {
        sample *= ((len - 1 - i) / fadeLen);
      }
      float32[i] = sample;
    }

    const audioBuffer = globalAudioCtx.createBuffer(1, len, sampleRate);
    audioBuffer.getChannelData(0).set(float32);

    const now = globalAudioCtx.currentTime;
    if (nextWsAudioTime < now - 0.05 || nextWsAudioTime > now + 0.45) {
      nextWsAudioTime = now + 0.03;
    }

    const source = globalAudioCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(globalAudioCtx.destination);
    source.start(nextWsAudioTime);
    nextWsAudioTime += audioBuffer.duration;
  } catch (err) {
    console.warn('WS ses oynatma hatası:', err);
  }
}

function renderWsVideoFrame(frameData) {
  if (!frameData) return;
  wsBytesReceived += Math.round(frameData.length * 0.75);
  const grid = document.getElementById('video-grid');
  if (!grid) return;

  let img = document.getElementById('remote-ws-video');
  if (!img) {
    img = document.createElement('img');
    img.id = 'remote-ws-video';
    img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:2;background:#000;';
    grid.insertBefore(img, grid.firstChild);
  }
  const p2pConnected = peerConnection && (peerConnection.iceConnectionState === 'connected' || peerConnection.iceConnectionState === 'completed');
  if (p2pConnected || webrtcInVideoBytes > 512) {
    img.style.display = 'none';
    return;
  }
  img.style.display = 'block';
  img.src = frameData;

  const audioDisplay = document.getElementById('audio-call-display');
  if (audioDisplay) audioDisplay.style.display = 'none';
}

function startWsMediaRelay() {
  stopWsMediaRelay();
  wsBytesSent = 0;
  wsBytesReceived = 0;
  nextWsAudioTime = 0;

  if (localStream && localStream.getAudioTracks().length > 0) {
    try {
      if (!globalAudioCtx) {
        globalAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (globalAudioCtx.state === 'suspended') {
        globalAudioCtx.resume().catch(() => {});
      }
      wsMediaAudioCtx = globalAudioCtx;
      const audioOnlyStream = new MediaStream(localStream.getAudioTracks());
      wsMediaSource = wsMediaAudioCtx.createMediaStreamSource(audioOnlyStream);
      wsMediaProcessor = wsMediaAudioCtx.createScriptProcessor(4096, 1, 1);
      wsMediaZeroGain = wsMediaAudioCtx.createGain();
      wsMediaZeroGain.gain.value = 0;

      wsMediaProcessor.onaudioprocess = (e) => {
        if (!currentCall.peerUser || !socket || socket.readyState !== WebSocket.OPEN) return;
        const p2pConnected = peerConnection && (peerConnection.iceConnectionState === 'connected' || peerConnection.iceConnectionState === 'completed');
        if (p2pConnected || webrtcInAudioBytes > 2048 || webrtcOutAudioBytes > 2048) return;
        if (socket.bufferedAmount > 256 * 1024) return;
        const audioTrack = localStream ? localStream.getAudioTracks()[0] : null;
        if (!audioTrack || !audioTrack.enabled) return;

        const inputData = e.inputBuffer.getChannelData(0);
        const targetRate = 24000;
        const pcm16 = downsampleToInt16(inputData, wsMediaAudioCtx.sampleRate, targetRate);
        const b64 = int16ToBase64(pcm16);
        wsBytesSent += pcm16.byteLength;

        socket.send(JSON.stringify({
          action: 'webrtc_signal',
          target_user: currentCall.peerUser,
          signal: {
            type: 'ws_audio',
            pcm: b64,
            rate: targetRate
          }
        }));
      };

      wsMediaSource.connect(wsMediaProcessor);
      wsMediaProcessor.connect(wsMediaZeroGain);
      wsMediaZeroGain.connect(wsMediaAudioCtx.destination);
    } catch (err) {
      console.warn('WS ses yakalama hatası:', err);
    }
  }

  wsVideoCanvas = document.createElement('canvas');
  wsVideoCanvas.width = 640;
  wsVideoCanvas.height = 480;
  const ctx = wsVideoCanvas.getContext('2d');

  wsVideoInterval = setInterval(() => {
    if (!currentCall.peerUser || !socket || socket.readyState !== WebSocket.OPEN) return;
    if (!currentCall.isVideo && !isScreenSharing) return;
    const p2pConnected = peerConnection && (peerConnection.iceConnectionState === 'connected' || peerConnection.iceConnectionState === 'completed');
    if (p2pConnected || webrtcOutVideoBytes > 2048 || webrtcInVideoBytes > 2048) return;
    if (socket.bufferedAmount > 180 * 1024) return;

    const activeStream = isScreenSharing ? screenStream : localStream;
    const vidTrack = activeStream ? activeStream.getVideoTracks()[0] : null;
    if (!vidTrack || !vidTrack.enabled) return;

    const localVideo = document.getElementById('local-video');
    if (!localVideo || localVideo.readyState < 2) return;

    try {
      const vw = localVideo.videoWidth || 1280;
      const vh = localVideo.videoHeight || 720;
      const maxDim = isScreenSharing ? 1280 : 640;
      const scale = Math.min(1, maxDim / Math.max(vw, vh));
      const targetW = Math.max(2, Math.round(vw * scale));
      const targetH = Math.max(2, Math.round(vh * scale));

      if (wsVideoCanvas.width !== targetW || wsVideoCanvas.height !== targetH) {
        wsVideoCanvas.width = targetW;
        wsVideoCanvas.height = targetH;
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(localVideo, 0, 0, targetW, targetH);
      const jpegQuality = isScreenSharing ? 0.85 : 0.76;
      const frameData = wsVideoCanvas.toDataURL('image/jpeg', jpegQuality);
      wsBytesSent += Math.round(frameData.length * 0.75);

      socket.send(JSON.stringify({
        action: 'webrtc_signal',
        target_user: currentCall.peerUser,
        signal: {
          type: 'ws_video',
          frame: frameData
        }
      }));
    } catch (err) {}
  }, 120);
}

function stopWsMediaRelay() {
  if (wsFallbackTimer) {
    clearTimeout(wsFallbackTimer);
    wsFallbackTimer = null;
  }
  if (wsVideoInterval) {
    clearInterval(wsVideoInterval);
    wsVideoInterval = null;
  }
  if (wsMediaProcessor) {
    try { wsMediaProcessor.onaudioprocess = null; wsMediaProcessor.disconnect(); } catch (e) {}
    wsMediaProcessor = null;
  }
  if (wsMediaSource) {
    try { wsMediaSource.disconnect(); } catch (e) {}
    wsMediaSource = null;
  }
  if (wsMediaZeroGain) {
    try { wsMediaZeroGain.disconnect(); } catch (e) {}
    wsMediaZeroGain = null;
  }
  const img = document.getElementById('remote-ws-video');
  if (img) {
    img.src = '';
    img.style.display = 'none';
  }
}

function startStatsMonitor() {
  if (statsInterval) clearInterval(statsInterval);
  statsInterval = setInterval(async () => {
    if (!peerConnection) return;
    try {
      const stats = await peerConnection.getStats();
      let inAudio = 0, outAudio = 0, inVideo = 0, outVideo = 0, relay = false;
      stats.forEach(r => {
        if (r.type === 'inbound-rtp') {
          if (r.kind === 'audio' || r.mediaType === 'audio') inAudio = r.bytesReceived || 0;
          if (r.kind === 'video' || r.mediaType === 'video') inVideo = r.bytesReceived || 0;
        }
        if (r.type === 'outbound-rtp') {
          if (r.kind === 'audio' || r.mediaType === 'audio') outAudio = r.bytesSent || 0;
          if (r.kind === 'video' || r.mediaType === 'video') outVideo = r.bytesSent || 0;
        }
        if (r.type === 'candidate-pair' && (r.nominated || r.state === 'succeeded')) {
          const lc = stats.get(r.localCandidateId);
          if (lc && lc.candidateType === 'relay') relay = true;
        }
      });

      webrtcInAudioBytes = inAudio;
      webrtcInVideoBytes = inVideo;
      webrtcOutAudioBytes = outAudio;
      webrtcOutVideoBytes = outVideo;

      const ice = peerConnection.iceConnectionState;
      const conn = peerConnection.connectionState;
      if (inVideo > 512 || ice === 'connected' || ice === 'completed') {
        const wsImg = document.getElementById('remote-ws-video');
        if (wsImg) wsImg.style.display = 'none';
      }

      const totalOutKB = Math.round((outAudio + outVideo + wsBytesSent) / 1024);
      const totalInKB = Math.round((inAudio + inVideo + wsBytesReceived) / 1024);

      let statusText = ice;
      if (ice === 'connected' || conn === 'connected') {
        statusText = 'Bağlandı 🟢' + (relay ? ' [HD TURN]' : ' [HD P2P]');
      } else if (wsBytesReceived > 0 || wsBytesSent > 0) {
        statusText = 'Bağlandı 🟢 [Sunucu Rölesi]';
      } else if (ice === 'checking' || conn === 'connecting') {
        statusText = 'Bağlanıyor... 🟡';
      } else if (ice === 'failed' || conn === 'failed') {
        statusText = 'Sunucu Rölesi Aktif 🟢';
      }

      setCallDebug(`Durum: ${statusText} | Sinyal: ${peerConnection.signalingState} | Giden: ${totalOutKB} KB | Gelen: ${totalInKB} KB`);
    } catch (e) {}
  }, 1000);
}

function getOptimalAudioConstraints() {
  return {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true,
    sampleRate: { ideal: 48000 },
    channelCount: { ideal: 1 }
  };
}

function getOptimalScreenCaptureConstraints(withAudio = true) {
  return {
    video: {
      width: { ideal: 1920, max: 2560 },
      height: { ideal: 1080, max: 1440 },
      frameRate: { ideal: 30, max: 60 },
      cursor: 'always'
    },
    audio: withAudio ? {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
      sampleRate: { ideal: 48000 }
    } : false
  };
}

function tuneSdpForQuality(sdp, opts = {}) {
  if (!sdp || typeof sdp !== 'string') return sdp;
  const { isScreen = false, isVideo = false, stereoAudio = false } = opts;
  const eol = sdp.includes('\r\n') ? '\r\n' : '\n';
  const lines = sdp.split(/\r?\n/);

  const opusPayloadTypes = new Set();
  const videoPayloadTypes = new Set();
  lines.forEach(line => {
    const opusMatch = line.match(/^a=rtpmap:(\d+)\s+opus\/48000\/2/i);
    if (opusMatch) opusPayloadTypes.add(opusMatch[1]);
    const vidMatch = line.match(/^a=rtpmap:(\d+)\s+(?:VP8|VP9|H264|AV1)\/\d+/i);
    if (vidMatch) videoPayloadTypes.add(vidMatch[1]);
  });

  const audioBitrate = stereoAudio ? 192000 : 128000;
  const videoMaxKbps = isScreen ? 6000 : 2800;
  const videoMinKbps = isScreen ? 1800 : 500;
  const videoStartKbps = isScreen ? 3500 : 1500;
  const wantVideoBoost = Boolean(isScreen || isVideo);

  const out = [];
  let inVideoSection = false;
  let videoBandwidthInserted = false;
  const seenOpusFmtp = new Set();

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    if (line.startsWith('m=')) {
      inVideoSection = line.startsWith('m=video');
      videoBandwidthInserted = false;
      out.push(line);
      continue;
    }

    if (wantVideoBoost && inVideoSection && (line.startsWith('b=AS:') || line.startsWith('b=TIAS:'))) {
      continue;
    }

    const fmtpMatch = line.match(/^a=fmtp:(\d+)\s+(.*)$/);
    if (fmtpMatch) {
      const pt = fmtpMatch[1];
      let paramsStr = fmtpMatch[2].trim();
      if (opusPayloadTypes.has(pt)) {
        seenOpusFmtp.add(pt);
        const kv = new Map();
        paramsStr.split(';').forEach(part => {
          const idx = part.indexOf('=');
          if (idx > 0) {
            kv.set(part.slice(0, idx).trim(), part.slice(idx + 1).trim());
          } else if (part.trim()) {
            kv.set(part.trim(), null);
          }
        });
        kv.set('useinbandfec', '1');
        kv.set('usedtx', '0');
        kv.set('maxplaybackrate', '48000');
        kv.set('maxaveragebitrate', String(audioBitrate));
        kv.set('ptime', '20');
        if (stereoAudio) {
          kv.set('stereo', '1');
          kv.set('sprop-stereo', '1');
        }
        paramsStr = Array.from(kv.entries())
          .map(([k, v]) => (v === null ? k : `${k}=${v}`))
          .join(';');
        line = `a=fmtp:${pt} ${paramsStr}`;
      } else if (wantVideoBoost && videoPayloadTypes.has(pt) && !paramsStr.includes('apt=')) {
        const kv = new Map();
        paramsStr.split(';').forEach(part => {
          const idx = part.indexOf('=');
          if (idx > 0) {
            kv.set(part.slice(0, idx).trim(), part.slice(idx + 1).trim());
          } else if (part.trim()) {
            kv.set(part.trim(), null);
          }
        });
        kv.set('x-google-min-bitrate', String(videoMinKbps));
        kv.set('x-google-start-bitrate', String(videoStartKbps));
        kv.set('x-google-max-bitrate', String(videoMaxKbps));
        paramsStr = Array.from(kv.entries())
          .map(([k, v]) => (v === null ? k : `${k}=${v}`))
          .join(';');
        line = `a=fmtp:${pt} ${paramsStr}`;
      }
    }

    out.push(line);

    if (wantVideoBoost && inVideoSection && !videoBandwidthInserted && line.startsWith('c=')) {
      out.push(`b=AS:${videoMaxKbps}`);
      out.push(`b=TIAS:${videoMaxKbps * 1000}`);
      videoBandwidthInserted = true;
    }

    const rtpmapOpus = line.match(/^a=rtpmap:(\d+)\s+opus\/48000\/2/i);
    if (rtpmapOpus) {
      const pt = rtpmapOpus[1];
      const hasFollowingFmtp = lines.some(l => l.startsWith(`a=fmtp:${pt} `));
      if (!hasFollowingFmtp && !seenOpusFmtp.has(pt)) {
        seenOpusFmtp.add(pt);
        const extraStereo = stereoAudio ? ';stereo=1;sprop-stereo=1' : '';
        out.push(`a=fmtp:${pt} useinbandfec=1;usedtx=0;maxplaybackrate=48000;maxaveragebitrate=${audioBitrate};ptime=20${extraStereo}`);
      }
    }
  }

  return out.join(eol);
}

async function safeSetLocalDescription(pc, desc, qualityOpts = {}) {
  if (!pc || !desc) return;
  try {
    const tunedSdp = tuneSdpForQuality(desc.sdp, qualityOpts);
    await pc.setLocalDescription({ type: desc.type, sdp: tunedSdp });
  } catch (e) {
    await pc.setLocalDescription(desc);
  }
}

async function boostWebRTCBitrate(pc, opts = {}) {
  if (!pc || !pc.getSenders) return;
  const mode = (opts && opts.mode) ? opts.mode : 'auto';
  const isScreen = (mode === 'screen') || (mode === 'auto' && isScreenSharing);
  const videoMaxBitrate = isScreen ? 6000000 : 2800000;
  const audioMaxBitrate = (mode === 'screen') ? 192000 : 128000;

  try {
    for (const sender of pc.getSenders()) {
      if (!sender.track || !sender.getParameters || !sender.setParameters) continue;
      if (sender.track.kind === 'video') {
        try {
          if ('contentHint' in sender.track) {
            sender.track.contentHint = isScreen ? 'detail' : 'motion';
          }
        } catch (e) {}
      }
      const params = sender.getParameters();
      if (!params.encodings || !params.encodings.length) {
        params.encodings = [{}];
      }
      if (sender.track.kind === 'video') {
        params.degradationPreference = isScreen ? 'maintain-resolution' : 'balanced';
        params.encodings[0].scaleResolutionDownBy = 1.0;
        params.encodings[0].maxBitrate = videoMaxBitrate;
        params.encodings[0].maxFramerate = 30;
        params.encodings[0].priority = 'high';
        params.encodings[0].networkPriority = 'high';
      } else if (sender.track.kind === 'audio') {
        params.encodings[0].maxBitrate = audioMaxBitrate;
        params.encodings[0].priority = 'high';
        params.encodings[0].networkPriority = 'high';
      }
      try {
        await sender.setParameters(params);
      } catch (err) {
        // Fallback for browsers rejecting degradationPreference or networkPriority
        try {
          const fallbackParams = sender.getParameters();
          if (!fallbackParams.encodings || !fallbackParams.encodings.length) {
            fallbackParams.encodings = [{}];
          }
          if (sender.track.kind === 'video') {
            fallbackParams.encodings[0].scaleResolutionDownBy = 1.0;
            fallbackParams.encodings[0].maxBitrate = videoMaxBitrate;
          } else if (sender.track.kind === 'audio') {
            fallbackParams.encodings[0].maxBitrate = audioMaxBitrate;
          }
          await sender.setParameters(fallbackParams).catch(() => {});
        } catch (e2) {}
      }
    }
  } catch (e) {}
}

async function initPeerConnection(isAnswerer) {
  await ensureIceServersLoaded();
  if (peerConnection) {
    try { peerConnection.close(); } catch (e) {}
    peerConnection = null;
  }

  stopWsMediaRelay();
  webrtcInAudioBytes = 0;
  webrtcInVideoBytes = 0;
  webrtcOutAudioBytes = 0;
  webrtcOutVideoBytes = 0;
  remoteStream = new MediaStream();
  iceCandidatesReceivedCount = 0;
  peerConnection = new RTCPeerConnection(RTC_CONFIG);
  setCallDebug(isAnswerer ? 'Cevaplayıcı: Bağlantı kuruluyor...' : 'Arayan: Teklif hazırlanıyor...');

  wsFallbackTimer = setTimeout(() => {
    if (!peerConnection) return;
    const ice = peerConnection.iceConnectionState;
    if (ice !== 'connected' && ice !== 'completed') {
      startWsMediaRelay();
    }
  }, 4500);

  startStatsMonitor();

  const hasLocalAudio = !!(localStream && localStream.getAudioTracks().length > 0);
  const hasLocalVideo = !!(localStream && localStream.getVideoTracks().length > 0);
  if (localStream) {
    localStream.getTracks().forEach(track => {
      peerConnection.addTrack(track, localStream);
    });
  }
  if (!hasLocalAudio) {
    try { peerConnection.addTransceiver('audio', { direction: 'recvonly' }); } catch (e) {}
  }
  if (currentCall.isVideo && !hasLocalVideo) {
    try { peerConnection.addTransceiver('video', { direction: 'recvonly' }); } catch (e) {}
  }
  boostWebRTCBitrate(peerConnection, { mode: isScreenSharing ? 'screen' : (currentCall.isVideo ? 'video' : 'audio') });

  peerConnection.ontrack = (event) => {
    console.log('WebRTC ontrack received:', event.track.kind, event.streams);
    const remoteVideo = document.getElementById('remote-video');
    const remoteAudio = document.getElementById('remote-audio');

    if (event.track.kind === 'video') {
      if (remoteVideo) {
        if (event.streams && event.streams[0]) {
          remoteVideo.srcObject = event.streams[0];
        } else {
          let vStream = remoteVideo.srcObject;
          if (!vStream || !(vStream instanceof MediaStream)) {
            vStream = new MediaStream();
            remoteVideo.srcObject = vStream;
          }
          vStream.addTrack(event.track);
        }
        remoteVideo.style.display = 'block';
        remoteVideo.style.opacity = '1';
        remoteVideo.muted = true;
        remoteVideo.play().catch(e => console.warn('remoteVideo play:', e));
      }
      const audioDisplay = document.getElementById('audio-call-display');
      if (audioDisplay) audioDisplay.style.display = 'none';
      if (typeof updateActiveCallLayoutMode === 'function') updateActiveCallLayoutMode(true);
    } else if (event.track.kind === 'audio') {
      event.track.enabled = true;
      const aStream = (event.streams && event.streams[0]) ? event.streams[0] : new MediaStream([event.track]);

      const existingPrimaryTrack = remoteAudio && remoteAudio.srcObject && typeof remoteAudio.srcObject.getAudioTracks === 'function'
        ? remoteAudio.srcObject.getAudioTracks()[0]
        : null;
      const needsSecondaryAudio = Boolean(
        existingPrimaryTrack &&
        existingPrimaryTrack.readyState === 'live' &&
        existingPrimaryTrack.id !== event.track.id
      );

      if (needsSecondaryAudio) {
        let extraAudio = document.getElementById('remote-screen-audio');
        if (!extraAudio) {
          extraAudio = document.createElement('audio');
          extraAudio.id = 'remote-screen-audio';
          extraAudio.autoplay = true;
          extraAudio.playsInline = true;
          extraAudio.style.display = 'none';
          document.body.appendChild(extraAudio);
        }
        extraAudio.srcObject = aStream;
        extraAudio.volume = 1.0;
        extraAudio.muted = false;
        extraAudio.play().catch(e => console.warn('remoteScreenAudio play:', e));
      } else if (remoteAudio) {
        remoteAudio.srcObject = aStream;
        remoteAudio.volume = 1.0;
        remoteAudio.muted = false;
        remoteAudio.play().catch(e => console.warn('remoteAudio play:', e));
      }
    }
  };

  peerConnection.onicecandidate = (event) => {
    if (event.candidate && event.candidate.candidate && socket && socket.readyState === WebSocket.OPEN) {
      const candObj = event.candidate.toJSON ? event.candidate.toJSON() : {
        candidate: event.candidate.candidate,
        sdpMid: event.candidate.sdpMid,
        sdpMLineIndex: event.candidate.sdpMLineIndex
      };
      socket.send(JSON.stringify({
        action: 'webrtc_signal',
        target_user: currentCall.peerUser,
        signal: { type: 'candidate', candidate: candObj }
      }));
    }
  };

  peerConnection.oniceconnectionstatechange = () => {
    if (!peerConnection) return;
    const iceState = peerConnection.iceConnectionState;
    console.log('ICE Connection State:', iceState);
    if (iceState === 'connected' || iceState === 'completed') {
      stopWsMediaRelay();
      showToast('HD Ses ve görüntü bağlandı! 🟢');
      boostWebRTCBitrate(peerConnection, { mode: isScreenSharing ? 'screen' : (currentCall.isVideo ? 'video' : 'audio') });
      const wsImg = document.getElementById('remote-ws-video');
      if (wsImg) wsImg.style.display = 'none';
    } else if (iceState === 'disconnected') {
      setTimeout(() => {
        if (peerConnection && peerConnection.iceConnectionState === 'disconnected' && typeof peerConnection.restartIce === 'function') {
          peerConnection.restartIce();
        }
      }, 3000);
    } else if (iceState === 'failed') {
      console.warn('ICE failed, restarting...');
      if (typeof peerConnection.restartIce === 'function') {
        peerConnection.restartIce();
      }
      if (!wsVideoInterval && !wsMediaProcessor) {
        startWsMediaRelay();
      }
    }
  };

  if (!isAnswerer) {
    try {
      setCallDebug('Teklif hazırlanıyor...');
      const offer = await peerConnection.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true
      });
      await safeSetLocalDescription(peerConnection, offer, {
        isScreen: isScreenSharing,
        isVideo: currentCall.isVideo || isScreenSharing,
        stereoAudio: !!screenAudioSender
      });

      await waitForIceGathering(peerConnection);

      const finalOffer = peerConnection.localDescription || offer;
      socket.send(JSON.stringify({
        action: 'webrtc_signal',
        target_user: currentCall.peerUser,
        signal: { type: 'offer', sdp: finalOffer.sdp }
      }));
      setCallDebug('Teklif gönderildi, karşı tarafın cevabı bekleniyor...');
    } catch (err) {
      console.error('Teklif oluşturma hatası:', err);
      setCallDebug('Teklif hatası: ' + err.message);
    }
  }
}

async function handleWebRTCSignal(data) {
  const signal = data.signal;
  if (!signal) return;

  if (data.sender) {
    currentCall.peerUser = data.sender;
  }

  try {
    if (signal.type === 'offer') {
      console.log('Offer alındı, yanıtlanıyor...');
      setCallDebug('Teklif alındı, yanıt hazırlanıyor...');
      if (!peerConnection) await initPeerConnection(true);

      await peerConnection.setRemoteDescription(new RTCSessionDescription({ type: 'offer', sdp: signal.sdp }));

      while (iceCandidateQueue.length > 0) {
        const cand = iceCandidateQueue.shift();
        await safelyAddIceCandidate(peerConnection, cand);
      }

      const answer = await peerConnection.createAnswer();
      await safeSetLocalDescription(peerConnection, answer, {
        isScreen: isScreenSharing,
        isVideo: currentCall.isVideo || isScreenSharing,
        stereoAudio: true
      });

      await waitForIceGathering(peerConnection);

      const finalAnswer = peerConnection.localDescription || answer;
      socket.send(JSON.stringify({
        action: 'webrtc_signal',
        target_user: data.sender,
        signal: { type: 'answer', sdp: finalAnswer.sdp }
      }));
      boostWebRTCBitrate(peerConnection, { mode: isScreenSharing ? 'screen' : (currentCall.isVideo ? 'video' : 'audio') });
      setCallDebug('Cevap gönderildi, bağlantı kuruluyor...');
    } else if (signal.type === 'answer') {
      console.log('Answer alındı, bağlantı kilitleniyor...');
      setCallDebug('Cevap alındı, ses/görüntü açılıyor...');
      if (peerConnection) {
        await peerConnection.setRemoteDescription(new RTCSessionDescription({ type: 'answer', sdp: signal.sdp }));
        while (iceCandidateQueue.length > 0) {
          const cand = iceCandidateQueue.shift();
          await safelyAddIceCandidate(peerConnection, cand);
        }
        boostWebRTCBitrate(peerConnection, { mode: isScreenSharing ? 'screen' : (currentCall.isVideo ? 'video' : 'audio') });
      }
    } else if (signal.type === 'candidate') {
      const cand = signal.candidate;
      if (cand && cand.candidate) {
        if (peerConnection && peerConnection.remoteDescription) {
          await safelyAddIceCandidate(peerConnection, cand);
        } else {
          iceCandidateQueue.push(cand);
        }
      }
    } else if (signal.type === 'ws_audio') {
      playWsAudioChunk(signal.pcm, signal.rate || 24000);
    } else if (signal.type === 'ws_video') {
      renderWsVideoFrame(signal.frame);
    } else if (signal.type === 'call_reaction') {
      spawnFloatingCallEmoji(signal.emoji);
    }
  } catch (err) {
    console.error('WebRTC sinyal hatası:', err);
    setCallDebug('Sinyal hatası: ' + err.message);
  }
}

function updateActiveCallLayoutMode(hasRemoteVideo = false) {
  const modal = activeCallModal || document.getElementById('active-call-modal');
  if (!modal) return;
  const remoteVideo = document.getElementById('remote-video');
  const remoteHasVideoTrack = Boolean(
    hasRemoteVideo ||
    (remoteVideo && remoteVideo.srcObject && typeof remoteVideo.srcObject.getVideoTracks === 'function' && remoteVideo.srcObject.getVideoTracks().length > 0)
  );
  const mode = isScreenSharing ? 'screen' : ((currentCall.isVideo || remoteHasVideoTrack) ? 'video' : 'audio');
  modal.dataset.callMode = mode;
}

function setupActiveCallScreen(displayName, isVideo) {
  const peerNameEl = document.getElementById('active-call-peer-name');
  const floatingPeerEl = document.getElementById('floating-call-peer-name');
  const floatingBar = document.getElementById('floating-call-bar');
  const inCallFeed = document.getElementById('in-call-chat-feed');
  const audioDisplay = document.getElementById('audio-call-display');
  const audioAvatar = document.getElementById('audio-call-avatar');
  const audioName = document.getElementById('audio-call-name');
  const localVideo = document.getElementById('local-video');
  const remoteVideo = document.getElementById('remote-video');
  const screenBox = document.getElementById('active-call-screen-box');

  if (peerNameEl) {
    peerNameEl.textContent = currentCall.listenOnly ? `${displayName} (🎧 Dinleme)` : displayName;
  }
  if (floatingPeerEl) floatingPeerEl.textContent = displayName;
  if (floatingBar) floatingBar.style.display = 'none';
  currentCall.minimized = false;

  if (activeCallModal) activeCallModal.classList.remove('is-fullscreen');
  if (screenBox) screenBox.classList.remove('fullscreen-call');
  updateActiveCallLayoutMode(false);

  const callRid = getCurrentCallChatRoomId();
  if (currentCall.peerUser && callRid && (!activeChat || activeChat.id !== callRid)) {
    switchChat(callRid, displayName, true, currentCall.peerUser);
  } else if (appLayout) {
    appLayout.classList.add('chat-open');
    appLayout.classList.add('mobile-chat-open');
  }

  if (inCallFeed) {
    inCallFeed.innerHTML = '';
    if (activeChat && activeChat.id === callRid && typeof messagesStore === 'object') {
      const recent = Object.values(messagesStore).slice(-6);
      recent.forEach(m => pushInCallFeedMessage(m));
    }
  }

  if (isVideo) {
    if (audioDisplay) audioDisplay.style.display = 'none';
    if (localVideo) {
      if (localStream && localStream.getVideoTracks().length > 0) {
        localVideo.style.display = 'block';
        localVideo.srcObject = localStream;
        localVideo.muted = true;
        localVideo.play().catch(() => {});
      } else {
        localVideo.style.display = 'none';
        localVideo.srcObject = null;
      }
    }
    if (remoteVideo) {
      remoteVideo.style.display = 'block';
      remoteVideo.style.opacity = '1';
    }
  } else {
    if (audioDisplay) audioDisplay.style.display = 'flex';
    if (audioAvatar) {
      const prof = getProfileFor(currentCall.peerUser || displayName);
      setAvatarElement(audioAvatar, displayName, prof && prof.color, prof && prof.avatar_url);
    }
    if (audioName) audioName.textContent = displayName;
    if (localVideo) localVideo.style.display = 'none';
    if (remoteVideo) {
      remoteVideo.style.display = 'block';
      remoteVideo.style.opacity = '0.001';
    }
  }

  if (activeCallModal) activeCallModal.style.display = 'flex';
  syncCallMicButtonsUI();
  startCallTimer();
}

function startCallTimer() {
  currentCall.seconds = 0;
  const timerEl = document.getElementById('active-call-timer');
  const floatingTimerEl = document.getElementById('floating-call-timer');
  if (timerEl) timerEl.textContent = '00:00';
  if (floatingTimerEl) floatingTimerEl.textContent = '00:00';
  if (currentCall.timerInterval) clearInterval(currentCall.timerInterval);

  currentCall.timerInterval = setInterval(() => {
    currentCall.seconds++;
    const m = String(Math.floor(currentCall.seconds / 60)).padStart(2, '0');
    const s = String(currentCall.seconds % 60).padStart(2, '0');
    const formatted = `${m}:${s}`;
    if (timerEl) timerEl.textContent = formatted;
    if (floatingTimerEl) floatingTimerEl.textContent = formatted;
  }, 1000);
}

function endCall(sendSignal = true) {
  stopRingtone();
  stopTitleFlash();
  stopWsMediaRelay();

  if (sendSignal && currentCall.peerUser && socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      action: 'end_call',
      target_user: currentCall.peerUser
    }));
  }

  if (currentCall.timerInterval) {
    clearInterval(currentCall.timerInterval);
    currentCall.timerInterval = null;
  }

  if (statsInterval) {
    clearInterval(statsInterval);
    statsInterval = null;
  }
  const dbg = document.getElementById('call-debug');
  if (dbg) dbg.remove();

  if (isScreenSharing) {
    stopScreenShare();
  }

  if (localStream) {
    localStream.getTracks().forEach(t => t.stop());
    localStream = null;
  }

  if (remoteStream) {
    remoteStream.getTracks().forEach(t => t.stop());
    remoteStream = null;
  }

  if (peerConnection) {
    try { peerConnection.close(); } catch (e) {}
    peerConnection = null;
  }

  const localVideo = document.getElementById('local-video');
  const remoteVideo = document.getElementById('remote-video');
  const remoteAudio = document.getElementById('remote-audio');
  const extraScreenAudio = document.getElementById('remote-screen-audio');
  if (localVideo) localVideo.srcObject = null;
  if (remoteVideo) remoteVideo.srcObject = null;
  if (remoteAudio) remoteAudio.srcObject = null;
  if (extraScreenAudio) {
    extraScreenAudio.srcObject = null;
    extraScreenAudio.remove();
  }
  screenAudioSender = null;

  iceCandidateQueue = [];

  if (activeCallModal) {
    activeCallModal.style.display = 'none';
    activeCallModal.classList.remove('is-fullscreen');
    activeCallModal.dataset.callMode = 'audio';
  }
  if (incomingCallModal) incomingCallModal.style.display = 'none';

  const screenBox = document.getElementById('active-call-screen-box');
  if (screenBox) screenBox.classList.remove('fullscreen-call');
  const fsBtn = document.getElementById('fullscreen-call-btn');
  if (fsBtn) fsBtn.innerHTML = '<i class="fa-solid fa-expand"></i>';
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
  const snapBox = document.getElementById('snapshot-preview-box');
  if (snapBox) snapBox.style.display = 'none';
  lastSnapshotBlob = null;
  lastSnapshotDataUrl = '';

  currentCall.peerUser = null;
  currentCall.isVideo = false;
  currentCall.isCaller = false;
  currentCall.listenOnly = false;
  currentCall.minimized = false;
  currentCall.roomId = null;
  currentCall.seconds = 0;

  const floatingBar = document.getElementById('floating-call-bar');
  if (floatingBar) floatingBar.style.display = 'none';
  const inCallFeed = document.getElementById('in-call-chat-feed');
  if (inCallFeed) inCallFeed.innerHTML = '';
  const inCallInput = document.getElementById('in-call-msg-input');
  if (inCallInput) inCallInput.value = '';
}

function getCurrentCallChatRoomId() {
  if (currentCall.roomId) return currentCall.roomId;
  if (currentCall.peerUser && currentUser && currentUser.handle) {
    return getDmRoomId(currentUser.handle, currentCall.peerUser);
  }
  return (activeChat && activeChat.id) ? activeChat.id : 'general';
}

function pushInCallFeedMessage(m) {
  const feedEl = document.getElementById('in-call-chat-feed');
  if (!feedEl || !m || m.deleted) return;
  const msgKey = m.id ? String(m.id) : '';
  if (msgKey && feedEl.querySelector(`[data-incall-msg-id="${CSS.escape(msgKey)}"]`)) return;

  const isMe = !!(currentUser && (m.sender === currentUser.handle || m.sender === currentUser.username));
  const senderName = (m.sender || '').split('#')[0] || 'Kullanıcı';
  let bodyText = (m.content || '').trim();
  if (!bodyText) {
    if (m.msg_type === 'sticker') bodyText = '[Çıkartma]';
    else if (m.msg_type === 'gif') bodyText = '[GIF]';
    else if (m.msg_type === 'image') bodyText = '[Fotoğraf]';
    else if (m.msg_type === 'audio' || m.msg_type === 'voice') bodyText = '[Ses Kaydı]';
    else if (m.msg_type === 'file') bodyText = '[Dosya]';
  }
  if (!bodyText) return;

  const item = document.createElement('div');
  item.className = `in-call-msg-item${isMe ? ' me' : ''}`;
  if (msgKey) item.setAttribute('data-incall-msg-id', msgKey);
  item.innerHTML = `<span class="in-call-msg-sender">${escapeHtml(senderName)}:</span><span>${escapeHtml(bodyText)}</span>`;
  feedEl.appendChild(item);

  while (feedEl.children.length > 25) {
    feedEl.removeChild(feedEl.firstElementChild);
  }
  feedEl.scrollTop = feedEl.scrollHeight;
}

function sendInCallMessage() {
  const input = document.getElementById('in-call-msg-input');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    showToast('Bağlantı yok, mesaj gönderilemedi.');
    return;
  }
  const targetRoomId = getCurrentCallChatRoomId();
  socket.send(JSON.stringify({
    action: 'send_message',
    room_id: targetRoomId,
    content: text,
    msg_type: 'text',
    reply_to_id: null,
    reply_to_text: null,
    reply_to_sender: null
  }));
  input.value = '';
  input.focus();
}

function syncCallMicButtonsUI() {
  const toggleMic = document.getElementById('toggle-mic-btn');
  const floatingMic = document.getElementById('floating-call-mic-btn');
  const listenPill = document.getElementById('floating-call-listen-pill');
  const audioTrack = (localStream && localStream.getAudioTracks()[0]) || null;
  const isMuted = !audioTrack || !audioTrack.enabled;

  [toggleMic, floatingMic].forEach(btn => {
    if (!btn) return;
    btn.classList.toggle('muted', isMuted);
    btn.innerHTML = isMuted ? '<i class="fa-solid fa-microphone-slash"></i>' : '<i class="fa-solid fa-microphone"></i>';
    btn.title = (!audioTrack && currentCall.listenOnly)
      ? 'Dinleme Modu (Mikrofon yok — sohbetten yazabilirsiniz)'
      : (isMuted ? 'Mikrofonu Aç' : 'Mikrofonu Kapat');
  });
  if (listenPill) {
    listenPill.style.display = (!audioTrack && currentCall.listenOnly) ? 'inline-block' : 'none';
  }
}

function toggleActiveCallMic() {
  if (!localStream || !localStream.getAudioTracks()[0]) {
    showToast('🎧 Dinleme Modu aktif — mikrofon bulunamadı, sohbet kutusundan yazabilirsiniz.');
    syncCallMicButtonsUI();
    return;
  }
  const t = localStream.getAudioTracks()[0];
  t.enabled = !t.enabled;
  syncCallMicButtonsUI();
  showToast(t.enabled ? 'Mikrofon açıldı' : 'Mikrofon kapatıldı');
}

function minimizeActiveCall() {
  if (!currentCall.peerUser) return;
  currentCall.minimized = true;
  if (activeCallModal) {
    activeCallModal.style.display = 'none';
    activeCallModal.classList.remove('is-fullscreen');
  }
  const screenBox = document.getElementById('active-call-screen-box');
  if (screenBox) screenBox.classList.remove('fullscreen-call');
  const fsBtn = document.getElementById('fullscreen-call-btn');
  if (fsBtn) fsBtn.innerHTML = '<i class="fa-solid fa-expand"></i>';
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
  const floatingBar = document.getElementById('floating-call-bar');
  const floatingPeerEl = document.getElementById('floating-call-peer-name');
  if (floatingPeerEl) floatingPeerEl.textContent = currentCall.peerUser.split('#')[0];
  if (floatingBar) floatingBar.style.display = 'flex';
  syncCallMicButtonsUI();

  const callRoomId = getCurrentCallChatRoomId();
  if (callRoomId && (!activeChat || activeChat.id !== callRoomId) && currentCall.peerUser) {
    switchChat(callRoomId, currentCall.peerUser.split('#')[0], true, currentCall.peerUser);
  }
  setTimeout(() => {
    if (messageInput) messageInput.focus();
  }, 80);
}

function expandActiveCall() {
  if (!currentCall.peerUser) return;
  currentCall.minimized = false;
  const floatingBar = document.getElementById('floating-call-bar');
  if (floatingBar) floatingBar.style.display = 'none';
  if (activeCallModal) activeCallModal.style.display = 'flex';
  updateActiveCallLayoutMode(false);
  syncCallMicButtonsUI();
}

// ==================== VIDEO CALL SNAPSHOT & FULLSCREEN ====================
function captureCallSnapshot() {
  const remoteVideo = document.getElementById('remote-video');
  const remoteWsImg = document.getElementById('remote-ws-video');
  const localVideo = document.getElementById('local-video');

  let sourceEl = null;
  let sw = 0;
  let sh = 0;

  if (remoteVideo && remoteVideo.srcObject && remoteVideo.videoWidth > 0 && remoteVideo.readyState >= 2) {
    sourceEl = remoteVideo;
    sw = remoteVideo.videoWidth;
    sh = remoteVideo.videoHeight;
  } else if (remoteWsImg && remoteWsImg.style.display !== 'none' && remoteWsImg.complete && remoteWsImg.naturalWidth > 0) {
    sourceEl = remoteWsImg;
    sw = remoteWsImg.naturalWidth;
    sh = remoteWsImg.naturalHeight;
  } else if (localVideo && localVideo.srcObject && localVideo.videoWidth > 0 && localVideo.readyState >= 2) {
    sourceEl = localVideo;
    sw = localVideo.videoWidth;
    sh = localVideo.videoHeight;
  }

  if (!sourceEl || !sw || !sh) {
    showToast('Fotoğraf çekmek için aktif bir kamera görüntüsü olmalı.');
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(sourceEl, 0, 0, sw, sh);

  // If capturing remote, optionally add small rounded self-view PiP in corner if active
  if (sourceEl !== localVideo && localVideo && localVideo.srcObject && localVideo.videoWidth > 0 && localVideo.style.display !== 'none') {
    const pipW = Math.round(sw * 0.22);
    const pipH = Math.round(pipW * (localVideo.videoHeight / localVideo.videoWidth));
    const pad = Math.round(sw * 0.03);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = Math.max(2, Math.round(sw * 0.004));
    ctx.drawImage(localVideo, sw - pipW - pad, sh - pipH - pad, pipW, pipH);
    ctx.strokeRect(sw - pipW - pad, sh - pipH - pad, pipW, pipH);
    ctx.restore();
  }

  const flashEl = document.getElementById('call-flash-overlay');
  if (flashEl) {
    flashEl.classList.remove('flash');
    void flashEl.offsetWidth;
    flashEl.classList.add('flash');
  }
  playShutterSound();

  lastSnapshotDataUrl = canvas.toDataURL('image/png');
  canvas.toBlob((blob) => {
    lastSnapshotBlob = blob;
  }, 'image/png');

  const previewBox = document.getElementById('snapshot-preview-box');
  const previewImg = document.getElementById('snapshot-preview-img');
  if (previewImg) previewImg.src = lastSnapshotDataUrl;
  if (previewBox) previewBox.style.display = 'flex';
  showToast('📸 Anı yakalandı!');
}

function downloadCallSnapshot() {
  if (!lastSnapshotDataUrl) return;
  const a = document.createElement('a');
  a.href = lastSnapshotDataUrl;
  a.download = `ani_${Date.now()}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast('Fotoğraf cihaza indirildi 💾');
}

async function sendCallSnapshotToChat() {
  if (!lastSnapshotBlob) return;
  const snapFile = new File([lastSnapshotBlob], `ani_${Date.now()}.png`, { type: 'image/png' });
  await handleFileUpload(snapFile, '📸 Görüntülü aramadan anı yakalandı');
  const previewBox = document.getElementById('snapshot-preview-box');
  if (previewBox) previewBox.style.display = 'none';
}

function toggleCallFullscreen() {
  const screenBox = document.getElementById('active-call-screen-box');
  const fsBtn = document.getElementById('fullscreen-call-btn');
  if (!screenBox) return;

  const willEnter = !screenBox.classList.contains('fullscreen-call');
  screenBox.classList.toggle('fullscreen-call', willEnter);
  if (activeCallModal) activeCallModal.classList.toggle('is-fullscreen', willEnter);
  if (fsBtn) {
    fsBtn.innerHTML = willEnter ? '<i class="fa-solid fa-compress"></i>' : '<i class="fa-solid fa-expand"></i>';
  }

  try {
    const fsTarget = activeCallModal || screenBox;
    if (willEnter && !document.fullscreenElement && fsTarget.requestFullscreen) {
      fsTarget.requestFullscreen().catch(() => {});
    } else if (!willEnter && document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  } catch (e) {}
}

// Flip Camera (Ön / Arka Kamera Çevirme)
async function flipCamera() {
  if (!currentCall.isVideo || !localStream) {
    showToast('Kamera çevirme yalnızca görüntülü aramalarda geçerlidir.');
    return;
  }

  currentFacingMode = currentFacingMode === 'user' ? 'environment' : 'user';

  try {
    const newStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { exact: currentFacingMode } },
      audio: false
    });

    const newVideoTrack = newStream.getVideoTracks()[0];
    const oldVideoTrack = localStream.getVideoTracks()[0];

    if (oldVideoTrack) {
      oldVideoTrack.stop();
      localStream.removeTrack(oldVideoTrack);
    }
    localStream.addTrack(newVideoTrack);

    const localVideo = document.getElementById('local-video');
    if (localVideo) localVideo.srcObject = localStream;

    if (peerConnection) {
      const senders = peerConnection.getSenders();
      const videoSender = senders.find(s => s.track && s.track.kind === 'video');
      if (videoSender) {
        await videoSender.replaceTrack(newVideoTrack);
      }
    }
    showToast(`Kamera çevrildi (${currentFacingMode === 'user' ? 'Ön' : 'Arka'}) 🔄`);
  } catch (err) {
    currentFacingMode = currentFacingMode === 'user' ? 'environment' : 'user';
    showToast('Kamera çevrilemedi (ikinci kamera bulunamadı).');
  }
}

// Ekran Paylaşımı
async function toggleScreenShare() {
  if (!peerConnection) {
    showToast('Ekran paylaşmak için aktif bir görüşmede olmalısınız.');
    return;
  }

  const shareBtn = document.getElementById('share-screen-btn');

  if (!isScreenSharing) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      alert('Cihazınız veya tarayıcınız ekran paylaşımını desteklemiyor.');
      return;
    }

    try {
      try {
        screenStream = await navigator.mediaDevices.getDisplayMedia(getOptimalScreenCaptureConstraints(true));
      } catch (audioCapErr) {
        screenStream = await navigator.mediaDevices.getDisplayMedia(getOptimalScreenCaptureConstraints(false));
      }

      const screenTrack = screenStream.getVideoTracks()[0];
      if (screenTrack) {
        try { if ('contentHint' in screenTrack) screenTrack.contentHint = 'detail'; } catch (e) {}
        screenTrack.onended = () => {
          stopScreenShare();
        };
      }

      const screenAudioTrack = screenStream.getAudioTracks()[0] || null;

      const senders = peerConnection.getSenders();
      const videoSender = senders.find(s => s.track && s.track.kind === 'video');
      let needsRenegotiation = false;

      if (videoSender) {
        await videoSender.replaceTrack(screenTrack);
      } else {
        peerConnection.addTrack(screenTrack, localStream || screenStream);
        needsRenegotiation = true;
      }

      if (screenAudioTrack) {
        try {
          screenAudioSender = peerConnection.addTrack(screenAudioTrack, screenStream);
          needsRenegotiation = true;
        } catch (e) {}
      }

      await boostWebRTCBitrate(peerConnection, { mode: 'screen' });

      if (needsRenegotiation) {
        const offer = await peerConnection.createOffer();
        await safeSetLocalDescription(peerConnection, offer, {
          isScreen: true,
          isVideo: true,
          stereoAudio: !!screenAudioTrack
        });
        await waitForIceGathering(peerConnection);
        const finalOffer = peerConnection.localDescription || offer;
        socket.send(JSON.stringify({
          action: 'webrtc_signal',
          target_user: currentCall.peerUser,
          signal: { type: 'offer', sdp: finalOffer.sdp }
        }));
      }

      const localVideo = document.getElementById('local-video');
      if (localVideo) {
        localVideo.srcObject = screenStream;
        localVideo.style.display = 'block';
      }

      const audioDisplay = document.getElementById('audio-call-display');
      if (audioDisplay) audioDisplay.style.display = 'none';

      isScreenSharing = true;
      if (shareBtn) shareBtn.classList.add('active-screen');
      updateActiveCallLayoutMode(false);
      showToast('HD Ekran paylaşımı başlatıldı 🖥️');
    } catch (err) {
      console.warn('Ekran paylaşımı iptal:', err);
    }
  } else {
    stopScreenShare();
  }
}

async function stopScreenShare() {
  if (!isScreenSharing) return;

  if (screenAudioSender && peerConnection) {
    try { peerConnection.removeTrack(screenAudioSender); } catch (e) {}
  }
  screenAudioSender = null;

  if (screenStream) {
    screenStream.getTracks().forEach(t => t.stop());
    screenStream = null;
  }
  isScreenSharing = false;
  updateActiveCallLayoutMode(false);

  const shareBtn = document.getElementById('share-screen-btn');
  if (shareBtn) shareBtn.classList.remove('active-screen');

  if (currentCall.isVideo && localStream) {
    const origVideoTrack = localStream.getVideoTracks()[0];
    if (origVideoTrack && peerConnection) {
      try { if ('contentHint' in origVideoTrack) origVideoTrack.contentHint = 'motion'; } catch (e) {}
      const videoSender = peerConnection.getSenders().find(s => s.track && s.track.kind === 'video');
      if (videoSender) await videoSender.replaceTrack(origVideoTrack);
    }
    const localVideo = document.getElementById('local-video');
    if (localVideo) localVideo.srcObject = localStream;
    if (peerConnection) await boostWebRTCBitrate(peerConnection, { mode: 'video' });
  } else {
    const localVideo = document.getElementById('local-video');
    if (localVideo) localVideo.style.display = 'none';
    const audioDisplay = document.getElementById('audio-call-display');
    if (audioDisplay) audioDisplay.style.display = 'flex';
  }

  showToast('Ekran paylaşımı durduruldu.');
}

// ==================== EVENT LISTENERS SETUP ====================
function setupEventListeners() {
  const openThemeFn = () => {
    const activePreset = localStorage.getItem('chat_theme_preset') || (document.body.classList.contains('light-theme') ? 'light' : 'obsidian');
    const normalizedPreset = activePreset === 'midnight' ? 'obsidian' : activePreset;
    document.querySelectorAll('.theme-option-card').forEach(card => {
      card.classList.toggle('active', card.dataset.themePreset === normalizedPreset);
    });
    const activeWp = localStorage.getItem('chat_wallpaper') || 'default';
    document.querySelectorAll('#wallpaper-chips [data-wallpaper]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.wallpaper === (activeWp === 'stars' ? 'dots' : activeWp));
    });
    if (themeModal) themeModal.style.display = 'flex';
  };
  if (openThemeBtn) openThemeBtn.addEventListener('click', openThemeFn);
  if (railThemeBtn) railThemeBtn.addEventListener('click', openThemeFn);
  if (closeThemeModalBtn && themeModal) {
    closeThemeModalBtn.addEventListener('click', () => { themeModal.style.display = 'none'; });
    themeModal.addEventListener('click', (e) => {
      if (e.target === themeModal) themeModal.style.display = 'none';
    });
  }
  document.querySelectorAll('[data-theme-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      applyThemePreset(btn.dataset.themePreset);
      showToast('Tema değiştirildi.');
    });
  });
  document.querySelectorAll('[data-wallpaper]').forEach(btn => {
    btn.addEventListener('click', () => {
      applyWallpaper(btn.dataset.wallpaper);
      showToast('Arka plan güncellendi.');
    });
  });
  document.querySelectorAll('[data-call-react]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const emoji = btn.dataset.callReact;
      spawnFloatingCallEmoji(emoji);
      if (currentCall.peerUser && socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          action: 'webrtc_signal',
          target_user: currentCall.peerUser,
          signal: { type: 'call_reaction', emoji: emoji }
        }));
      }
    });
  });

  if (mobileBackBtn) {
    mobileBackBtn.addEventListener('click', () => {
      if (appLayout) {
        appLayout.classList.remove('chat-open');
        appLayout.classList.remove('mobile-chat-open');
      }
    });
  }

  if (navTabs) {
    navTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        navTabs.forEach(t => t.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.dataset.tab;
        const targetEl = document.getElementById(`${target}-list`);
        if (targetEl) targetEl.classList.add('active');
      });
    });
  }

  if (chatSearch) {
    chatSearch.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      document.querySelectorAll('.chat-item').forEach(item => {
        const nameEl = item.querySelector('.name');
        const name = nameEl ? nameEl.textContent.toLowerCase() : '';
        item.style.display = name.includes(query) ? 'flex' : 'none';
      });
    });
  }

  if (messagesContainer && scrollBottomBtn) {
    messagesContainer.addEventListener('scroll', () => {
      const isNearBottom = messagesContainer.scrollHeight - messagesContainer.scrollTop - messagesContainer.clientHeight < 150;
      scrollBottomBtn.style.display = isNearBottom ? 'none' : 'flex';
    });
    scrollBottomBtn.addEventListener('click', scrollToBottom);
  }

  if (sendBtn) sendBtn.addEventListener('click', sendMessage);
  if (messageInput) {
    messageInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });

    messageInput.addEventListener('input', () => {
      messageInput.style.height = 'auto';
      messageInput.style.height = `${Math.min(messageInput.scrollHeight, 120)}px`;

      sendTypingStatus(true);
      clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => sendTypingStatus(false), 2000);
    });
  }

  if (cancelReplyBtn) cancelReplyBtn.addEventListener('click', cancelReply);
  if (cancelEditBtn) cancelEditBtn.addEventListener('click', cancelEdit);

  if (messageInput) {
    messageInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && (editTarget || replyTarget)) {
        cancelEdit();
        cancelReply();
      }
    });
  }

  // Profile & Status Modal + Spotify & YouTube Auto Status
  let pendingProfileColor = currentUser.color;
  const updateSpotifyModalPreview = () => {
    if (!profileSpotifyPreview) return;
    const sp = currentUser.spotify_track || {};
    const label = formatSpotifyLabel(sp);
    if (!label) {
      profileSpotifyPreview.style.display = 'none';
      profileSpotifyPreview.innerHTML = '';
      return;
    }
    profileSpotifyPreview.style.display = 'flex';
    profileSpotifyPreview.innerHTML = `
      ${sp.thumbnail ? `<img src="${escapeHtml(sp.thumbnail)}" alt="Kapak">` : '<span class="sp-preview-icon"><i class="fa-brands fa-spotify"></i></span>'}
      <span>🎧 ${escapeHtml(label)}</span>
    `;
  };

  const updateYoutubeModalPreview = () => {
    if (!profileYoutubePreview) return;
    const yt = currentUser.youtube_track || {};
    const label = formatYoutubeLabel(yt);
    if (!label) {
      profileYoutubePreview.style.display = 'none';
      profileYoutubePreview.innerHTML = '';
      return;
    }
    profileYoutubePreview.style.display = 'flex';
    profileYoutubePreview.innerHTML = `
      ${yt.thumbnail ? `<img src="${escapeHtml(yt.thumbnail)}" alt="Küçük Resim">` : '<span class="yt-preview-icon"><i class="fa-brands fa-youtube"></i></span>'}
      <span>📺 ${escapeHtml(label)}</span>
    `;
  };

  const wpProfileName = document.getElementById('wp-profile-name');
  const wpProfileHandle = document.getElementById('wp-profile-handle');
  const wpStatusCounter = document.getElementById('wp-status-counter');
  const cancelProfileBtn = document.getElementById('cancel-profile-btn');
  const profilePreviewPresenceDot = document.getElementById('profile-preview-presence-dot');

  const syncProfileStatusUI = (rawVal) => {
    const clean = (rawVal || '').trim();
    if (wpStatusCounter) wpStatusCounter.textContent = `${(rawVal || '').length}/50`;
    document.querySelectorAll('#status-presets .status-preset-chip').forEach(chip => {
      chip.classList.toggle('active', (chip.dataset.status || '').toLowerCase() === clean.toLowerCase());
    });
    const onlineNow = (socket && socket.readyState === WebSocket.OPEN) || isSocketOnline;
    applyPresenceDot(profilePreviewPresenceDot, clean || 'Müsait', onlineNow);
  };

  const syncRemoveAvatarVisibility = () => {
    if (removeAvatarBtn) {
      removeAvatarBtn.style.display = currentUser.avatar_url ? 'inline-flex' : 'none';
    }
  };

  const openProfileModal = () => {
    pendingProfileColor = currentUser.color || pickRandomAvatarColor();
    setAvatarElement(profilePreviewAvatar, currentUser.username, pendingProfileColor, currentUser.avatar_url);
    if (wpProfileName) wpProfileName.textContent = currentUser.username || 'Kullanıcı';
    if (wpProfileHandle) wpProfileHandle.textContent = `#${currentUser.tag || '0000'}`;
    syncRemoveAvatarVisibility();
    const sourceStatus = (desktopActivityEnabled && lastDesktopActivity && lastDesktopActivity.active)
      ? manualBaseStatus
      : currentUser.status_text;
    const cleanStatus = normalizeStatusText(sourceStatus);
    if (profileStatusInput) profileStatusInput.value = cleanStatus;
    syncProfileStatusUI(cleanStatus);
    updateSpotifyModalPreview();
    updateYoutubeModalPreview();

    if (profileModal) profileModal.style.display = 'flex';
  };

  if (openProfileBtn) openProfileBtn.addEventListener('click', openProfileModal);
  if (editProfileBtn) editProfileBtn.addEventListener('click', openProfileModal);
  if (mmTabYoutube) mmTabYoutube.addEventListener('click', () => setMiniMediaPlatform('youtube'));
  if (mmTabTwitch) mmTabTwitch.addEventListener('click', () => setMiniMediaPlatform('twitch'));
  if (miniMediaOpenBtn && miniMediaInput) {
    miniMediaOpenBtn.addEventListener('click', () => openMiniMediaSource(miniMediaInput.value));
    miniMediaInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        openMiniMediaSource(miniMediaInput.value);
      }
    });
  }
  if (miniMediaPresets) {
    miniMediaPresets.addEventListener('click', (e) => {
      const chip = e.target.closest('.mm-preset-chip');
      if (!chip) return;
      if (miniMediaInput) miniMediaInput.value = chip.dataset.mmQ || '';
      openMiniMediaSource(chip.dataset.mmQ || '');
    });
  }
  if (miniMediaMinBtn && miniMediaWindow) {
    miniMediaMinBtn.addEventListener('click', () => {
      miniMediaWindow.classList.toggle('minimized');
    });
  }
  if (miniMediaCloseBtn && miniMediaWindow) {
    miniMediaCloseBtn.addEventListener('click', () => {
      miniMediaWindow.style.display = 'none';
      if (miniMediaIframe) {
        miniMediaIframe.src = '';
        miniMediaIframe.style.display = 'none';
      }
      if (miniMediaPlaceholder) miniMediaPlaceholder.style.display = 'flex';
    });
  }
  if (twitchLoginBtn) {
    twitchLoginBtn.addEventListener('click', () => {
      window.open('https://www.twitch.tv/login', 'twitchLoginPopup', 'width=520,height=720,noopener');
    });
  }
  const sfPills = document.getElementById('sidebar-filter-pills');
  if (sfPills) {
    sfPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.sf-pill');
      if (!btn) return;
      document.querySelectorAll('#sidebar-filter-pills .sf-pill').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      setSidebarFilter(btn.dataset.sf || 'all');
    });
  }
  if (mySpotifyBadge) {
    mySpotifyBadge.addEventListener('click', (e) => {
      e.stopPropagation();
      openProfileModal();
    });
  }
  if (myYoutubeBadge) {
    myYoutubeBadge.addEventListener('click', (e) => {
      e.stopPropagation();
      openProfileModal();
    });
  }
  if (closeProfileModalBtn && profileModal) {
    closeProfileModalBtn.addEventListener('click', () => { profileModal.style.display = 'none'; });
    profileModal.addEventListener('click', (e) => {
      if (e.target === profileModal) profileModal.style.display = 'none';
    });
  }
  if (cancelProfileBtn && profileModal) {
    cancelProfileBtn.addEventListener('click', () => { profileModal.style.display = 'none'; });
  }

  if (clearSpotifyBtn) {
    clearSpotifyBtn.addEventListener('click', () => {
      currentUser.spotify_track = {};
      localStorage.setItem('chat_spotify_track', '{}');
      updateSpotifyModalPreview();
      refreshMyProfileUI();
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          action: 'update_profile',
          status_text: (profileStatusInput && profileStatusInput.value.trim()) || currentUser.status_text,
          color: pendingProfileColor,
          spotify_track: {}
        }));
      }
      showToast('Spotify şarkı durumu temizlendi.');
    });
  }

  if (clearYoutubeBtn) {
    clearYoutubeBtn.addEventListener('click', () => {
      currentUser.youtube_track = {};
      localStorage.setItem('chat_youtube_track', '{}');
      updateYoutubeModalPreview();
      refreshMyProfileUI();
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          action: 'update_profile',
          status_text: (profileStatusInput && profileStatusInput.value.trim()) || currentUser.status_text,
          color: pendingProfileColor,
          youtube_track: {}
        }));
      }
      showToast('YouTube video durumu temizlendi.');
    });
  }
  if (statusPresetsEl) {
    statusPresetsEl.addEventListener('click', (e) => {
      const chip = e.target.closest('.status-preset-chip');
      if (!chip) return;
      const val = chip.dataset.status || '';
      if (profileStatusInput) profileStatusInput.value = val;
      syncProfileStatusUI(val);
    });
  }
  if (profileStatusInput) {
    profileStatusInput.addEventListener('input', () => {
      syncProfileStatusUI(profileStatusInput.value);
    });
  }
  if (profileAvatarInput) {
    profileAvatarInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const fd = new FormData();
      fd.append('file', file);
      fd.append('handle', currentUser.handle);
      showToast('Profil fotoğrafı yükleniyor...');
      try {
        const res = await fetch('/api/profile/avatar', { method: 'POST', body: fd });
        const data = await res.json();
        if (res.ok && data.avatar_url) {
          currentUser.avatar_url = data.avatar_url;
          localStorage.setItem('chat_avatar_url', data.avatar_url);
          setAvatarElement(profilePreviewAvatar, currentUser.username, pendingProfileColor, currentUser.avatar_url);
          syncRemoveAvatarVisibility();
          refreshMyProfileUI();
          showToast('Profil fotoğrafı güncellendi.');
        } else {
          showToast(data.error || 'Fotoğraf yüklenemedi.');
        }
      } catch (err) {
        showToast('Yükleme hatası oluştu.');
      }
      profileAvatarInput.value = '';
    });
  }
  if (removeAvatarBtn) {
    removeAvatarBtn.addEventListener('click', () => {
      currentUser.avatar_url = '';
      localStorage.setItem('chat_avatar_url', '');
      setAvatarElement(profilePreviewAvatar, currentUser.username, pendingProfileColor, '');
      syncRemoveAvatarVisibility();
      refreshMyProfileUI();
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          action: 'update_profile',
          avatar_url: '',
          status_text: (profileStatusInput && profileStatusInput.value.trim()) || currentUser.status_text,
          color: pendingProfileColor
        }));
      }
      showToast('Profil fotoğrafı kaldırıldı.');
    });
  }
  if (saveProfileBtn) {
    saveProfileBtn.addEventListener('click', () => {
      const newStatus = (profileStatusInput && profileStatusInput.value.trim()) || 'Müsait';

      manualBaseStatus = newStatus;
      localStorage.setItem('chat_base_status_text', newStatus);
      const effectiveStatus = (desktopActivityEnabled && lastDesktopActivity && lastDesktopActivity.active && lastDesktopActivity.label)
        ? String(lastDesktopActivity.label).slice(0, 50)
        : newStatus;

      currentUser.status_text = effectiveStatus;
      currentUser.color = pendingProfileColor;
      localStorage.setItem('chat_status_text', effectiveStatus);
      localStorage.setItem('chat_color', pendingProfileColor);
      refreshMyProfileUI();
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          action: 'update_profile',
          status_text: effectiveStatus,
          color: pendingProfileColor
        }));
      }
      if (profileModal) profileModal.style.display = 'none';
      showToast('Profil güncellendi.');
    });
  }

  const profileLogoutBtn = document.getElementById('profile-logout-btn');
  const deleteAccountBtn = document.getElementById('delete-account-btn');
  const deleteAccountModal = document.getElementById('delete-account-modal');
  const closeDeleteAccountModalBtn = document.getElementById('close-delete-account-modal-btn');
  const cancelDeleteAccountBtn = document.getElementById('cancel-delete-account-btn');
  const confirmDeleteAccountBtn = document.getElementById('confirm-delete-account-btn');
  const deleteAccountHandlePreview = document.getElementById('delete-account-handle-preview');

  if (profileLogoutBtn) {
    profileLogoutBtn.addEventListener('click', () => {
      if (logoutBtn) {
        logoutBtn.click();
      } else if (confirm(t('confirm_logout', 'Çıkış yapmak istediğinize emin misiniz?'))) {
        localStorage.removeItem('chat_username');
        localStorage.removeItem('chat_color');
        if (socket) socket.close();
        location.reload();
      }
    });
  }

  if (deleteAccountBtn && deleteAccountModal) {
    deleteAccountBtn.addEventListener('click', () => {
      if (deleteAccountHandlePreview) {
        deleteAccountHandlePreview.textContent = currentUser.handle || currentUser.username || '@Kullanıcı';
      }
      if (profileModal) profileModal.style.display = 'none';
      deleteAccountModal.style.display = 'flex';
    });
  }
  if (closeDeleteAccountModalBtn && deleteAccountModal) {
    closeDeleteAccountModalBtn.addEventListener('click', () => { deleteAccountModal.style.display = 'none'; });
    deleteAccountModal.addEventListener('click', (e) => {
      if (e.target === deleteAccountModal) deleteAccountModal.style.display = 'none';
    });
  }
  if (cancelDeleteAccountBtn && deleteAccountModal) {
    cancelDeleteAccountBtn.addEventListener('click', () => { deleteAccountModal.style.display = 'none'; });
  }
  if (confirmDeleteAccountBtn) {
    confirmDeleteAccountBtn.addEventListener('click', async () => {
      if (!currentUser.handle) return;
      confirmDeleteAccountBtn.disabled = true;
      isAccountDeleting = true;
      try {
        const res = await fetch('/api/profile/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ handle: currentUser.handle })
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          if (wsReconnectTimer) {
            clearTimeout(wsReconnectTimer);
            wsReconnectTimer = null;
          }
          if (wsHeartbeatTimer) {
            clearInterval(wsHeartbeatTimer);
            wsHeartbeatTimer = null;
          }
          if (socket) {
            try {
              socket.onclose = null;
              socket.close();
            } catch (e) {}
          }
          Object.keys(localStorage).forEach(k => {
            if (k.startsWith('chat_')) localStorage.removeItem(k);
          });
          location.reload();
        } else {
          isAccountDeleting = false;
          showToast(data.error || 'Hesap silinemedi.');
        }
      } catch (e) {
        isAccountDeleting = false;
        showToast('Hesap silinirken bağlantı hatası oluştu.');
      } finally {
        confirmDeleteAccountBtn.disabled = false;
      }
    });
  }

  // Pinned Message Banner
  if (pinnedBannerClick) {
    pinnedBannerClick.addEventListener('click', () => {
      if (currentPinnedMsg && currentPinnedMsg.msg_id) {
        scrollToMessage(currentPinnedMsg.msg_id);
      }
    });
  }
  if (unpinBannerBtn) {
    unpinBannerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      unpinMessage();
    });
  }

  // Tools Menu (+)
  if (toolsBtn && toolsMenu) {
    toolsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (emojiPicker) emojiPicker.style.display = 'none';
      toolsMenu.style.display = toolsMenu.style.display === 'none' ? 'flex' : 'none';
    });
    document.addEventListener('click', (e) => {
      if (!toolsMenu.contains(e.target) && !toolsBtn.contains(e.target)) {
        toolsMenu.style.display = 'none';
      }
    });
  }

  // Poll Modal
  const openPollModalBtn = document.getElementById('open-poll-modal-btn');
  const pollTemplatesEl = document.getElementById('poll-quick-templates');
  const setPollFormValues = (question = '', opts = ['', '']) => {
    if (pollQuestionInput) pollQuestionInput.value = question;
    if (pollMultiCheck) pollMultiCheck.checked = false;
    if (pollOptionsInputs) {
      const list = Array.isArray(opts) && opts.length >= 2 ? opts.slice(0, 6) : ['', ''];
      pollOptionsInputs.innerHTML = list.map((val, idx) =>
        `<input type="text" class="feature-input poll-opt-field" placeholder="${idx + 1}. Seçenek" maxlength="100" value="${escapeHtml(val)}">`
      ).join('');
    }
  };
  const resetPollForm = () => setPollFormValues('', ['', '']);

  window.openQuickPollModal = () => {
    if (toolsMenu) toolsMenu.style.display = 'none';
    resetPollForm();
    if (pollModal) pollModal.style.display = 'flex';
    if (pollQuestionInput) pollQuestionInput.focus();
  };

  if (openPollModalBtn && pollModal) {
    openPollModalBtn.addEventListener('click', window.openQuickPollModal);
  }
  if (pollTemplatesEl) {
    pollTemplatesEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.poll-tpl-chip');
      if (!btn) return;
      const q = btn.dataset.pollQ || '';
      const opts = (btn.dataset.pollOpts || '').split('|').filter(Boolean);
      setPollFormValues(q, opts);
      if (pollQuestionInput) {
        pollQuestionInput.focus();
        pollQuestionInput.select();
      }
    });
  }
  if (pollQuestionInput) {
    pollQuestionInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const firstOpt = pollOptionsInputs && pollOptionsInputs.querySelector('.poll-opt-field');
        if (firstOpt) firstOpt.focus();
      }
    });
  }
  if (closePollModalBtn && pollModal) {
    closePollModalBtn.addEventListener('click', () => { pollModal.style.display = 'none'; });
    pollModal.addEventListener('click', (e) => {
      if (e.target === pollModal) pollModal.style.display = 'none';
    });
  }
  if (addPollOptionBtn && pollOptionsInputs) {
    addPollOptionBtn.addEventListener('click', () => {
      const count = pollOptionsInputs.querySelectorAll('.poll-opt-field').length;
      if (count >= 6) {
        showToast('En fazla 6 seçenek ekleyebilirsiniz.');
        return;
      }
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'feature-input poll-opt-field';
      inp.placeholder = `${count + 1}. Seçenek`;
      inp.maxLength = 100;
      pollOptionsInputs.appendChild(inp);
      inp.focus();
    });
  }
  if (createPollSubmitBtn) {
    createPollSubmitBtn.addEventListener('click', () => {
      if (!activeChat.id) {
        showToast('Önce bir sunucu veya sohbet seçin.');
        return;
      }
      const q = pollQuestionInput ? pollQuestionInput.value.trim() : '';
      const opts = Array.from(document.querySelectorAll('.poll-opt-field'))
        .map(el => el.value.trim())
        .filter(Boolean);
      if (!q) {
        showToast('Lütfen anket sorusu yazın.');
        return;
      }
      if (opts.length < 2) {
        showToast('En az 2 seçenek girmelisiniz.');
        return;
      }
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          action: 'create_poll',
          room_id: activeChat.id,
          question: q,
          options: opts,
          multi: !!(pollMultiCheck && pollMultiCheck.checked)
        }));
      }
      if (pollModal) pollModal.style.display = 'none';
    });
  }

  // Mini Games Modal (Tab Picker + Open / 2-Player Challenge Picker)
  const openGameModalBtn = document.getElementById('open-game-modal-btn');
  const gameOpponentSection = document.getElementById('game-opponent-section');
  const gameOpponentListEl = document.getElementById('game-opponent-list');
  const gameTypeTabsEl = document.getElementById('game-type-tabs');
  let selectedGameOpponent = '';

  const switchGameTypeTab = (tabKey = 'xox') => {
    const valid = ['xox', 'rps', 'word'].includes(tabKey) ? tabKey : 'xox';
    if (gameTypeTabsEl) {
      gameTypeTabsEl.querySelectorAll('[data-game-tab]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.gameTab === valid);
      });
    }
    ['xox', 'rps', 'word'].forEach(k => {
      const pane = document.getElementById(`game-panel-${k}`);
      if (pane) pane.style.display = k === valid ? 'flex' : 'none';
    });
  };

  if (gameTypeTabsEl) {
    gameTypeTabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-game-tab]');
      if (!btn) return;
      switchGameTypeTab(btn.dataset.gameTab);
    });
  }

  const renderGameOpponents = (candidates, preserveSelection = false) => {
    if (!gameOpponentListEl) return;
    gameOpponentListEl.innerHTML = '';

    if (!preserveSelection) {
      const firstOnline = candidates.find(c => c.online);
      selectedGameOpponent = firstOnline ? firstOnline.handle : '';
    } else if (
      selectedGameOpponent &&
      !candidates.some(c => c.handle.toLowerCase() === selectedGameOpponent.toLowerCase())
    ) {
      selectedGameOpponent = '';
    }

    const openChip = document.createElement('button');
    openChip.type = 'button';
    openChip.className = `game-opponent-chip ${selectedGameOpponent === '' ? 'selected' : ''}`;
    openChip.innerHTML = '<span>🌐 Herkese Açık (İsteyen Katılsın)</span>';
    openChip.addEventListener('click', () => {
      selectedGameOpponent = '';
      renderGameOpponents(candidates, true);
    });
    gameOpponentListEl.appendChild(openChip);

    candidates.forEach(c => {
      const chip = document.createElement('button');
      chip.type = 'button';
      const isSel = selectedGameOpponent && c.handle.toLowerCase() === selectedGameOpponent.toLowerCase();
      chip.className = `game-opponent-chip ${isSel ? 'selected' : ''}`;
      chip.innerHTML = `
        <span class="game-opponent-dot ${c.online ? 'online' : ''}"></span>
        <span>${escapeHtml(c.username || c.handle.split('#')[0])}</span>
      `;
      chip.title = c.handle;
      chip.addEventListener('click', () => {
        selectedGameOpponent = c.handle;
        renderGameOpponents(candidates, true);
      });
      gameOpponentListEl.appendChild(chip);
    });
  };

  window.openQuickGamesModal = async () => {
    if (toolsMenu) toolsMenu.style.display = 'none';
    if (!activeChat.id) {
      showToast('Önce bir sunucu, grup veya sohbet seçin.');
      return;
    }
    switchGameTypeTab('xox');
    if (activeChat.isDirect) {
      selectedGameOpponent = activeChat.recipient || '';
      if (gameOpponentSection) gameOpponentSection.style.display = 'none';
      if (gamesModal) gamesModal.style.display = 'flex';
      return;
    }

    selectedGameOpponent = '';
    if (gameOpponentSection) gameOpponentSection.style.display = 'block';
    if (gameOpponentListEl) gameOpponentListEl.innerHTML = '<div class="game-opponent-empty">Üyeler yükleniyor...</div>';
    if (gamesModal) gamesModal.style.display = 'flex';

    const roomIdForMembers = activeChat.parentRoomId || activeChat.id;
    const myLow = (currentUser.handle || '').toLowerCase();
    const seen = new Set();
    const candidates = [];
    const pushCand = (h, uname, online) => {
      const clean = (h || '').trim();
      if (!clean || clean.toLowerCase() === myLow || seen.has(clean.toLowerCase())) return;
      seen.add(clean.toLowerCase());
      candidates.push({ handle: clean, username: uname || clean.split('#')[0], online: !!online });
    };

    try {
      const res = await fetch(`/api/rooms/${encodeURIComponent(roomIdForMembers)}/settings?handle=${encodeURIComponent(currentUser.handle || '')}`);
      const st = await res.json();
      if (st && st.ok && Array.isArray(st.members)) {
        st.members.forEach(m => pushCand(m.handle, m.username, m.online));
      }
    } catch (e) {}

    renderGameOpponents(candidates, false);
  };

  if (openGameModalBtn && gamesModal) {
    openGameModalBtn.addEventListener('click', window.openQuickGamesModal);
  }
  if (closeGamesModalBtn && gamesModal) {
    closeGamesModalBtn.addEventListener('click', () => { gamesModal.style.display = 'none'; });
    gamesModal.addEventListener('click', (e) => {
      if (e.target === gamesModal) gamesModal.style.display = 'none';
    });
  }
  const launchGame = (gameType, extraPayload = {}) => {
    if (!activeChat.id) {
      showToast('Önce bir sunucu veya sohbet seçin.');
      return;
    }
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      showToast('Sunucuya bağlı değilsiniz.');
      return;
    }
    socket.send(JSON.stringify({
      action: 'create_game',
      room_id: activeChat.id,
      game_type: gameType,
      opponent: selectedGameOpponent || '',
      ...extraPayload
    }));
    if (gamesModal) gamesModal.style.display = 'none';
  };
  if (startXoxBtn) startXoxBtn.addEventListener('click', () => launchGame('xox'));
  if (startRpsBtn) startRpsBtn.addEventListener('click', () => launchGame('rps'));
  if (startWordRandomBtn) startWordRandomBtn.addEventListener('click', () => launchGame('word', { mode: 'random' }));
  if (startWordCustomBtn) {
    startWordCustomBtn.addEventListener('click', () => {
      const w = customWordInput ? customWordInput.value.trim() : '';
      const h = customHintInput ? customHintInput.value.trim() : '';
      if (w.replace(/\s+/g, '').length < 2) {
        showToast('En az 2 harfli bir kelime yazın.');
        return;
      }
      launchGame('word', { mode: 'custom', word: w, hint: h });
      if (customWordInput) customWordInput.value = '';
      if (customHintInput) customHintInput.value = '';
    });
  }

  // Watch Together Panel (Çoklu Yayın & Yayıncı Kontrolü)
  const openWatchMenuBtn = document.getElementById('open-watch-menu-btn');
  const shareLocationBtn = document.getElementById('share-location-btn');
  if (shareLocationBtn) {
    shareLocationBtn.addEventListener('click', shareCurrentLocation);
  }

  const toggleWatchPanel = () => {
    if (!watchTogetherPanel) return;
    const isVisible = watchTogetherPanel.style.display === 'flex';
    watchTogetherPanel.style.display = isVisible ? 'none' : 'flex';
    if (!isVisible) {
      renderWatchStreamsBar();
      updateWatchControlsVisibility();
    }
  };
  if (watchTogetherBtn) watchTogetherBtn.addEventListener('click', toggleWatchPanel);
  if (openWatchMenuBtn) {
    openWatchMenuBtn.addEventListener('click', () => {
      if (toolsMenu) toolsMenu.style.display = 'none';
      if (watchTogetherPanel) watchTogetherPanel.style.display = 'flex';
      watchComposeMode = true;
      updateWatchControlsVisibility();
      if (watchUrlInput) watchUrlInput.focus();
    });
  }
  const enterComposeStreamMode = () => {
    watchComposeMode = true;
    renderWatchStreamsBar();
    updateWatchControlsVisibility();
    if (watchUrlInput) {
      const own = getOwnWatchStream();
      watchUrlInput.value = (own && own.url) || '';
      watchUrlInput.focus();
    }
  };
  if (watchNewStreamBtn) watchNewStreamBtn.addEventListener('click', enterComposeStreamMode);
  if (watchViewerOwnBtn) watchViewerOwnBtn.addEventListener('click', enterComposeStreamMode);

  if (watchViewerResyncBtn) {
    watchViewerResyncBtn.addEventListener('click', () => {
      const s = getSelectedWatchStream();
      if (!s) return;
      const targetT = computeLiveStreamTime(s);
      isApplyingRemoteWatch = true;
      if (ytPlayer && typeof ytPlayer.seekTo === 'function') {
        ytPlayer.seekTo(targetT, true);
        if (s.playing) ytPlayer.playVideo();
        else ytPlayer.pauseVideo();
      }
      const directVid = document.getElementById('watch-direct-video');
      if (directVid && directVid.style.display !== 'none') {
        directVid.currentTime = targetT;
        if (s.playing) directVid.play().catch(() => {});
        else directVid.pause();
      }
      setTimeout(() => { isApplyingRemoteWatch = false; }, 900);
      showToast('Yayıncının saniyesine eşitlendi! 🔄');
    });
  }

  if (watchViewerMuteBtn) {
    watchViewerMuteBtn.addEventListener('click', () => {
      let mutedNow = false;
      if (ytPlayer && typeof ytPlayer.isMuted === 'function') {
        if (ytPlayer.isMuted()) {
          ytPlayer.unMute();
          mutedNow = false;
        } else {
          ytPlayer.mute();
          mutedNow = true;
        }
      }
      const directVid = document.getElementById('watch-direct-video');
      if (directVid && directVid.style.display !== 'none') {
        directVid.muted = !directVid.muted;
        mutedNow = directVid.muted;
      }
      watchViewerMuteBtn.innerHTML = mutedNow
        ? '<i class="fa-solid fa-volume-xmark"></i> Sessiz'
        : '<i class="fa-solid fa-volume-high"></i> Ses';
    });
  }

  if (watchMinimizeBtn && watchTogetherPanel) {
    watchMinimizeBtn.addEventListener('click', () => {
      watchTogetherPanel.style.display = 'none';
    });
  }
  if (watchExpandBtn && watchTogetherPanel) {
    watchExpandBtn.addEventListener('click', () => {
      watchTogetherPanel.classList.toggle('expanded');
    });
  }
  if (watchCloseAllBtn) {
    watchCloseAllBtn.addEventListener('click', () => {
      if (!isSelectedStreamHost()) {
        showToast('Bu yayını sadece yayını açan kişi kapatabilir!');
        return;
      }
      sendWatchSync('close');
    });
  }
  if (watchLoadBtn && watchUrlInput) {
    const loadWatchUrl = () => {
      const url = watchUrlInput.value.trim();
      if (!url) {
        showToast('Lütfen bir YouTube veya video linki yapıştırın.');
        return;
      }
      const vidId = extractYouTubeId(url);
      if (!vidId && !/^https?:\/\/.+/i.test(url)) {
        showToast('Geçerli bir YouTube linki veya video URL girin.');
        return;
      }
      watchComposeMode = false;
      currentWatchVideoId = vidId;
      sendWatchSync('load', { video_id: vidId, url: url, current_time: 0, playing: true });
    };
    watchLoadBtn.addEventListener('click', loadWatchUrl);
    watchUrlInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); loadWatchUrl(); }
    });
  }
  if (watchPlayPauseBtn) {
    watchPlayPauseBtn.addEventListener('click', () => {
      if (!isSelectedStreamHost()) {
        showToast('Bu yayını sadece yayını açan kişi kontrol edebilir!');
        return;
      }
      const playing = isWatchCurrentlyPlaying();
      const t = getWatchCurrentTime();
      if (playing) {
        if (ytPlayer && ytPlayer.pauseVideo) ytPlayer.pauseVideo();
        sendWatchSync('pause', { current_time: t, playing: false });
      } else {
        if (ytPlayer && ytPlayer.playVideo) ytPlayer.playVideo();
        sendWatchSync('play', { current_time: t, playing: true });
      }
    });
  }
  if (watchBack10Btn) {
    watchBack10Btn.addEventListener('click', () => {
      if (!isSelectedStreamHost()) {
        showToast('Bu yayını sadece yayını açan kişi kontrol edebilir!');
        return;
      }
      const nextT = Math.max(0, getWatchCurrentTime() - 10);
      if (ytPlayer && ytPlayer.seekTo) ytPlayer.seekTo(nextT, true);
      const directVid = document.getElementById('watch-direct-video');
      if (directVid && directVid.style.display !== 'none') directVid.currentTime = nextT;
      sendWatchSync('seek', { current_time: nextT, playing: isWatchCurrentlyPlaying() });
    });
  }
  if (watchFwd10Btn) {
    watchFwd10Btn.addEventListener('click', () => {
      if (!isSelectedStreamHost()) {
        showToast('Bu yayını sadece yayını açan kişi kontrol edebilir!');
        return;
      }
      const nextT = getWatchCurrentTime() + 10;
      if (ytPlayer && ytPlayer.seekTo) ytPlayer.seekTo(nextT, true);
      const directVid = document.getElementById('watch-direct-video');
      if (directVid && directVid.style.display !== 'none') directVid.currentTime = nextT;
      sendWatchSync('seek', { current_time: nextT, playing: isWatchCurrentlyPlaying() });
    });
  }
  if (watchSyncNowBtn) {
    watchSyncNowBtn.addEventListener('click', () => {
      if (!isSelectedStreamHost()) {
        showToast('Bu yayını sadece yayını açan kişi kontrol edebilir!');
        return;
      }
      sendWatchSync('seek', { current_time: getWatchCurrentTime(), playing: isWatchCurrentlyPlaying() });
      showToast('Tüm izleyiciler senin saniyene eşitlendi 🔄');
    });
  }

  const directVidEl = document.getElementById('watch-direct-video');
  if (directVidEl) {
    directVidEl.addEventListener('play', () => {
      if (!isApplyingRemoteWatch && isSelectedStreamHost()) sendWatchSync('play', { current_time: directVidEl.currentTime, playing: true });
    });
    directVidEl.addEventListener('pause', () => {
      if (!isApplyingRemoteWatch && isSelectedStreamHost()) sendWatchSync('pause', { current_time: directVidEl.currentTime, playing: false });
    });
    directVidEl.addEventListener('seeked', () => {
      if (!isApplyingRemoteWatch && isSelectedStreamHost()) sendWatchSync('seek', { current_time: directVidEl.currentTime, playing: !directVidEl.paused });
    });
  }

  if (attachBtn && fileInput) {
    attachBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) handleFileUpload(file);
      fileInput.value = '';
    });
  }

  if (voiceBtn) {
    voiceBtn.addEventListener('click', async () => {
      if (recordingBar && recordingBar.style.display === 'flex') return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);
        audioChunks = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunks.push(e.data);
        };

        mediaRecorder.start();
        if (recordingBar) recordingBar.style.display = 'flex';
        let sec = 0;
        if (recTimer) recTimer.textContent = '00:00';
        recTimerInterval = setInterval(() => {
          sec++;
          const m = String(Math.floor(sec / 60)).padStart(2, '0');
          const s = String(sec % 60).padStart(2, '0');
          if (recTimer) recTimer.textContent = `${m}:${s}`;
        }, 1000);
      } catch (err) {
        showToast('Mikrofon erişimi reddedildi.');
      }
    });
  }

  if (cancelRecBtn) {
    cancelRecBtn.addEventListener('click', () => {
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
        mediaRecorder.stream.getTracks().forEach(t => t.stop());
      }
      clearInterval(recTimerInterval);
      if (recordingBar) recordingBar.style.display = 'none';
      audioChunks = [];
    });
  }

  if (sendRecBtn) {
    sendRecBtn.addEventListener('click', () => {
      if (!mediaRecorder || mediaRecorder.state === 'inactive') return;
      clearInterval(recTimerInterval);
      mediaRecorder.onstop = async () => {
        mediaRecorder.stream.getTracks().forEach(t => t.stop());
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        const audioFile = new File([audioBlob], `voice_${Date.now()}.webm`, { type: 'audio/webm' });
        await handleFileUpload(audioFile);
      };
      mediaRecorder.stop();
      if (recordingBar) recordingBar.style.display = 'none';
    });
  }

  // Unified Emoji, GIF, Sticker & Favorites Picker
  const openGifMenuBtn = document.getElementById('open-gif-menu-btn');
  const closeMediaPickerBtn = document.getElementById('close-media-picker-btn');
  const mediaPickerTabsEl = document.getElementById('media-picker-tabs');
  const customStickerInput = document.getElementById('custom-sticker-input');
  const stickerFilterPills = document.getElementById('sticker-filter-pills');
  const favFilterPills = document.getElementById('fav-filter-pills');

  const openUnifiedMediaPicker = (targetTab = null, toggleIfOpen = false) => {
    if (!emojiPicker) return;
    if (toolsMenu) toolsMenu.style.display = 'none';
    const isVis = emojiPicker.style.display === 'flex';
    if (isVis && toggleIfOpen && (!targetTab || targetTab === activeMediaPickerTab)) {
      emojiPicker.style.display = 'none';
      return;
    }
    emojiPicker.style.display = 'flex';
    switchMediaPickerTab(targetTab || activeMediaPickerTab || 'emoji');
  };

  if (emojiBtn && emojiPicker) {
    emojiBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openUnifiedMediaPicker(null, true);
    });
    document.addEventListener('click', (e) => {
      if (
        !emojiPicker.contains(e.target) &&
        !emojiBtn.contains(e.target) &&
        !(openGifMenuBtn && openGifMenuBtn.contains(e.target))
      ) {
        emojiPicker.style.display = 'none';
      }
    });
  }
  if (openGifMenuBtn) {
    openGifMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openUnifiedMediaPicker('gif', false);
    });
  }
  if (closeMediaPickerBtn && emojiPicker) {
    closeMediaPickerBtn.addEventListener('click', () => { emojiPicker.style.display = 'none'; });
  }
  if (mediaPickerTabsEl) {
    mediaPickerTabsEl.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-media-tab]');
      if (!tabBtn) return;
      switchMediaPickerTab(tabBtn.dataset.mediaTab);
    });
  }
  if (customStickerInput) {
    customStickerInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      customStickerInput.value = '';
      if (file) await handleCustomStickerUpload(file);
    });
  }
  if (stickerFilterPills) {
    stickerFilterPills.addEventListener('click', (e) => {
      const pill = e.target.closest('[data-sticker-filter]');
      if (!pill) return;
      stickerFilterPills.querySelectorAll('.picker-filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      stickerFilterMode = pill.dataset.stickerFilter || 'all';
      renderStickersGrid();
    });
  }
  if (favFilterPills) {
    favFilterPills.addEventListener('click', (e) => {
      const pill = e.target.closest('[data-fav-filter]');
      if (!pill) return;
      favFilterPills.querySelectorAll('.picker-filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      favFilterMode = pill.dataset.favFilter || 'all';
      renderFavoritesMediaGrid();
    });
  }
  if (gifCatChips) {
    gifCatChips.addEventListener('click', (e) => {
      const btn = e.target.closest('.gif-cat-btn');
      if (!btn) return;
      document.querySelectorAll('.gif-cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeGifCategory = btn.dataset.gifCat || 'populer';
      if (gifSearchInput) gifSearchInput.value = '';
      fetchAndRenderGifs('', activeGifCategory);
    });
  }
  if (gifSearchInput) {
    gifSearchInput.addEventListener('input', () => {
      clearTimeout(gifSearchTimer);
      gifSearchTimer = setTimeout(() => {
        fetchAndRenderGifs(gifSearchInput.value.trim(), activeGifCategory);
      }, 250);
    });
  }
  // Friends Modal Listeners
  if (railFriendsBtn && friendsModal) {
    railFriendsBtn.addEventListener('click', () => {
      loadFriends();
      loadRoomInvites();
      friendsModal.style.display = 'flex';
      setTimeout(() => { if (friendHandleInput) friendHandleInput.focus(); }, 60);
    });
  }
  if (closeFriendsModalBtn && friendsModal) {
    closeFriendsModalBtn.addEventListener('click', () => { friendsModal.style.display = 'none'; });
    friendsModal.addEventListener('click', (e) => {
      if (e.target === friendsModal) friendsModal.style.display = 'none';
    });
  }
  if (sendFriendReqBtn && friendHandleInput) {
    sendFriendReqBtn.addEventListener('click', () => sendFriendRequest(friendHandleInput.value));
    friendHandleInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        sendFriendRequest(friendHandleInput.value);
      }
    });
  }

  const openFileMenuBtn = document.getElementById('open-file-menu-btn');
  if (openFileMenuBtn && fileInput) {
    openFileMenuBtn.addEventListener('click', () => {
      if (toolsMenu) toolsMenu.style.display = 'none';
      fileInput.click();
    });
  }

  // Voice Channel Listeners
  if (voiceJoinBtn) voiceJoinBtn.addEventListener('click', () => joinVoiceChannel());
  if (voiceLeaveBtn) voiceLeaveBtn.addEventListener('click', leaveVoiceChannel);
  if (voiceMuteBtn) voiceMuteBtn.addEventListener('click', toggleVoiceMute);
  if (voiceDeafenBtn) voiceDeafenBtn.addEventListener('click', toggleVoiceDeafen);
  if (headerVoiceBtn) {
    headerVoiceBtn.addEventListener('click', () => {
      const targetRid = activeChat.isDirect ? currentVoiceRoomId : activeChat.id;
      if (!targetRid) {
        showToast('Sesli kanala katılmak için önce bir sunucu veya sesli oda seçin.');
        return;
      }
      if (currentVoiceRoomId === targetRid) {
        leaveVoiceChannel();
      } else {
        joinVoiceChannel(targetRid);
      }
    });
  }

  // Custom Invite-Only Rooms Wizard
  let createRoomStep = 'choice';
  let pendingRoomAvatarFile = null;
  let pendingRoomAvatarPreviewUrl = '';
  const pendingRoomInviteHandles = new Map();

  const stepDetailsEl = document.getElementById('create-step-details');
  const stepPhotoEl = document.getElementById('create-step-photo');
  const stepInviteEl = document.getElementById('create-step-invite');
  const stepToPhotoBtn = document.getElementById('create-step-to-photo-btn');
  const photoContinueBtn = document.getElementById('create-photo-continue-btn');
  const photoSkipBtn = document.getElementById('create-photo-skip-btn');
  const inviteSkipBtn = document.getElementById('create-invite-skip-btn');
  const photoPreviewEl = document.getElementById('create-room-avatar-preview');
  const photoTitleEl = document.getElementById('create-photo-title');
  const photoInputEl = document.getElementById('create-room-avatar-input');
  const photoRemoveBtn = document.getElementById('create-room-avatar-remove-btn');
  const inviteHandleInput = document.getElementById('create-invite-handle-input');
  const inviteAddBtn = document.getElementById('create-invite-add-btn');
  const inviteChipsEl = document.getElementById('create-invite-selected-chips');
  const inviteCandidatesEl = document.getElementById('create-invite-candidates');

  const clearPendingRoomPhoto = () => {
    if (pendingRoomAvatarPreviewUrl) {
      try { URL.revokeObjectURL(pendingRoomAvatarPreviewUrl); } catch {}
      pendingRoomAvatarPreviewUrl = '';
    }
    pendingRoomAvatarFile = null;
    if (photoInputEl) photoInputEl.value = '';
    renderCreatePhotoPreview();
  };

  const renderCreatePhotoPreview = () => {
    if (photoPreviewEl) {
      if (pendingRoomAvatarPreviewUrl) {
        photoPreviewEl.innerHTML = `<img src="${pendingRoomAvatarPreviewUrl}" alt="">`;
      } else {
        photoPreviewEl.innerHTML = createRoomKind === 'group'
          ? '<i class="fa-solid fa-user-group"></i>'
          : '<i class="fa-solid fa-server"></i>';
      }
    }
    if (photoRemoveBtn) {
      photoRemoveBtn.style.display = pendingRoomAvatarFile ? 'inline-flex' : 'none';
    }
    if (photoContinueBtn) {
      photoContinueBtn.disabled = !pendingRoomAvatarFile;
      photoContinueBtn.title = pendingRoomAvatarFile
        ? ''
        : 'Devam etmek için profil fotoğrafı seçin veya Geç butonunu kullanın';
    }
  };

  const updateCreateSubmitButtonLabel = () => {
    const submitLabel = createRoomSubmitBtn && createRoomSubmitBtn.querySelector('span');
    if (!submitLabel) return;
    const baseText = createRoomKind === 'group' ? 'Grubu oluştur' : 'Sunucuyu oluştur';
    const count = pendingRoomInviteHandles.size;
    submitLabel.textContent = count > 0 ? `${baseText} (${count} davet)` : baseText;
  };

  const renderCreateInviteUI = () => {
    if (inviteChipsEl) {
      inviteChipsEl.innerHTML = '';
      pendingRoomInviteHandles.forEach((info, lowKey) => {
        const chip = document.createElement('span');
        chip.className = 'create-invite-chip';
        chip.innerHTML = `<span>${escapeHtml(info.handle)}</span><button type="button" aria-label="Kaldır"><i class="fa-solid fa-xmark"></i></button>`;
        chip.querySelector('button').addEventListener('click', () => {
          pendingRoomInviteHandles.delete(lowKey);
          renderCreateInviteUI();
        });
        inviteChipsEl.appendChild(chip);
      });
    }

    if (inviteCandidatesEl) {
      inviteCandidatesEl.innerHTML = '';
      const seen = new Set();
      const candidates = [];
      (friendsState.friends || []).forEach(f => {
        if (f.handle && !seen.has(f.handle.toLowerCase()) && f.handle.toLowerCase() !== currentUser.handle.toLowerCase()) {
          seen.add(f.handle.toLowerCase());
          candidates.push({ handle: f.handle, username: f.handle.split('#')[0], color: f.color, avatar_url: f.avatar_url });
        }
      });
      if (candidates.length === 0) {
        inviteCandidatesEl.innerHTML = '<div class="friends-empty">Listede ekli arkadaşın yok. Yukarıdan ID yazarak davet edebilir ya da sağ alttan Geç diyebilirsin.</div>';
      } else {
        candidates.forEach(c => {
          const lowKey = c.handle.toLowerCase();
          const isSelected = pendingRoomInviteHandles.has(lowKey);
          const row = document.createElement('div');
          row.className = `create-invite-row ${isSelected ? 'selected' : ''}`;
          row.innerHTML = `
            <div class="avatar sm create-inv-av"></div>
            <div class="create-invite-row-info">
              <strong>${escapeHtml(c.username)}</strong>
              <small>${escapeHtml(c.handle)}</small>
            </div>
            <span class="create-invite-check"><i class="fa-solid fa-check"></i></span>
          `;
          setAvatarElement(row.querySelector('.create-inv-av'), c.username, c.color, c.avatar_url);
          row.addEventListener('click', () => {
            if (pendingRoomInviteHandles.has(lowKey)) {
              pendingRoomInviteHandles.delete(lowKey);
            } else {
              pendingRoomInviteHandles.set(lowKey, { handle: c.handle, username: c.username });
            }
            renderCreateInviteUI();
          });
          inviteCandidatesEl.appendChild(row);
        });
      }
    }

    updateCreateSubmitButtonLabel();
  };

  const setCreateRoomStep = (step) => {
    createRoomStep = step;
    const inChoice = step === 'choice';
    if (createRoomChoice) createRoomChoice.style.display = inChoice ? 'grid' : 'none';
    if (createRoomForm) createRoomForm.style.display = inChoice ? 'none' : 'block';
    if (createRoomBackBtn) createRoomBackBtn.style.display = inChoice ? 'none' : 'inline-flex';
    if (stepDetailsEl) stepDetailsEl.style.display = step === 'details' ? 'block' : 'none';
    if (stepPhotoEl) stepPhotoEl.style.display = step === 'photo' ? 'block' : 'none';
    if (stepInviteEl) stepInviteEl.style.display = step === 'invite' ? 'block' : 'none';

    const order = ['details', 'photo', 'invite'];
    const currentIdx = order.indexOf(step);
    document.querySelectorAll('#create-room-steps .create-step-pill').forEach((pill) => {
      const idx = order.indexOf(pill.dataset.step || '');
      pill.classList.toggle('active', idx === currentIdx);
      pill.classList.toggle('done', currentIdx > -1 && idx > -1 && idx < currentIdx);
    });

    if (inChoice) {
      if (createRoomHeading) createRoomHeading.innerHTML = '<i class="fa-solid fa-plus"></i> Ne oluşturmak istersin?';
      return;
    }

    const isServer = createRoomKind === 'server';
    if (createRoomHeading) {
      createRoomHeading.innerHTML = isServer
        ? '<i class="fa-solid fa-server"></i> Sunucu kur'
        : '<i class="fa-solid fa-user-group"></i> Grup kur';
    }
    if (step === 'photo') {
      if (photoTitleEl) {
        photoTitleEl.textContent = isServer ? 'Sunucu Profil Fotoğrafı Ekle' : 'Grup Profil Fotoğrafı Ekle';
      }
      renderCreatePhotoPreview();
    } else if (step === 'invite') {
      renderCreateInviteUI();
      setTimeout(() => { if (inviteHandleInput) inviteHandleInput.focus(); }, 60);
    } else if (step === 'details') {
      setTimeout(() => { if (newRoomName) newRoomName.focus(); }, 60);
    }
  };

  const resetCreateRoomModal = () => {
    if (newRoomName) newRoomName.value = '';
    if (newRoomDesc) newRoomDesc.value = '';
    if (inviteHandleInput) inviteHandleInput.value = '';
    pendingRoomInviteHandles.clear();
    clearPendingRoomPhoto();
    document.querySelectorAll('#create-room-bots-grid input[data-create-bot]').forEach(cb => {
      cb.checked = cb.dataset.createBot === 'welcome';
    });
    createRoomKind = 'server';
    selectedCreateRoomIcon = 'fa-server';
    setCreateRoomStep('choice');
  };

  if (railAddRoomBtn && createRoomModal) {
    railAddRoomBtn.addEventListener('click', () => {
      resetCreateRoomModal();
      createRoomModal.style.display = 'flex';
    });
  }

  const openCreateRoomForm = (kind) => {
    createRoomKind = kind === 'group' ? 'group' : 'server';
    const isServer = createRoomKind === 'server';
    selectedCreateRoomIcon = isServer ? 'fa-server' : 'fa-user-group';
    if (createRoomKindTitle) createRoomKindTitle.textContent = isServer ? 'Yeni sunucu' : 'Yeni grup sohbeti';
    if (createRoomKindDescription) createRoomKindDescription.textContent = isServer ? 'Odaları ve botları şimdi veya daha sonra ekleyebilirsin.' : 'Arkadaşlarınla tek bir özel grup sohbeti kurabilirsin.';
    if (createRoomKindIcon) createRoomKindIcon.innerHTML = isServer ? '<i class="fa-solid fa-server"></i>' : '<i class="fa-solid fa-user-group"></i>';
    if (createRoomNameLabel) createRoomNameLabel.textContent = isServer ? 'Sunucu adı' : 'Grup adı';
    if (newRoomName) newRoomName.placeholder = isServer ? 'Örn: Oyun ekibim' : 'Örn: Hafta sonu planı';
    if (createRoomServerOptions) createRoomServerOptions.style.display = isServer ? 'block' : 'none';
    if (createRoomDescGroup) createRoomDescGroup.style.display = isServer ? 'block' : 'none';
    renderCreatePhotoPreview();
    updateCreateSubmitButtonLabel();
    setCreateRoomStep('details');
  };

  const createServerChoice = document.getElementById('create-server-choice');
  const createGroupChoice = document.getElementById('create-group-choice');
  if (createServerChoice) createServerChoice.addEventListener('click', () => openCreateRoomForm('server'));
  if (createGroupChoice) createGroupChoice.addEventListener('click', () => openCreateRoomForm('group'));
  document.addEventListener('click', (e) => {
    const createButton = e.target.closest('[data-create-room-kind]');
    if (!createButton) return;
    e.preventDefault();
    resetCreateRoomModal();
    if (createRoomModal) createRoomModal.style.display = 'flex';
    openCreateRoomForm(createButton.dataset.createRoomKind);
  });

  if (createRoomBackBtn) {
    createRoomBackBtn.addEventListener('click', () => {
      if (createRoomStep === 'invite') setCreateRoomStep('photo');
      else if (createRoomStep === 'photo') setCreateRoomStep('details');
      else setCreateRoomStep('choice');
    });
  }

  if (closeCreateRoomBtn && createRoomModal) {
    closeCreateRoomBtn.addEventListener('click', () => { createRoomModal.style.display = 'none'; });
    createRoomModal.addEventListener('click', (e) => {
      if (e.target === createRoomModal) createRoomModal.style.display = 'none';
    });
  }

  if (stepToPhotoBtn) {
    stepToPhotoBtn.addEventListener('click', () => {
      const rName = newRoomName ? newRoomName.value.trim() : '';
      if (rName.length < 2) {
        showToast(`${createRoomKind === 'group' ? 'Grup' : 'Sunucu'} adı en az 2 karakter olmalıdır.`);
        if (newRoomName) newRoomName.focus();
        return;
      }
      setCreateRoomStep('photo');
    });
  }

  if (photoInputEl) {
    photoInputEl.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!String(file.type || '').startsWith('image/')) {
        showToast('Lütfen geçerli bir resim dosyası seçin.');
        photoInputEl.value = '';
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        showToast('Fotoğraf boyutu en fazla 5 MB olabilir.');
        photoInputEl.value = '';
        return;
      }
      if (pendingRoomAvatarPreviewUrl) {
        try { URL.revokeObjectURL(pendingRoomAvatarPreviewUrl); } catch {}
      }
      pendingRoomAvatarFile = file;
      pendingRoomAvatarPreviewUrl = URL.createObjectURL(file);
      renderCreatePhotoPreview();
    });
  }

  if (photoRemoveBtn) {
    photoRemoveBtn.addEventListener('click', () => {
      clearPendingRoomPhoto();
    });
  }

  if (photoContinueBtn) {
    photoContinueBtn.addEventListener('click', () => {
      if (!pendingRoomAvatarFile) {
        showToast('Profil fotoğrafı seçin veya yüklemek istemiyorsanız sağ alttaki Geç butonuna tıklayın.');
        return;
      }
      setCreateRoomStep('invite');
    });
  }

  if (photoSkipBtn) {
    photoSkipBtn.addEventListener('click', () => {
      clearPendingRoomPhoto();
      setCreateRoomStep('invite');
    });
  }

  const addManualInviteHandle = () => {
    const raw = inviteHandleInput ? inviteHandleInput.value.trim() : '';
    if (!raw || !raw.includes('#')) {
      showToast('Lütfen geçerli bir ID girin (ör: Ahmet#1234).');
      return;
    }
    if (raw.toLowerCase() === currentUser.handle.toLowerCase()) {
      showToast('Kendinizi davet listesine ekleyemezsiniz.');
      return;
    }
    pendingRoomInviteHandles.set(raw.toLowerCase(), { handle: raw, username: raw.split('#')[0] });
    if (inviteHandleInput) inviteHandleInput.value = '';
    renderCreateInviteUI();
  };

  if (inviteAddBtn) inviteAddBtn.addEventListener('click', addManualInviteHandle);
  if (inviteHandleInput) {
    inviteHandleInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addManualInviteHandle();
      }
    });
  }

  const submitCreateRoom = async (skipInvites = false) => {
    const rName = newRoomName ? newRoomName.value.trim() : '';
    const rDesc = newRoomDesc ? newRoomDesc.value.trim() : '';
    if (rName.length < 2) {
      showToast(`${createRoomKind === 'group' ? 'Grup' : 'Sunucu'} adı en az 2 karakter olmalıdır.`);
      setCreateRoomStep('details');
      return;
    }
    const initialBots = {};
    if (createRoomKind === 'server') {
      document.querySelectorAll('#create-room-bots-grid input[data-create-bot]').forEach(cb => {
        initialBots[cb.dataset.createBot] = !!cb.checked;
      });
    }

    if (createRoomSubmitBtn) createRoomSubmitBtn.disabled = true;
    if (inviteSkipBtn) inviteSkipBtn.disabled = true;
    try {
      let uploadedAvatarUrl = '';
      if (pendingRoomAvatarFile) {
        const fd = new FormData();
        fd.append('file', pendingRoomAvatarFile);
        const upRes = await fetch('/api/rooms/avatar', { method: 'POST', body: fd });
        const upData = await upRes.json();
        if (!upRes.ok || !upData.ok || !upData.avatar_url) {
          showToast(upData.error || 'Profil fotoğrafı yüklenemedi.');
          return;
        }
        uploadedAvatarUrl = upData.avatar_url;
      }

      const inviteHandles = skipInvites
        ? []
        : Array.from(pendingRoomInviteHandles.values()).map(item => item.handle);

      const res = await fetch('/api/rooms/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: rName,
          description: rDesc,
          icon: createRoomKind === 'group' ? 'fa-user-group' : 'fa-server',
          avatar_url: uploadedAvatarUrl,
          created_by: currentUser.handle,
          bots: initialBots,
          room_kind: createRoomKind,
          invite_handles: inviteHandles
        })
      });
      const data = await res.json();
      if (data.ok && data.room) {
        unlockedRoomIds.add(data.room.id);
        if (Array.isArray(data.rooms)) rooms = data.rooms;
        renderRoomsList();
        if (createRoomModal) createRoomModal.style.display = 'none';
        resetCreateRoomModal();

        const isGroup = createRoomKind === 'group' || data.room.room_kind === 'group';
        const invCount = Number(data.invited_count || 0);
        const invUrl = (!isGroup && data.room.invite_code)
          ? `${location.origin}/?join=${encodeURIComponent(data.room.id)}&code=${encodeURIComponent(data.room.invite_code)}`
          : '';
        if (invUrl && navigator.clipboard) {
          navigator.clipboard.writeText(invUrl).catch(() => {});
        }
        if (invCount > 0) {
          showToast(`"${data.room.name}" oluşturuldu ve ${invCount} kişiye davet gönderildi!`);
        } else if (invUrl) {
          showToast(`"${data.room.name}" sunucusu oluşturuldu! Davet linki kopyalandı.`);
        } else {
          showToast(`"${data.room.name}" ${isGroup ? 'grubu' : 'sunucusu'} oluşturuldu!`);
        }
        await switchChat(data.room.id, data.room.name, false);
      } else {
        showToast(data.error || 'Oluşturulamadı.');
      }
    } catch (e) {
      showToast('Oluşturulurken bağlantı hatası oluştu.');
    } finally {
      if (createRoomSubmitBtn) createRoomSubmitBtn.disabled = false;
      if (inviteSkipBtn) inviteSkipBtn.disabled = false;
    }
  };

  if (createRoomSubmitBtn) {
    createRoomSubmitBtn.addEventListener('click', () => submitCreateRoom(false));
  }
  if (inviteSkipBtn) {
    inviteSkipBtn.addEventListener('click', () => submitCreateRoom(true));
  }

  // Server Bots & Features Settings Modal
  let currentServerSettingsState = null;
  const switchSrvTab = (tabName) => {
    document.querySelectorAll('[data-srv-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.srvTab === tabName);
    });
    ['bots', 'channels', 'features', 'members'].forEach(p => {
      const pane = document.getElementById(`srv-pane-${p}`);
      if (pane) pane.style.display = p === tabName ? 'block' : 'none';
    });
  };
  document.querySelectorAll('[data-srv-tab]').forEach(btn => {
    btn.addEventListener('click', () => switchSrvTab(btn.dataset.srvTab));
  });

  const renderSrvChannelsList = (roomObj, subs, isOwner) => {
    const listEl = document.getElementById('srv-channels-list');
    const addBtn = document.getElementById('srv-add-subchannel-btn');
    if (addBtn) {
      addBtn.style.display = isOwner ? 'inline-flex' : 'none';
      addBtn.onclick = isOwner ? () => {
        if (typeof window.openSubchannelModal === 'function') {
          window.openSubchannelModal(roomObj.id);
        }
      } : null;
    }
    if (!listEl) return;
    listEl.innerHTML = '';
    const list = Array.isArray(subs) ? subs : [];
    if (list.length === 0) {
      listEl.innerHTML = `
        <div class="srv-channels-empty">
          <i class="fa-solid fa-layer-group"></i>
          <p>${isOwner ? 'Bu sunucuda henüz alt kanal yok. "Alt Kanal Ekle" ile sesli oda, anket odası, Netflix veya Facebook odası kurabilirsin.' : 'Bu sunucuya henüz alt kanal eklenmemiş.'}</p>
        </div>
      `;
      return;
    }
    list.forEach(sub => {
      const meta = getSubchannelTypeMeta(sub.channel_type);
      const row = document.createElement('div');
      row.className = 'srv-channel-row';
      row.innerHTML = `
        <span class="srv-channel-ico" style="background:${escapeHtml(meta.color)}">${renderRoomIconHtml(sub.channel_type === 'netflix' ? 'brand-netflix' : (sub.icon || meta.icon))}</span>
        <div class="srv-channel-info">
          <strong>${escapeHtml(sub.name)}</strong>
          <small>${escapeHtml(meta.label)}${sub.description ? ' • ' + escapeHtml(sub.description) : ''}</small>
        </div>
        <div class="srv-channel-acts">
          <button type="button" class="feature-btn-secondary srv-ch-open">Aç</button>
          ${isOwner ? `
            <button type="button" class="icon-btn srv-ch-edit" title="Düzenle"><i class="fa-solid fa-pen"></i></button>
            <button type="button" class="icon-btn srv-ch-del" title="Sil"><i class="fa-solid fa-trash"></i></button>
          ` : ''}
        </div>
      `;
      row.querySelector('.srv-ch-open').addEventListener('click', async () => {
        if (serverSettingsModal) serverSettingsModal.style.display = 'none';
        await switchChat(sub.id, sub.name, false);
        if (sub.channel_type === 'voice' && currentVoiceRoomId !== sub.id) {
          joinVoiceChannel(sub.id);
        }
      });
      if (isOwner) {
        row.querySelector('.srv-ch-edit').addEventListener('click', () => {
          if (typeof window.openSubchannelModal === 'function') {
            window.openSubchannelModal(roomObj.id, sub);
          }
        });
        row.querySelector('.srv-ch-del').addEventListener('click', () => {
          if (typeof window.deleteSubchannelById === 'function') {
            window.deleteSubchannelById(roomObj.id, sub);
          }
        });
      }
      listEl.appendChild(row);
    });
  };

  window.refreshServerChannelsTab = (parentRoomId, subchannels) => {
    if (!currentServerSettingsState || !currentServerSettingsState.room) return;
    if (currentServerSettingsState.room.id !== parentRoomId) return;
    currentServerSettingsState.subchannels = subchannels;
    renderSrvChannelsList(currentServerSettingsState.room, subchannels, !!currentServerSettingsState.is_owner);
  };

  const renderServerSettingsContent = (st) => {
    currentServerSettingsState = st;
    if (!st || !st.room) return;
    const isOwner = !!st.is_owner;
    const room = st.room;
    if (srvModalTitle) srvModalTitle.textContent = `${room.name} — Botlar & Özellikler`;
    const channelsTabBtn = document.getElementById('srv-tab-channels');
    if (channelsTabBtn) channelsTabBtn.style.display = room.room_kind === 'group' ? 'none' : '';
    renderSrvChannelsList(room, st.subchannels || room.subchannels || [], isOwner);

    const externalBotPanel = document.getElementById('external-bot-panel');
    const externalBotList = document.getElementById('external-bot-list');
    const externalBotAddBtn = document.getElementById('external-bot-add-btn');
    const externalBotName = document.getElementById('external-bot-name');
    const externalBotCommand = document.getElementById('external-bot-command');
    const externalBotWebhook = document.getElementById('external-bot-webhook');
    const externalBotReply = document.getElementById('external-bot-reply');
    const customBots = Array.isArray(st.custom_bots) ? st.custom_bots : [];
    if (externalBotPanel) externalBotPanel.style.display = isOwner ? '' : 'none';
    if (externalBotList) {
      externalBotList.innerHTML = customBots.length ? customBots.map(bot => `
        <div class="external-bot-row">
          <span class="external-bot-row-icon"><i class="fa-solid ${escapeHtml(bot.icon || 'fa-robot')}"></i></span>
          <span class="external-bot-row-info"><strong>${escapeHtml(bot.name)}</strong><small>${escapeHtml(bot.trigger_cmd)}${bot.has_webhook ? ' · webhook' : ' · sabit yanıt'}</small></span>
          ${isOwner ? `<button type="button" class="feature-btn-danger-outline external-bot-remove" data-custom-bot-remove="${escapeHtml(bot.id)}" title="Botu kaldır"><i class="fa-solid fa-trash"></i></button>` : ''}
        </div>`).join('') : '<div class="external-bot-empty">Henüz kendi özel botunu eklemedin.</div>';
      externalBotList.querySelectorAll('[data-custom-bot-remove]').forEach(button => button.addEventListener('click', async () => {
        button.disabled = true;
        try {
          const response = await fetch(`/api/rooms/${encodeURIComponent(room.id)}/bots/custom/${encodeURIComponent(button.dataset.customBotRemove)}?handle=${encodeURIComponent(currentUser.handle)}`, { method: 'DELETE' });
          const updated = await response.json();
          if (updated.ok) { renderServerSettingsContent(updated); showToast('Bot kaldırıldı.'); }
          else { button.disabled = false; showToast(updated.error || 'Bot kaldırılamadı.'); }
        } catch (err) { button.disabled = false; showToast('Bot kaldırılamadı.'); }
      }));
    }
    if (externalBotAddBtn) {
      externalBotAddBtn.style.display = isOwner ? '' : 'none';
      externalBotAddBtn.onclick = async () => {
        const name = externalBotName ? externalBotName.value.trim() : '';
        const command = externalBotCommand ? externalBotCommand.value.trim() : '';
        const webhookUrl = externalBotWebhook ? externalBotWebhook.value.trim() : '';
        const replyText = externalBotReply ? externalBotReply.value.trim() : '';
        if (name.length < 2 || !/^\/[a-z0-9_-]{1,24}$/i.test(command) || (!webhookUrl && !replyText)) {
          showToast('Bot adı, /komut ve webhook adresi veya yanıt metni gerekli.');
          return;
        }
        externalBotAddBtn.disabled = true;
        try {
          const response = await fetch(`/api/rooms/${encodeURIComponent(room.id)}/bots/custom`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ handle: currentUser.handle, name, trigger_cmd: command, webhook_url: webhookUrl, reply_text: replyText })
          });
          const updated = await response.json();
          if (updated.ok) {
            if (externalBotName) externalBotName.value = '';
            if (externalBotCommand) externalBotCommand.value = '';
            if (externalBotWebhook) externalBotWebhook.value = '';
            if (externalBotReply) externalBotReply.value = '';
            renderServerSettingsContent(updated);
            showToast(`${name} sunucuya eklendi.`);
          } else showToast(updated.error || 'Bot eklenemedi.');
        } catch (err) { showToast('Bot eklenirken bağlantı hatası oluştu.'); }
        finally { externalBotAddBtn.disabled = false; }
      };
    }

    if (srvBotsList) {
      srvBotsList.innerHTML = '';
      const catalog = Array.isArray(st.catalog) ? st.catalog : [];
      const botsMap = st.bots || {};
      catalog.forEach(bot => {
        const enabled = !!botsMap[bot.id];
        const card = document.createElement('div');
        card.className = `bot-card-item ${enabled ? 'enabled' : ''}`;
        const cmdsHtml = Array.isArray(bot.commands) && bot.commands.length
          ? `<div class="bot-cmds-row">${bot.commands.map(c => `<button type="button" class="bot-cmd-chip" data-bot-cmd="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}</div>`
          : '';
        card.innerHTML = `
          <div class="bot-card-top">
            <span class="bot-card-icon" style="background:${escapeHtml(bot.color || '#6366f1')}"><i class="fa-solid ${escapeHtml(bot.icon || 'fa-robot')}"></i></span>
            <div class="bot-card-meta">
              <strong>${escapeHtml(bot.name)}</strong>
              <small>${escapeHtml(bot.description)}</small>
            </div>
            <label class="bot-switch" title="${isOwner ? 'Botu Aç / Kapat' : 'Sadece sunucu kurucusu değiştirebilir'}">
              <input type="checkbox" data-bot-toggle="${escapeHtml(bot.id)}" ${enabled ? 'checked' : ''} ${isOwner ? '' : 'disabled'}>
              <span class="bot-slider"></span>
            </label>
          </div>
          ${cmdsHtml}
        `;
        const toggleInput = card.querySelector(`input[data-bot-toggle="${bot.id}"]`);
        if (toggleInput && isOwner) {
          toggleInput.addEventListener('change', async () => {
            const nextBots = { ...(currentServerSettingsState.bots || {}), [bot.id]: toggleInput.checked };
            try {
              const res = await fetch(`/api/rooms/${encodeURIComponent(room.id)}/settings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ handle: currentUser.handle, bots: nextBots })
              });
              const updated = await res.json();
              if (updated.ok) {
                renderServerSettingsContent(updated);
                showToast(`${bot.name} ${toggleInput.checked ? 'eklendi' : 'kaldırıldı'}.`);
              } else {
                toggleInput.checked = !toggleInput.checked;
                showToast(updated.error || 'Bot güncellenemedi.');
              }
            } catch (err) {
              toggleInput.checked = !toggleInput.checked;
              showToast('Bot ayarı kaydedilemedi.');
            }
          });
        }
        card.querySelectorAll('.bot-cmd-chip').forEach(chip => {
          chip.addEventListener('click', () => {
            if (messageInput) {
              messageInput.value = chip.dataset.botCmd + ' ';
              messageInput.focus();
            }
            if (serverSettingsModal) serverSettingsModal.style.display = 'none';
          });
        });
        srvBotsList.appendChild(card);
      });
    }

    if (srvNameInput) { srvNameInput.value = room.name || ''; srvNameInput.disabled = !isOwner; }
    if (srvDescInput) { srvDescInput.value = room.description || ''; srvDescInput.disabled = !isOwner; }
    if (srvWelcomeInput) { srvWelcomeInput.value = st.welcome_message || ''; srvWelcomeInput.disabled = !isOwner; }
    if (srvRulesInput) { srvRulesInput.value = st.rules || ''; srvRulesInput.disabled = !isOwner; }
    if (srvSlowmodeSelect) { srvSlowmodeSelect.value = String(st.slowmode_seconds || 0); srvSlowmodeSelect.disabled = !isOwner; }
    if (srvBannedWordsInput) { srvBannedWordsInput.value = st.banned_words || ''; srvBannedWordsInput.disabled = !isOwner; }
    if (srvInviteLinkInput) {
      srvInviteLinkInput.value = room.invite_code
        ? `${location.origin}/?join=${encodeURIComponent(room.id)}&code=${encodeURIComponent(room.invite_code)}`
        : '';
    }
    if (srvRegenInviteBtn) srvRegenInviteBtn.style.display = isOwner ? 'inline-flex' : 'none';
    if (srvSaveSettingsBtn) srvSaveSettingsBtn.style.display = isOwner ? 'flex' : 'none';

    if (srvMembersList) {
      srvMembersList.innerHTML = '';
      const members = Array.isArray(st.members) ? st.members : [];
      members.forEach(mem => {
        const mRow = document.createElement('div');
        mRow.className = 'srv-member-row';
        mRow.innerHTML = `
          <div class="avatar msg-sender-avatar" data-srv-av="1"></div>
          <div class="srv-member-info">
            <div class="srv-member-name">
              <span>${escapeHtml(mem.username)}</span>
              ${mem.is_owner ? '<span class="srv-owner-badge"><i class="fa-solid fa-crown"></i> Kurucu</span>' : ''}
            </div>
            <div class="srv-member-sub">
              ${mem.online ? 'Çevrimiçi' : 'Çevrimdışı'} • Sv.${mem.level || 1} (${mem.xp || 0} XP)
            </div>
          </div>
          ${(isOwner && !mem.is_owner) ? `<button type="button" class="feature-btn-danger-outline" data-kick-handle="${escapeHtml(mem.handle)}"><i class="fa-solid fa-user-xmark"></i> Çıkar</button>` : ''}
        `;
        const avEl = mRow.querySelector('[data-srv-av="1"]');
        if (avEl) setAvatarElement(avEl, mem.username, mem.color, mem.avatar_url);
        const kickBtn = mRow.querySelector('[data-kick-handle]');
        if (kickBtn) {
          kickBtn.addEventListener('click', async () => {
            if (!confirm(`${mem.username} sunucudan çıkarılsın mı?`)) return;
            try {
              const res = await fetch(`/api/rooms/${encodeURIComponent(room.id)}/kick`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ handle: currentUser.handle, target_handle: mem.handle })
              });
              const updated = await res.json();
              if (updated.ok) {
                renderServerSettingsContent(updated);
                showToast(`${mem.username} sunucudan çıkarıldı.`);
              } else {
                showToast(updated.error || 'Üye çıkarılamadı.');
              }
            } catch (err) {
              showToast('Üye çıkarılırken hata oluştu.');
            }
          });
        }
        srvMembersList.appendChild(mRow);
      });
    }
  };

  window.openServerSettingsModal = async (roomId) => {
    const targetId = roomId || activeChat.parentRoomId || activeChat.id;
    if (!targetId || activeChat.isDirect) return;
    try {
      const res = await fetch(`/api/rooms/${encodeURIComponent(targetId)}/settings?handle=${encodeURIComponent(currentUser.handle || '')}`);
      const st = await res.json();
      if (!st.ok) {
        showToast(st.error || 'Sunucu ayarları alınamadı.');
        return;
      }
      renderServerSettingsContent(st);
      switchSrvTab('bots');
      if (serverSettingsModal) serverSettingsModal.style.display = 'flex';
    } catch (e) {
      showToast('Sunucu ayarlarına bağlanılamadı.');
    }
  };

  if (serverBotsBtn) {
    serverBotsBtn.addEventListener('click', () => window.openServerSettingsModal(activeChat.parentRoomId || activeChat.id));
  }
  if (closeServerSettingsBtn && serverSettingsModal) {
    closeServerSettingsBtn.addEventListener('click', () => { serverSettingsModal.style.display = 'none'; });
    serverSettingsModal.addEventListener('click', (e) => {
      if (e.target === serverSettingsModal) serverSettingsModal.style.display = 'none';
    });
  }
  if (srvCopyInviteBtn && srvInviteLinkInput) {
    srvCopyInviteBtn.addEventListener('click', () => {
      if (!srvInviteLinkInput.value) return;
      navigator.clipboard.writeText(srvInviteLinkInput.value).then(() => {
        showToast('Davet bağlantısı kopyalandı.');
      }).catch(() => showToast(srvInviteLinkInput.value));
    });
  }
  if (srvRegenInviteBtn) {
    srvRegenInviteBtn.addEventListener('click', async () => {
      if (!currentServerSettingsState || !currentServerSettingsState.room) return;
      const rid = currentServerSettingsState.room.id;
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(rid)}/regenerate_invite`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ handle: currentUser.handle })
        });
        const data = await res.json();
        if (data.ok && data.invite_code) {
          currentServerSettingsState.room.invite_code = data.invite_code;
          if (srvInviteLinkInput) {
            srvInviteLinkInput.value = `${location.origin}/?join=${encodeURIComponent(rid)}&code=${encodeURIComponent(data.invite_code)}`;
          }
          showToast('Yeni davet bağlantısı oluşturuldu.');
        } else {
          showToast(data.error || 'Link yenilenemedi.');
        }
      } catch (e) {
        showToast('Link yenilenirken hata oluştu.');
      }
    });
  }
  if (srvSaveSettingsBtn) {
    srvSaveSettingsBtn.addEventListener('click', async () => {
      if (!currentServerSettingsState || !currentServerSettingsState.room) return;
      const rid = currentServerSettingsState.room.id;
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(rid)}/settings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            handle: currentUser.handle,
            name: srvNameInput ? srvNameInput.value.trim() : '',
            description: srvDescInput ? srvDescInput.value.trim() : '',
            welcome_message: srvWelcomeInput ? srvWelcomeInput.value.trim() : '',
            rules: srvRulesInput ? srvRulesInput.value.trim() : '',
            slowmode_seconds: srvSlowmodeSelect ? Number(srvSlowmodeSelect.value || 0) : 0,
            banned_words: srvBannedWordsInput ? srvBannedWordsInput.value.trim() : ''
          })
        });
        const updated = await res.json();
        if (updated.ok) {
          renderServerSettingsContent(updated);
          showToast('Sunucu ayarları kaydedildi.');
        } else {
          showToast(updated.error || 'Ayarlar kaydedilemedi.');
        }
      } catch (e) {
        showToast('Ayarlar kaydedilirken hata oluştu.');
      }
    });
  }
  if (closeRoomPwBtn && roomPasswordModal) {
    closeRoomPwBtn.addEventListener('click', () => {
      pendingPasswordRoom = null;
      roomPasswordModal.style.display = 'none';
    });
  }
  if (roomPwSubmitBtn && roomPwInput) {
    const verifyPwFn = async () => {
      if (!pendingPasswordRoom) return;
      const pw = roomPwInput.value.trim();
      try {
        const res = await fetch('/api/rooms/verify_password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ room_id: pendingPasswordRoom.id, password: pw })
        });
        const data = await res.json();
        if (data.ok) {
          const target = pendingPasswordRoom;
          unlockedRoomIds.add(target.id);
          pendingPasswordRoom = null;
          if (roomPasswordModal) roomPasswordModal.style.display = 'none';
          await switchChat(target.id, target.name, false);
        } else {
          showToast(data.error || 'Oda şifresi hatalı!');
        }
      } catch (e) {
        showToast('Şifre doğrulanamadı.');
      }
    };
    roomPwSubmitBtn.addEventListener('click', verifyPwFn);
    roomPwInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); verifyPwFn(); }
    });
  }
  if (deleteRoomBtn) {
    deleteRoomBtn.addEventListener('click', async () => {
      if (activeChat.isDirect) return;
      if (!confirm(`"${activeChat.name}" özel odasını silmek istediğine emin misin?`)) return;
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(activeChat.id)}?handle=${encodeURIComponent(currentUser.handle)}`, {
          method: 'DELETE'
        });
        const data = await res.json();
        if (data.ok) {
          showToast('Özel oda silindi.');
          rooms = rooms.filter(r => r.id !== activeChat.id);
          renderRoomsList();
          await selectFirstAvailableRoomOrEmpty();
        } else {
          showToast(data.error || 'Oda silinemedi.');
        }
      } catch (e) {
        showToast('Oda silinirken hata oluştu.');
      }
    });
  }

  // Clickable Header (DM Profile Card or Group/Server Info Modal)
  const activeChatInfoEl = document.querySelector('.active-chat-info');
  if (activeChatInfoEl) {
    activeChatInfoEl.addEventListener('click', () => {
      if (activeChat.isDirect && activeChat.recipient) {
        openUserProfileCard(activeChat.recipient);
      } else if (!activeChat.isDirect && activeChat.id && typeof window.openGroupInfoModal === 'function') {
        window.openGroupInfoModal(activeChat.parentRoomId || activeChat.id);
      }
    });
  }
  if (closeProfileCardBtn && userProfileCardModal) {
    closeProfileCardBtn.addEventListener('click', () => { userProfileCardModal.style.display = 'none'; });
  }
  if (pcardTag) {
    pcardTag.addEventListener('click', () => {
      if (activeProfileCardHandle) {
        navigator.clipboard.writeText(activeProfileCardHandle).then(() => {
          showToast(`ID Kopyalandı: ${activeProfileCardHandle}`);
        }).catch(() => showToast(activeProfileCardHandle));
      }
    });
  }
  if (pcardDmBtn) {
    pcardDmBtn.addEventListener('click', () => {
      if (!activeProfileCardHandle) return;
      const target = activeProfileCardHandle;
      const name = target.split('#')[0];
      if (userProfileCardModal) userProfileCardModal.style.display = 'none';
      switchChat(getDmRoomId(currentUser.handle, target), name, true, target);
    });
  }
  if (pcardVoiceBtn) {
    pcardVoiceBtn.addEventListener('click', () => {
      if (!activeProfileCardHandle) return;
      const target = activeProfileCardHandle;
      if (userProfileCardModal) userProfileCardModal.style.display = 'none';
      startCallTo(target, false);
    });
  }
  if (pcardVideoBtn) {
    pcardVideoBtn.addEventListener('click', () => {
      if (!activeProfileCardHandle) return;
      const target = activeProfileCardHandle;
      if (userProfileCardModal) userProfileCardModal.style.display = 'none';
      startCallTo(target, true);
    });
  }
  if (pcardEditSelfBtn) {
    pcardEditSelfBtn.addEventListener('click', () => {
      if (userProfileCardModal) userProfileCardModal.style.display = 'none';
      openProfileModal();
    });
  }

  // 4-Column Navigation, Right Panel & Mobile 5-Tab Bottom Bar
  if (navChatsBtn) navChatsBtn.addEventListener('click', () => setSidebarFilter('all'));
  if (navRoomsBtn) navRoomsBtn.addEventListener('click', () => setSidebarFilter('rooms'));
  if (navPeopleBtn) navPeopleBtn.addEventListener('click', () => setSidebarFilter('people'));
  if (sidebarAddRoomBtn && railAddRoomBtn) {
    sidebarAddRoomBtn.addEventListener('click', () => railAddRoomBtn.click());
  }
  if (storiesAddStatusBtn) {
    storiesAddStatusBtn.addEventListener('click', openProfileModal);
  }
  if (toggleRightPanelBtn && appLayout) {
    toggleRightPanelBtn.addEventListener('click', () => {
      appLayout.classList.toggle('right-panel-collapsed');
    });
  }
  if (closeRightPanelBtn && appLayout) {
    closeRightPanelBtn.addEventListener('click', () => {
      appLayout.classList.add('right-panel-collapsed');
    });
  }

  if (mobNavHome) {
    mobNavHome.addEventListener('click', () => {
      if (appLayout) {
        appLayout.classList.remove('chat-open');
        appLayout.classList.remove('mobile-chat-open');
      }
      setSidebarFilter('all');
    });
  }
  if (mobNavRooms) {
    mobNavRooms.addEventListener('click', () => {
      if (appLayout) {
        appLayout.classList.remove('chat-open');
        appLayout.classList.remove('mobile-chat-open');
      }
      setSidebarFilter('rooms');
    });
  }
  if (mobNavSettings) {
    mobNavSettings.addEventListener('click', () => {
      if (railThemeBtn) railThemeBtn.click();
      else if (themeModal) themeModal.style.display = 'flex';
    });
  }
  if (mobNavSearch) {
    mobNavSearch.addEventListener('click', () => {
      const isChatOpen = appLayout && (appLayout.classList.contains('chat-open') || appLayout.classList.contains('mobile-chat-open'));
      if (isChatOpen && inChatSearchBar) {
        inChatSearchBar.style.display = 'flex';
        if (inChatSearchInput) inChatSearchInput.focus();
      } else if (chatSearch) {
        chatSearch.focus();
      }
    });
  }
  if (languageGrid) {
    languageGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.lang-option-card');
      if (!card) return;
      const code = card.dataset.lang || 'en';
      applyLanguage(code, true);
      if (languageModal) languageModal.style.display = 'none';
      if (!currentUser.username) {
        if (loginModal) loginModal.style.display = 'flex';
        if (usernameInput) setTimeout(() => usernameInput.focus(), 50);
      } else {
        if (appLayout) appLayout.style.display = 'flex';
      }
    });
  }
  if (closeLanguageModalBtn && languageModal) {
    closeLanguageModalBtn.addEventListener('click', () => {
      languageModal.style.display = 'none';
    });
  }
  if (loginLangBtn) {
    loginLangBtn.addEventListener('click', () => openLanguagePickerModal(true));
  }
  if (openLanguageModalBtn) {
    openLanguageModalBtn.addEventListener('click', () => {
      if (themeModal) themeModal.style.display = 'none';
      openLanguagePickerModal(true);
    });
  }

  if (mobNavProfile) {
    mobNavProfile.addEventListener('click', openProfileModal);
  }

  if (voiceCallBtn) {
    voiceCallBtn.addEventListener('click', () => {
      if (activeChat.isDirect && activeChat.recipient) {
        startCallTo(activeChat.recipient, false);
      } else {
        showUserPickerForCall(false);
      }
    });
  }

  if (videoCallBtn) {
    videoCallBtn.addEventListener('click', () => {
      if (activeChat.isDirect && activeChat.recipient) {
        startCallTo(activeChat.recipient, true);
      } else {
        showUserPickerForCall(true);
      }
    });
  }

  if (searchChatBtn && inChatSearchBar) {
    searchChatBtn.addEventListener('click', () => {
      if (inChatSearchBar.style.display === 'none') {
        inChatSearchBar.style.display = 'flex';
        if (inChatSearchInput) inChatSearchInput.focus();
      } else {
        closeInChatSearchBarFunc();
      }
    });
  }
  if (closeInChatSearch) closeInChatSearch.addEventListener('click', closeInChatSearchBarFunc);
  if (inChatSearchInput) {
    inChatSearchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      let matchCount = 0;
      document.querySelectorAll('.message-row').forEach(row => {
        const textEl = row.querySelector('.msg-text');
        const text = textEl ? textEl.textContent.toLowerCase() : '';
        if (q && text.includes(q)) {
          row.classList.remove('search-hidden');
          matchCount++;
        } else if (q) {
          row.classList.add('search-hidden');
        } else {
          row.classList.remove('search-hidden');
        }
      });
      if (searchResultCount) {
        searchResultCount.textContent = q ? `${matchCount} sonuç` : '';
      }
    });
  }

  const declineBtn = document.getElementById('decline-call-btn');
  const acceptBtn = document.getElementById('accept-call-btn');
  const hangupBtn = document.getElementById('hangup-call-btn');
  const flipBtn = document.getElementById('flip-cam-btn');
  const shareBtn = document.getElementById('share-screen-btn');
  const snapshotBtn = document.getElementById('snapshot-call-btn');
  const fullscreenBtn = document.getElementById('fullscreen-call-btn');
  const snapDownloadBtn = document.getElementById('snap-download-btn');
  const snapSendBtn = document.getElementById('snap-send-btn');
  const snapCloseBtn = document.getElementById('snap-close-btn');
  const toggleMic = document.getElementById('toggle-mic-btn');
  const toggleCam = document.getElementById('toggle-cam-btn');

  if (declineBtn) declineBtn.addEventListener('click', () => answerCall(false));
  if (acceptBtn) acceptBtn.addEventListener('click', () => answerCall(true));
  if (hangupBtn) hangupBtn.addEventListener('click', () => endCall(true));
  if (flipBtn) flipBtn.addEventListener('click', flipCamera);
  if (shareBtn) shareBtn.addEventListener('click', toggleScreenShare);
  if (snapshotBtn) snapshotBtn.addEventListener('click', (e) => { e.stopPropagation(); captureCallSnapshot(); });
  if (fullscreenBtn) fullscreenBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleCallFullscreen(); });
  document.addEventListener('fullscreenchange', () => {
    const screenBox = document.getElementById('active-call-screen-box');
    const fsBtn = document.getElementById('fullscreen-call-btn');
    if (screenBox && !document.fullscreenElement) {
      screenBox.classList.remove('fullscreen-call');
      if (activeCallModal) activeCallModal.classList.remove('is-fullscreen');
      if (fsBtn) fsBtn.innerHTML = '<i class="fa-solid fa-expand"></i>';
    }
  });
  if (snapDownloadBtn) snapDownloadBtn.addEventListener('click', (e) => { e.stopPropagation(); downloadCallSnapshot(); });
  if (snapSendBtn) snapSendBtn.addEventListener('click', (e) => { e.stopPropagation(); sendCallSnapshotToChat(); });
  if (snapCloseBtn) {
    snapCloseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const box = document.getElementById('snapshot-preview-box');
      if (box) box.style.display = 'none';
    });
  }

  if (toggleMic) {
    toggleMic.addEventListener('click', toggleActiveCallMic);
  }

  const minimizeCallBtn = document.getElementById('minimize-call-btn');
  const floatingExpandArea = document.getElementById('floating-call-expand-area');
  const floatingExpandBtn = document.getElementById('floating-call-expand-btn');
  const floatingMicBtn = document.getElementById('floating-call-mic-btn');
  const floatingHangupBtn = document.getElementById('floating-call-hangup-btn');
  const inCallSendBtn = document.getElementById('in-call-send-btn');
  const inCallMsgInput = document.getElementById('in-call-msg-input');

  if (minimizeCallBtn) minimizeCallBtn.addEventListener('click', minimizeActiveCall);
  if (floatingExpandArea) floatingExpandArea.addEventListener('click', expandActiveCall);
  if (floatingExpandBtn) floatingExpandBtn.addEventListener('click', expandActiveCall);
  if (floatingMicBtn) floatingMicBtn.addEventListener('click', toggleActiveCallMic);
  if (floatingHangupBtn) floatingHangupBtn.addEventListener('click', () => endCall(true));
  if (inCallSendBtn) inCallSendBtn.addEventListener('click', sendInCallMessage);
  if (inCallMsgInput) {
    inCallMsgInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendInCallMessage();
      }
    });
  }

  if (toggleCam) {
    toggleCam.addEventListener('click', () => {
      if (!localStream) return;
      const t = localStream.getVideoTracks()[0];
      if (t) {
        t.enabled = !t.enabled;
        toggleCam.classList.toggle('muted', !t.enabled);
        toggleCam.innerHTML = t.enabled ? '<i class="fa-solid fa-video"></i>' : '<i class="fa-solid fa-video-slash"></i>';
        showToast(t.enabled ? 'Kamera açıldı' : 'Kamera kapatıldı');
      }
    });
  }

  if (closeCallPickerBtn && callPickerModal) {
    closeCallPickerBtn.addEventListener('click', () => {
      callPickerModal.style.display = 'none';
    });
  }

  if (closeImageModal && imageModal) {
    closeImageModal.addEventListener('click', () => {
      imageModal.style.display = 'none';
      if (modalImg) modalImg.src = '';
    });
    imageModal.addEventListener('click', (e) => {
      if (e.target === imageModal) {
        imageModal.style.display = 'none';
        if (modalImg) modalImg.src = '';
      }
    });
  }

  if (activeCallModal) {
    activeCallModal.addEventListener('click', () => {
      const remAudio = document.getElementById('remote-audio');
      if (remAudio) {
        remAudio.muted = false;
        remAudio.volume = 1.0;
        remAudio.play().catch(() => {});
      }
      if (globalAudioCtx && globalAudioCtx.state === 'suspended') {
        globalAudioCtx.resume();
      }
    });
  }

  initSubchannelFeatures();
}

// ==================== SUB-CHANNELS, WORKSPACES & GROUP SCREEN SHARE ====================
function updateSubPollCount() {
  const countEl = document.getElementById('sub-poll-count');
  if (!countEl) return;
  const cnt = Object.values(messagesStore).filter(m => !m.deleted && m.msg_type === 'poll').length;
  countEl.textContent = String(cnt);
}

function getPlatformMeta(platform) {
  const p = (platform || 'facebook').toLowerCase();
  const map = {
    facebook: { label: 'Facebook', icon: 'fa-brands fa-facebook', color: '#1877f2', defaultUrl: 'https://www.facebook.com' },
    instagram: { label: 'Instagram', icon: 'fa-brands fa-instagram', color: '#e1306c', defaultUrl: 'https://www.instagram.com' },
    twitter: { label: 'X (Twitter)', icon: 'fa-brands fa-x-twitter', color: '#0ea5e9', defaultUrl: 'https://x.com' },
    discord: { label: 'Discord', icon: 'fa-brands fa-discord', color: '#5865f2', defaultUrl: 'https://discord.com' },
    netflix: { label: 'Netflix', icon: 'fa-solid fa-film', color: '#e50914', defaultUrl: 'https://www.netflix.com' },
    web: { label: 'Sosyal / Web', icon: 'fa-solid fa-globe', color: '#6366f1', defaultUrl: '' },
  };
  return map[p] || map.web;
}

function renderLinksCollection(containerEl, links, parentRoom, subchannel) {
  if (!containerEl) return;
  containerEl.innerHTML = '';
  const list = Array.isArray(links) ? links : [];
  if (list.length === 0) {
    containerEl.innerHTML = '<div class="sub-links-empty">Henüz sabitlenmiş bağlantı yok. İlk bağlantıyı aşağıdan ekleyebilirsiniz.</div>';
    return;
  }
  const owner = isRoomOwner(parentRoom);
  list.forEach(lnk => {
    const canDelete = owner || ((lnk.added_by || '').toLowerCase() === (currentUser.handle || '').toLowerCase());
    const card = document.createElement('div');
    card.className = 'sub-link-card';
    card.innerHTML = `
      <div class="sub-link-card-info">
        <i class="fa-solid fa-link"></i>
        <div class="sub-link-texts">
          <strong>${escapeHtml(lnk.title || lnk.url)}</strong>
          <small>${escapeHtml(lnk.url)}${lnk.added_by ? ' • ' + escapeHtml(lnk.added_by.split('#')[0]) : ''}</small>
        </div>
      </div>
      <div class="sub-link-card-actions">
        <a href="${escapeHtml(lnk.url)}" target="_blank" rel="noopener noreferrer" class="feature-btn-secondary sub-link-open-btn">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Aç
        </a>
        ${canDelete ? '<button type="button" class="icon-btn sub-link-del-btn" title="Bağlantıyı Kaldır"><i class="fa-solid fa-trash"></i></button>' : ''}
      </div>
    `;
    const delBtn = card.querySelector('.sub-link-del-btn');
    if (delBtn) {
      delBtn.addEventListener('click', () => removeSubchannelLink(parentRoom.id, subchannel.id, lnk.id));
    }
    containerEl.appendChild(card);
  });
}

async function addSubchannelLink(parentRoomId, channelId, title, url) {
  const cleanUrl = (url || '').trim();
  const cleanTitle = (title || '').trim();
  if (!cleanUrl) {
    showToast('Lütfen bir bağlantı URL girin.');
    return false;
  }
  try {
    const res = await fetch(`/api/rooms/${encodeURIComponent(parentRoomId)}/subchannels/${encodeURIComponent(channelId)}/links`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        handle: currentUser.handle,
        action: 'add',
        title: cleanTitle || cleanUrl,
        url: cleanUrl,
      })
    });
    const data = await res.json();
    if (!data.ok) {
      showToast(data.error || 'Bağlantı eklenemedi.');
      return false;
    }
    if (data.subchannel && activeChat.id === channelId) {
      activeChat.subchannel = data.subchannel;
      renderSubchannelWorkspace();
    }
    showToast('Bağlantı odaya eklendi!');
    return true;
  } catch (e) {
    showToast('Bağlantı eklenirken hata oluştu.');
    return false;
  }
}

async function removeSubchannelLink(parentRoomId, channelId, linkId) {
  try {
    const res = await fetch(`/api/rooms/${encodeURIComponent(parentRoomId)}/subchannels/${encodeURIComponent(channelId)}/links`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        handle: currentUser.handle,
        action: 'remove',
        link_id: linkId,
      })
    });
    const data = await res.json();
    if (!data.ok) {
      showToast(data.error || 'Bağlantı kaldırılamadı.');
      return;
    }
    if (data.subchannel && activeChat.id === channelId) {
      activeChat.subchannel = data.subchannel;
      renderSubchannelWorkspace();
    }
    showToast('Bağlantı kaldırıldı.');
  } catch (e) {
    showToast('Bağlantı kaldırılırken hata oluştu.');
  }
}

function setCinemaTab(tabName) {
  activeCinemaTab = tabName;
  document.querySelectorAll('[data-cinema-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cinemaTab === tabName);
  });
  ['screen', 'watch', 'links'].forEach(p => {
    const pane = document.getElementById(`cinema-pane-${p}`);
    if (pane) pane.style.display = p === tabName ? 'block' : 'none';
  });
}

function renderCinemaScreenStage() {
  const roomId = activeChat.id;
  const share = screenSharesMap[roomId] || null;
  const isHostingHere = activeScreenHostRoomId === roomId && !!groupScreenStream;
  const isWatchingHere = screenViewerRoomId === roomId && !!screenViewerPc;
  const videoEl = document.getElementById('cinema-screen-video');
  const placeholder = document.getElementById('cinema-screen-placeholder');
  const overlay = document.getElementById('cinema-screen-overlay');
  const hostPill = document.getElementById('cinema-host-pill');
  const viewersPill = document.getElementById('cinema-viewers-pill');
  const startBtn = document.getElementById('cinema-share-start-btn');
  const stopBtn = document.getElementById('cinema-share-stop-btn');
  const joinBtn = document.getElementById('cinema-watch-join-btn');
  const leaveBtn = document.getElementById('cinema-watch-leave-btn');
  const muteBtn = document.getElementById('cinema-screen-mute-btn');
  const fsBtn = document.getElementById('cinema-screen-fs-btn');

  if (startBtn) startBtn.style.display = (!isHostingHere && !share) ? 'inline-flex' : 'none';
  if (stopBtn) stopBtn.style.display = isHostingHere ? 'inline-flex' : 'none';
  if (joinBtn) joinBtn.style.display = (!isHostingHere && share && !isWatchingHere) ? 'inline-flex' : 'none';
  if (leaveBtn) leaveBtn.style.display = isWatchingHere ? 'inline-flex' : 'none';
  if (muteBtn) muteBtn.style.display = isWatchingHere ? 'inline-flex' : 'none';
  if (fsBtn) fsBtn.style.display = (isHostingHere || isWatchingHere) ? 'inline-flex' : 'none';

  if (share) {
    if (overlay) overlay.style.display = 'flex';
    if (hostPill) hostPill.textContent = `${share.host_name || share.host_handle.split('#')[0]} paylaşıyor`;
    if (viewersPill) viewersPill.innerHTML = `<i class="fa-solid fa-eye"></i> ${share.viewer_count || 0} izleyici`;
  } else {
    if (overlay) overlay.style.display = 'none';
  }

  if (isHostingHere && videoEl && groupScreenStream) {
    if (videoEl.srcObject !== groupScreenStream) videoEl.srcObject = groupScreenStream;
    videoEl.muted = true;
    videoEl.style.display = 'block';
    if (placeholder) placeholder.style.display = 'none';
  } else if (isWatchingHere && videoEl && videoEl.srcObject) {
    videoEl.muted = cinemaScreenMuted;
    videoEl.style.display = 'block';
    if (placeholder) placeholder.style.display = 'none';
  } else {
    if (videoEl) {
      videoEl.srcObject = null;
      videoEl.style.display = 'none';
    }
    if (placeholder) {
      placeholder.style.display = 'flex';
      if (share && !isHostingHere) {
        placeholder.innerHTML = `
          <div class="cinema-netflix-emblem"><i class="fa-solid fa-tv"></i></div>
          <h5>${escapeHtml(share.host_name || 'Bir üye')} şu anda ekran paylaşıyor!</h5>
          <p>Canlı yayına bağlanıp film / diziyi sesli olarak birlikte izlemek için "Yayını İzle" butonuna basın.</p>
        `;
      } else {
        placeholder.innerHTML = `
          <div class="cinema-netflix-emblem"><i class="fa-solid fa-film"></i></div>
          <h5>Netflix veya Masaüstü Ekranını Gruba Yayınla</h5>
          <p>Tarayıcından Netflix sekmesini <strong>"Sekme sesini de paylaş"</strong> seçeneğiyle paylaşarak gruptaki herkesle aynı anda film / dizi izleyebilirsin.</p>
        `;
      }
    }
  }
}

function renderVoiceSubchannelStage() {
  const roomId = activeChat.id;
  const grid = document.getElementById('sub-voice-members-grid');
  const joinBtn = document.getElementById('sub-voice-join-btn');
  const muteBtn = document.getElementById('sub-voice-mute-btn');
  const deafBtn = document.getElementById('sub-voice-deafen-btn');
  const leaveBtn = document.getElementById('sub-voice-leave-btn');
  const shareBtn = document.getElementById('sub-voice-share-btn');
  const previewWrap = document.getElementById('sub-voice-screen-preview');
  const previewVid = document.getElementById('sub-voice-screen-video');
  const screenLbl = document.getElementById('sub-voice-screen-label');
  const watchJoinBtn = document.getElementById('sub-voice-watch-join-btn');
  const shareStopBtn = document.getElementById('sub-voice-share-stop-btn');

  const inThisRoom = currentVoiceRoomId === roomId;
  if (joinBtn) joinBtn.style.display = inThisRoom ? 'none' : 'inline-flex';
  if (muteBtn) {
    muteBtn.style.display = inThisRoom ? 'inline-flex' : 'none';
    muteBtn.classList.toggle('active-off', voiceMuted);
    muteBtn.innerHTML = voiceMuted ? '<i class="fa-solid fa-microphone-slash"></i> Kapalı' : '<i class="fa-solid fa-microphone"></i> Açık';
  }
  if (deafBtn) {
    deafBtn.style.display = inThisRoom ? 'inline-flex' : 'none';
    deafBtn.classList.toggle('active-off', voiceDeafened);
    deafBtn.innerHTML = voiceDeafened ? '<i class="fa-solid fa-ear-deaf"></i> Sağır' : '<i class="fa-solid fa-headphones"></i> Kulaklık';
  }
  if (leaveBtn) leaveBtn.style.display = inThisRoom ? 'inline-flex' : 'none';

  const share = screenSharesMap[roomId] || null;
  const isHostingHere = activeScreenHostRoomId === roomId && !!groupScreenStream;
  const isWatchingHere = screenViewerRoomId === roomId && !!screenViewerPc;
  if (shareBtn) shareBtn.style.display = (!isHostingHere && !share) ? 'inline-flex' : 'none';

  if (previewWrap) {
    if (share || isHostingHere) {
      previewWrap.style.display = 'flex';
      if (screenLbl) {
        const who = share ? (share.host_name || share.host_handle.split('#')[0]) : currentUser.username;
        screenLbl.innerHTML = `<span class="live-dot"></span> ${escapeHtml(who)} ekran paylaşıyor (${share ? share.viewer_count || 0 : 0} izleyici)`;
      }
      if (watchJoinBtn) watchJoinBtn.style.display = (!isHostingHere && share && !isWatchingHere) ? 'inline-flex' : 'none';
      if (shareStopBtn) shareStopBtn.style.display = isHostingHere ? 'inline-flex' : 'none';
      if (previewVid) {
        if (isHostingHere && groupScreenStream) {
          if (previewVid.srcObject !== groupScreenStream) previewVid.srcObject = groupScreenStream;
          previewVid.muted = true;
          previewVid.style.display = 'block';
        } else if (isWatchingHere && previewVid.srcObject) {
          previewVid.muted = false;
          previewVid.style.display = 'block';
        } else {
          previewVid.style.display = 'none';
        }
      }
    } else {
      previewWrap.style.display = 'none';
    }
  }

  if (!grid) return;
  const members = Array.isArray(voiceRoomsMap[roomId]) ? voiceRoomsMap[roomId] : [];
  grid.innerHTML = '';
  if (members.length === 0) {
    grid.innerHTML = '<div class="sub-voice-empty"><i class="fa-solid fa-headphones"></i> Sesli odada henüz kimse yok. Katılmak için yukarıdaki butona bas!</div>';
    return;
  }
  members.forEach(m => {
    const card = document.createElement('div');
    card.className = `sub-voice-member-card ${m.speaking && !m.muted ? 'speaking' : ''}`;
    const av = document.createElement('div');
    av.className = 'avatar sub-voice-card-av';
    setAvatarElement(av, m.username || m.handle, m.color, m.avatar_url);
    const nm = document.createElement('span');
    nm.className = 'sub-voice-card-name';
    nm.textContent = m.username || (m.handle || '').split('#')[0];
    const st = document.createElement('span');
    st.className = 'sub-voice-card-icons';
    st.innerHTML = `
      ${m.muted ? '<i class="fa-solid fa-microphone-slash text-danger"></i>' : '<i class="fa-solid fa-microphone" style="color:#10b981;"></i>'}
      ${m.deafened ? '<i class="fa-solid fa-ear-deaf text-danger"></i>' : ''}
    `;
    card.appendChild(av);
    card.appendChild(nm);
    card.appendChild(st);
    card.addEventListener('click', () => openUserProfileCard(m.handle));
    grid.appendChild(card);
  });
}

function renderSubchannelWorkspace() {
  const ws = document.getElementById('subchannel-workspace');
  if (!ws) return;
  const pollPane = document.getElementById('sub-poll-workspace');
  const cinemaPane = document.getElementById('sub-cinema-workspace');
  const socialPane = document.getElementById('sub-social-workspace');
  const voicePane = document.getElementById('sub-voice-workspace');
  [pollPane, cinemaPane, socialPane, voicePane].forEach(p => { if (p) p.style.display = 'none'; });

  if (activeChat.isDirect || !activeChat.subchannel) {
    ws.style.display = 'none';
    return;
  }

  const sub = activeChat.subchannel;
  const parentRoom = rooms.find(r => r.id === activeChat.parentRoomId) || { id: activeChat.parentRoomId, created_by: '' };
  const ctype = sub.channel_type;

  if (['text', 'quiet', 'fun', 'announcement'].includes(ctype)) {
    ws.style.display = 'none';
    return;
  }

  ws.style.display = 'block';

  if (ctype === 'poll' && pollPane) {
    pollPane.style.display = 'block';
    const titleEl = document.getElementById('sub-poll-title');
    if (titleEl) titleEl.textContent = sub.name;
    updateSubPollCount();
    return;
  }

  if (ctype === 'netflix' && cinemaPane) {
    cinemaPane.style.display = 'block';
    const titleEl = document.getElementById('sub-cinema-title');
    const subEl = document.getElementById('sub-cinema-sub');
    const quickLink = document.getElementById('cinema-quick-open-link');
    const mainCard = document.getElementById('cinema-main-link-card');
    const linksList = document.getElementById('cinema-links-list');
    const linkAddForm = document.getElementById('cinema-link-add-form');
    const cfg = sub.config || {};
    const mainUrl = cfg.url || 'https://www.netflix.com';

    if (titleEl) titleEl.textContent = sub.name;
    if (subEl) subEl.textContent = cfg.note || sub.description || 'Ekran paylaşımı ile Netflix izle veya YouTube / Twitch senkronize et';
    if (quickLink) quickLink.href = mainUrl;
    if (mainCard) {
      if (cfg.url || cfg.note) {
        mainCard.style.display = 'flex';
        mainCard.innerHTML = `
          <div>
            <strong><i class="fa-solid fa-film" style="color:#e50914;"></i> Oda Başlangıç Linki</strong>
            <small>${escapeHtml(cfg.note || cfg.url)}</small>
          </div>
          <a href="${escapeHtml(mainUrl)}" target="_blank" rel="noopener noreferrer" class="btn-primary" style="text-decoration:none;">
            <i class="fa-solid fa-arrow-up-right-from-square"></i> Netflix'te Aç
          </a>
        `;
      } else {
        mainCard.style.display = 'none';
      }
    }
    if (linkAddForm) {
      linkAddForm.style.display = (isRoomOwner(parentRoom) || cfg.allow_member_links !== false) ? 'flex' : 'none';
    }
    renderLinksCollection(linksList, cfg.links || [], parentRoom, sub);
    setCinemaTab(activeCinemaTab || 'screen');
    renderCinemaScreenStage();
    return;
  }

  if (ctype === 'facebook' && socialPane) {
    socialPane.style.display = 'block';
    const cfg = sub.config || {};
    const pMeta = getPlatformMeta(cfg.platform || 'facebook');
    const badge = document.getElementById('sub-social-badge');
    const titleEl = document.getElementById('sub-social-title');
    const subEl = document.getElementById('sub-social-sub');
    const primaryLink = document.getElementById('sub-social-primary-link');
    const openLabel = document.getElementById('sub-social-open-label');
    const embedToggle = document.getElementById('sub-social-embed-toggle');
    const embedWrap = document.getElementById('sub-social-embed-wrap');
    const embedIframe = document.getElementById('sub-social-embed-iframe');
    const noteEl = document.getElementById('sub-social-note');
    const linksList = document.getElementById('sub-social-links-list');
    const linkAddForm = document.getElementById('sub-social-link-add-form');

    if (badge) {
      badge.style.background = pMeta.color;
      badge.innerHTML = `<i class="${escapeHtml(pMeta.icon)}"></i>`;
    }
    if (titleEl) titleEl.textContent = sub.name;
    if (subEl) subEl.textContent = sub.description || `${pMeta.label} grubuna özel bağlantılar ve paylaşımlar`;
    if (noteEl) {
      if (cfg.note) {
        noteEl.textContent = cfg.note;
        noteEl.style.display = 'block';
      } else {
        noteEl.style.display = 'none';
      }
    }
    const targetUrl = cfg.url || pMeta.defaultUrl;
    if (primaryLink) {
      if (targetUrl) {
        primaryLink.href = targetUrl;
        primaryLink.style.display = 'inline-flex';
        if (openLabel) openLabel.textContent = `${pMeta.label}'ta Aç`;
      } else {
        primaryLink.style.display = 'none';
      }
    }
    if (embedWrap) embedWrap.style.display = 'none';
    if (embedIframe) embedIframe.src = '';
    if (embedToggle) {
      const canFbEmbed = !!(cfg.url && /facebook\.com/i.test(cfg.url));
      embedToggle.style.display = canFbEmbed ? 'inline-flex' : 'none';
      embedToggle.onclick = canFbEmbed ? () => {
        if (!embedWrap || !embedIframe) return;
        const showing = embedWrap.style.display === 'block';
        if (showing) {
          embedWrap.style.display = 'none';
          embedIframe.src = '';
        } else {
          embedIframe.src = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(cfg.url)}&tabs=timeline&width=500&height=320&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=true`;
          embedWrap.style.display = 'block';
        }
      } : null;
    }
    if (linkAddForm) {
      linkAddForm.style.display = (isRoomOwner(parentRoom) || cfg.allow_member_links !== false) ? 'flex' : 'none';
    }
    renderLinksCollection(linksList, cfg.links || [], parentRoom, sub);
    return;
  }

  if (ctype === 'voice' && voicePane) {
    voicePane.style.display = 'block';
    const titleEl = document.getElementById('sub-voice-title');
    const subEl = document.getElementById('sub-voice-sub');
    if (titleEl) titleEl.textContent = sub.name;
    if (subEl) subEl.textContent = sub.description || 'Gruba özel sesli sohbet ve ekran paylaşımı';
    renderVoiceSubchannelStage();
  }
}

// -------- Group WebRTC Screen Sharing --------
async function startGroupScreenShare(roomId) {
  const targetRid = roomId || activeChat.id;
  if (!targetRid) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
    showToast('Tarayıcınız ekran paylaşımını desteklemiyor.');
    return;
  }
  await ensureIceServersLoaded();
  if (activeScreenHostRoomId) {
    stopGroupScreenShare(true);
  }
  try {
    let stream = null;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia(getOptimalScreenCaptureConstraints(true));
    } catch (audioErr) {
      stream = await navigator.mediaDevices.getDisplayMedia(getOptimalScreenCaptureConstraints(false));
    }
    groupScreenStream = stream;
    activeScreenHostRoomId = targetRid;

    const videoTrack = stream.getVideoTracks()[0];
    if (videoTrack) {
      try { if ('contentHint' in videoTrack) videoTrack.contentHint = 'detail'; } catch (e) {}
      videoTrack.onended = () => stopGroupScreenShare(false);
    }

    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        action: 'screen_start',
        room_id: targetRid,
        title: `${currentUser.username} Ekran Yayını`
      }));
    }
    if (activeChat.channelType === 'netflix') renderCinemaScreenStage();
    if (activeChat.channelType === 'voice') renderVoiceSubchannelStage();
    showToast('Ekran paylaşımı başlatıldı!');
  } catch (err) {
    showToast('Ekran paylaşımı iptal edildi veya izin verilmedi.');
  }
}

function stopGroupScreenShare(silent = false) {
  const wasRoom = activeScreenHostRoomId;
  Object.keys(screenHostPeers).forEach(k => {
    try { screenHostPeers[k].close(); } catch (e) {}
    delete screenHostPeers[k];
  });
  if (groupScreenStream) {
    groupScreenStream.getTracks().forEach(t => t.stop());
    groupScreenStream = null;
  }
  activeScreenHostRoomId = null;

  const cinemaVid = document.getElementById('cinema-screen-video');
  if (cinemaVid) cinemaVid.srcObject = null;
  const voiceVid = document.getElementById('sub-voice-screen-video');
  if (voiceVid) voiceVid.srcObject = null;

  if (wasRoom && socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ action: 'screen_stop', room_id: wasRoom }));
  }
  if (activeChat.channelType === 'netflix') renderCinemaScreenStage();
  if (activeChat.channelType === 'voice') renderVoiceSubchannelStage();
  if (!silent && wasRoom) showToast('Ekran paylaşımı durduruldu.');
}

function resetScreenViewerState(notifyServer = true) {
  const prevRoom = screenViewerRoomId;
  if (screenViewerPc) {
    try { screenViewerPc.close(); } catch (e) {}
    screenViewerPc = null;
  }
  screenViewerRoomId = null;
  screenViewerHostHandle = null;
  const cinemaVid = document.getElementById('cinema-screen-video');
  if (cinemaVid) cinemaVid.srcObject = null;
  const voiceVid = document.getElementById('sub-voice-screen-video');
  if (voiceVid) voiceVid.srcObject = null;
  if (notifyServer && prevRoom && socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ action: 'screen_watch_leave', room_id: prevRoom }));
  }
}

function leaveGroupScreenShareViewer() {
  resetScreenViewerState(true);
  if (activeChat.channelType === 'netflix') renderCinemaScreenStage();
  if (activeChat.channelType === 'voice') renderVoiceSubchannelStage();
}

function joinGroupScreenShare(roomId) {
  const targetRid = roomId || activeChat.id;
  const share = screenSharesMap[targetRid];
  if (!share) {
    showToast('Bu odada aktif ekran yayını yok.');
    return;
  }
  if (screenViewerRoomId && screenViewerRoomId !== targetRid) {
    resetScreenViewerState(true);
  }
  screenViewerRoomId = targetRid;
  screenViewerHostHandle = share.host_handle;
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ action: 'screen_watch_join', room_id: targetRid }));
  }
  if (activeChat.channelType === 'netflix') renderCinemaScreenStage();
  if (activeChat.channelType === 'voice') renderVoiceSubchannelStage();
}

async function handleScreenViewerJoined(data) {
  if (!groupScreenStream || !activeScreenHostRoomId || data.room_id !== activeScreenHostRoomId) return;
  const viewerHandle = data.viewer_handle;
  if (!viewerHandle) return;
  const key = viewerHandle.toLowerCase();
  if (screenHostPeers[key]) {
    try { screenHostPeers[key].close(); } catch (e) {}
    delete screenHostPeers[key];
  }
  const pc = new RTCPeerConnection(RTC_CONFIG);
  screenHostPeers[key] = pc;
  screenIceQueues[`host_${key}`] = [];

  groupScreenStream.getTracks().forEach(track => pc.addTrack(track, groupScreenStream));
  const hasScreenAudio = groupScreenStream.getAudioTracks().length > 0;
  boostWebRTCBitrate(pc, { mode: 'screen' });
  pc.oniceconnectionstatechange = () => {
    const st = pc.iceConnectionState;
    if (st === 'connected' || st === 'completed') {
      boostWebRTCBitrate(pc, { mode: 'screen' });
    } else if (st === 'failed' && typeof pc.restartIce === 'function') {
      pc.restartIce();
    }
  };
  pc.onicecandidate = (ev) => {
    if (ev.candidate && socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        action: 'screen_signal',
        room_id: data.room_id,
        target_user: viewerHandle,
        signal: { type: 'candidate', candidate: ev.candidate }
      }));
    }
  };
  try {
    const offer = await pc.createOffer();
    await safeSetLocalDescription(pc, offer, {
      isScreen: true,
      isVideo: true,
      stereoAudio: hasScreenAudio
    });
    const finalOffer = pc.localDescription || offer;
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        action: 'screen_signal',
        room_id: data.room_id,
        target_user: viewerHandle,
        signal: { type: 'offer', sdp: finalOffer.sdp }
      }));
    }
  } catch (e) {}
}

function handleScreenViewerLeft(data) {
  const key = (data.viewer_handle || '').toLowerCase();
  if (screenHostPeers[key]) {
    try { screenHostPeers[key].close(); } catch (e) {}
    delete screenHostPeers[key];
  }
}

async function handleScreenSignal(data) {
  const sender = data.sender;
  const sig = data.signal || {};
  const key = (sender || '').toLowerCase();
  try {
    if (sig.type === 'offer') {
      if (screenViewerRoomId !== data.room_id) return;
      await ensureIceServersLoaded();
      if (screenViewerPc) {
        try { screenViewerPc.close(); } catch (e) {}
      }
      const pc = new RTCPeerConnection(RTC_CONFIG);
      screenViewerPc = pc;
      screenIceQueues[`viewer_${key}`] = [];
      const viewerRemoteStream = new MediaStream();

      pc.ontrack = (ev) => {
        if (ev.track) {
          viewerRemoteStream.addTrack(ev.track);
        } else if (ev.streams && ev.streams[0]) {
          ev.streams[0].getTracks().forEach(t => viewerRemoteStream.addTrack(t));
        }
        const targetVid = activeChat.channelType === 'voice'
          ? document.getElementById('sub-voice-screen-video')
          : document.getElementById('cinema-screen-video');
        if (targetVid) {
          if (targetVid.srcObject !== viewerRemoteStream) {
            targetVid.srcObject = viewerRemoteStream;
          }
          targetVid.volume = 1.0;
          targetVid.muted = cinemaScreenMuted;
          targetVid.play().catch(() => {
            targetVid.muted = true;
            cinemaScreenMuted = true;
            targetVid.play().catch(() => {});
            showToast('🔊 Ekran sesini açmak için "Sesi Aç" butonuna tıklayın.');
          });
        }
        if (activeChat.channelType === 'netflix') renderCinemaScreenStage();
        if (activeChat.channelType === 'voice') renderVoiceSubchannelStage();
      };
      pc.onicecandidate = (ev) => {
        if (ev.candidate && socket && socket.readyState === WebSocket.OPEN) {
          socket.send(JSON.stringify({
            action: 'screen_signal',
            room_id: data.room_id,
            target_user: sender,
            signal: { type: 'candidate', candidate: ev.candidate }
          }));
        }
      };

      await pc.setRemoteDescription(new RTCSessionDescription({ type: 'offer', sdp: sig.sdp }));
      const ans = await pc.createAnswer();
      await safeSetLocalDescription(pc, ans, { isScreen: true, isVideo: true, stereoAudio: true });
      const finalAns = pc.localDescription || ans;
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          action: 'screen_signal',
          room_id: data.room_id,
          target_user: sender,
          signal: { type: 'answer', sdp: finalAns.sdp }
        }));
      }
      const q = screenIceQueues[`viewer_${key}`] || [];
      while (q.length) await safelyAddIceCandidate(pc, q.shift());
    } else if (sig.type === 'answer') {
      const pc = screenHostPeers[key];
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription({ type: 'answer', sdp: sig.sdp }));
        boostWebRTCBitrate(pc, { mode: 'screen' });
        const q = screenIceQueues[`host_${key}`] || [];
        while (q.length) await safelyAddIceCandidate(pc, q.shift());
      }
    } else if (sig.type === 'candidate' && sig.candidate) {
      if (activeScreenHostRoomId === data.room_id && screenHostPeers[key]) {
        const pc = screenHostPeers[key];
        if (pc.remoteDescription) await safelyAddIceCandidate(pc, sig.candidate);
        else (screenIceQueues[`host_${key}`] = screenIceQueues[`host_${key}`] || []).push(sig.candidate);
      } else if (screenViewerRoomId === data.room_id && screenViewerPc) {
        if (screenViewerPc.remoteDescription) await safelyAddIceCandidate(screenViewerPc, sig.candidate);
        else (screenIceQueues[`viewer_${key}`] = screenIceQueues[`viewer_${key}`] || []).push(sig.candidate);
      }
    }
  } catch (e) {}
}

function initSubchannelFeatures() {
  const modal = document.getElementById('subchannel-modal');
  const closeBtn = document.getElementById('close-subchannel-modal-btn');
  const cancelBtn = document.getElementById('subch-cancel-btn');
  const titleEl = document.getElementById('subch-modal-title');
  const subtitleEl = document.getElementById('subch-modal-subtitle');
  const typeGroup = document.getElementById('subch-type-group');
  const typeCards = document.querySelectorAll('.sub-type-card');
  const namePrefixEl = document.getElementById('subch-name-prefix');
  const nameInp = document.getElementById('subch-name-input');
  const quietRow = document.getElementById('subch-quiet-row');
  const quietToggle = document.getElementById('subch-quiet-toggle');
  const descInp = document.getElementById('subch-desc-input');
  const cfgFields = document.getElementById('subch-config-fields');
  const platformGroup = document.getElementById('subch-platform-group');
  const platformSel = document.getElementById('subch-platform-select');
  const urlLabel = document.getElementById('subch-url-label');
  const urlInp = document.getElementById('subch-url-input');
  const noteInp = document.getElementById('subch-note-input');
  const allowLinksCb = document.getElementById('subch-allow-member-links');
  const allowLinksRow = document.getElementById('subch-allow-links-row');
  const submitBtn = document.getElementById('subch-submit-btn');
  const deleteBtn = document.getElementById('subch-delete-btn');

  let selectedType = 'text';
  const placeholderMap = {
    text: 'yeni-kanal',
    quiet: 'sessiz-kanal',
    voice: 'Sesli Sohbet',
    announcement: 'duyurular',
    poll: 'anketler',
    netflix: 'film-gecesi',
    facebook: 'sosyal-akis'
  };

  const syncSubmitDisabled = () => {
    if (!submitBtn) return;
    const val = nameInp ? nameInp.value.trim() : '';
    submitBtn.disabled = val.length < 2;
  };

  const syncNamePrefix = () => {
    const effectiveType = (selectedType === 'text' && quietToggle && quietToggle.checked) ? 'quiet' : selectedType;
    if (namePrefixEl) {
      if (effectiveType === 'netflix') {
        namePrefixEl.innerHTML = NETFLIX_N_SVG;
      } else if (effectiveType === 'voice') {
        namePrefixEl.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
      } else if (effectiveType === 'quiet') {
        namePrefixEl.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
      } else if (effectiveType === 'facebook') {
        namePrefixEl.innerHTML = '<i class="fa-brands fa-facebook"></i>';
      } else if (effectiveType === 'announcement') {
        namePrefixEl.innerHTML = '<i class="fa-solid fa-bullhorn"></i>';
      } else if (effectiveType === 'poll') {
        namePrefixEl.innerHTML = '<i class="fa-solid fa-square-poll-vertical"></i>';
      } else {
        namePrefixEl.innerHTML = '<i class="fa-solid fa-hashtag"></i>';
      }
    }
    if (nameInp) {
      nameInp.placeholder = placeholderMap[effectiveType] || 'yeni-kanal';
    }
  };

  const syncSubchannelTypeUI = (type) => {
    selectedType = type || 'text';
    const cardType = selectedType === 'quiet' ? 'text' : selectedType;
    typeCards.forEach(c => c.classList.toggle('active', c.dataset.subType === cardType));
    const isEdit = !!(editingSubchannelState && editingSubchannelState.channel);
    if (quietRow) {
      quietRow.style.display = (!isEdit && (selectedType === 'text' || selectedType === 'quiet')) ? 'flex' : 'none';
    }
    syncNamePrefix();
    const showCfg = selectedType === 'netflix' || selectedType === 'facebook';
    if (cfgFields) cfgFields.style.display = showCfg ? 'block' : 'none';
    if (platformGroup) platformGroup.style.display = selectedType === 'facebook' ? 'block' : 'none';
    if (allowLinksRow) allowLinksRow.style.display = showCfg ? 'flex' : 'none';
    if (urlLabel && urlInp) {
      if (selectedType === 'netflix') {
        urlLabel.textContent = 'NETFLIX / İZLEME LİNKİ (İSTEĞE BAĞLI)';
        urlInp.placeholder = 'https://www.netflix.com/... veya YouTube/Twitch linki';
      } else if (selectedType === 'facebook') {
        urlLabel.textContent = 'FACEBOOK / SOSYAL SAYFA VEYA GRUP LİNKİ';
        urlInp.placeholder = 'https://www.facebook.com/groups/...';
      }
    }
  };

  typeCards.forEach(card => {
    card.addEventListener('click', () => {
      if (editingSubchannelState && editingSubchannelState.channel) return;
      syncSubchannelTypeUI(card.dataset.subType);
    });
  });

  if (quietToggle) {
    quietToggle.addEventListener('change', syncNamePrefix);
  }

  if (nameInp) {
    nameInp.addEventListener('input', () => {
      if (selectedType === 'text' || selectedType === 'announcement' || selectedType === 'poll') {
        if (/\s/.test(nameInp.value)) {
          const pos = nameInp.selectionStart;
          const cleaned = nameInp.value.replace(/\s+/g, '-');
          if (cleaned !== nameInp.value) {
            nameInp.value = cleaned;
            if (pos !== null) nameInp.setSelectionRange(pos, pos);
          }
        }
      }
      syncSubmitDisabled();
    });
    nameInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && submitBtn && !submitBtn.disabled) {
        e.preventDefault();
        submitBtn.click();
      }
    });
  }

  window.openSubchannelModal = (parentRoomId, channel = null) => {
    if (!modal || !parentRoomId) return;
    editingSubchannelState = { parentRoomId, channel };
    const isEdit = !!channel;
    const parentRoom = rooms.find(r => r.id === parentRoomId);
    const parentName = parentRoom && parentRoom.name ? parentRoom.name : 'Sunucu';
    if (titleEl) titleEl.textContent = isEdit ? 'Kanalı Düzenle' : 'Kanal Oluştur';
    if (subtitleEl) subtitleEl.textContent = `${parentName} içinde`;
    if (submitBtn) submitBtn.innerHTML = isEdit ? '<i class="fa-solid fa-check"></i> Değişiklikleri Kaydet' : 'Kanal Oluştur';
    if (deleteBtn) deleteBtn.style.display = isEdit ? 'inline-flex' : 'none';
    if (typeGroup) typeGroup.style.display = isEdit ? 'none' : 'block';
    if (quietToggle) quietToggle.checked = isEdit && channel.channel_type === 'quiet';

    const ctype = isEdit ? channel.channel_type : 'text';
    const cfg = (isEdit && channel.config) ? channel.config : {};
    syncSubchannelTypeUI(ctype);
    if (nameInp) nameInp.value = isEdit ? (channel.name || '') : '';
    if (descInp) descInp.value = isEdit ? (channel.description || '') : '';
    if (platformSel) platformSel.value = cfg.platform || 'facebook';
    if (urlInp) urlInp.value = cfg.url || '';
    if (noteInp) noteInp.value = cfg.note || '';
    if (allowLinksCb) allowLinksCb.checked = cfg.allow_member_links !== false;
    syncSubmitDisabled();

    modal.style.display = 'flex';
    setTimeout(() => { if (nameInp) nameInp.focus(); }, 60);
  };

  window.deleteSubchannelById = async (parentRoomId, channel) => {
    if (!parentRoomId || !channel) return;
    if (!confirm(`"${channel.name}" alt kanalını silmek istediğine emin misin?`)) return;
    try {
      const res = await fetch(`/api/rooms/${encodeURIComponent(parentRoomId)}/subchannels/${encodeURIComponent(channel.id)}?handle=${encodeURIComponent(currentUser.handle)}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.ok) {
        if (modal) modal.style.display = 'none';
        showToast(`"${channel.name}" alt kanalı silindi.`);
      } else {
        showToast(data.error || 'Alt kanal silinemedi.');
      }
    } catch (e) {
      showToast('Alt kanal silinirken hata oluştu.');
    }
  };

  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => { modal.style.display = 'none'; });
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });
  }
  if (cancelBtn && modal) {
    cancelBtn.addEventListener('click', () => { modal.style.display = 'none'; });
  }

  if (deleteBtn) {
    deleteBtn.addEventListener('click', () => {
      if (editingSubchannelState && editingSubchannelState.channel) {
        window.deleteSubchannelById(editingSubchannelState.parentRoomId, editingSubchannelState.channel);
      }
    });
  }

  if (submitBtn) {
    submitBtn.addEventListener('click', async () => {
      if (!editingSubchannelState) return;
      const { parentRoomId, channel } = editingSubchannelState;
      const name = nameInp ? nameInp.value.trim() : '';
      if (name.length < 2) {
        showToast('Kanal adı en az 2 karakter olmalıdır.');
        return;
      }
      const desc = descInp ? descInp.value.trim() : '';
      const createType = (!channel && selectedType === 'text' && quietToggle && quietToggle.checked) ? 'quiet' : selectedType;
      const meta = getSubchannelTypeMeta(createType);
      const config = {
        url: urlInp ? urlInp.value.trim() : '',
        note: noteInp ? noteInp.value.trim() : '',
        platform: createType === 'facebook' ? (platformSel ? platformSel.value : 'facebook') : (createType === 'netflix' ? 'netflix' : ''),
        allow_member_links: allowLinksCb ? !!allowLinksCb.checked : true,
      };
      submitBtn.disabled = true;
      try {
        const endpoint = channel
          ? `/api/rooms/${encodeURIComponent(parentRoomId)}/subchannels/${encodeURIComponent(channel.id)}`
          : `/api/rooms/${encodeURIComponent(parentRoomId)}/subchannels`;
        const body = channel
          ? { handle: currentUser.handle, name, description: desc, config }
          : { handle: currentUser.handle, name, description: desc, channel_type: createType, icon: meta.icon, config };
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        const data = await res.json();
        if (data.ok && data.subchannel) {
          if (modal) modal.style.display = 'none';
          collapsedServerIds.delete(parentRoomId);
          showToast(channel ? `"${data.subchannel.name}" güncellendi.` : `"${data.subchannel.name}" kanalı oluşturuldu!`);
          if (!channel) {
            // Update local rooms immediately before switching so subHit resolves
            const rIdx = rooms.findIndex(r => r.id === parentRoomId);
            if (rIdx >= 0 && Array.isArray(data.subchannels)) {
              rooms[rIdx] = { ...rooms[rIdx], subchannels: data.subchannels };
              renderRoomsList();
            }
            await switchChat(data.subchannel.id, data.subchannel.name, false);
          }
        } else {
          showToast(data.error || 'İşlem başarısız oldu.');
        }
      } catch (e) {
        showToast('Alt kanal kaydedilirken hata oluştu.');
      } finally {
        syncSubmitDisabled();
      }
    });
  }

  // Poll Room Controls
  const subNewPollBtn = document.getElementById('sub-new-poll-btn');
  if (subNewPollBtn) {
    subNewPollBtn.addEventListener('click', () => {
      const openPollBtn = document.getElementById('open-poll-modal-btn');
      if (openPollBtn) openPollBtn.click();
    });
  }
  document.querySelectorAll('[data-poll-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      subPollFilterMode = btn.dataset.pollFilter || 'all';
      document.querySelectorAll('[data-poll-filter]').forEach(b => b.classList.toggle('active', b.dataset.pollFilter === subPollFilterMode));
      if (messagesContainer) {
        messagesContainer.classList.toggle('poll-only-mode', subPollFilterMode === 'polls');
      }
    });
  });

  // Cinema Workspace Controls
  document.querySelectorAll('[data-cinema-tab]').forEach(btn => {
    btn.addEventListener('click', () => setCinemaTab(btn.dataset.cinemaTab));
  });
  const cinemaOpenWatchBtn = document.getElementById('cinema-open-watch-panel-btn');
  if (cinemaOpenWatchBtn) {
    cinemaOpenWatchBtn.addEventListener('click', () => {
      if (watchTogetherPanel) watchTogetherPanel.style.display = 'flex';
      watchComposeMode = true;
      updateWatchControlsVisibility();
      if (watchUrlInput) watchUrlInput.focus();
    });
  }
  const cinemaVoiceBtn = document.getElementById('sub-cinema-voice-btn');
  if (cinemaVoiceBtn) {
    cinemaVoiceBtn.addEventListener('click', () => joinVoiceChannel(activeChat.id));
  }
  const cinemaCollapseBtn = document.getElementById('sub-cinema-collapse-btn');
  const cinemaBody = document.getElementById('sub-cinema-body');
  if (cinemaCollapseBtn && cinemaBody) {
    cinemaCollapseBtn.addEventListener('click', () => {
      const hidden = cinemaBody.style.display === 'none';
      cinemaBody.style.display = hidden ? 'block' : 'none';
      cinemaCollapseBtn.innerHTML = hidden ? '<i class="fa-solid fa-chevron-up"></i>' : '<i class="fa-solid fa-chevron-down"></i>';
    });
  }

  const shareStartBtn = document.getElementById('cinema-share-start-btn');
  const shareStopBtn = document.getElementById('cinema-share-stop-btn');
  const watchJoinBtn = document.getElementById('cinema-watch-join-btn');
  const watchLeaveBtn = document.getElementById('cinema-watch-leave-btn');
  const screenMuteBtn = document.getElementById('cinema-screen-mute-btn');
  const screenFsBtn = document.getElementById('cinema-screen-fs-btn');

  if (shareStartBtn) shareStartBtn.addEventListener('click', () => startGroupScreenShare(activeChat.id));
  if (shareStopBtn) shareStopBtn.addEventListener('click', () => stopGroupScreenShare(false));
  if (watchJoinBtn) watchJoinBtn.addEventListener('click', () => joinGroupScreenShare(activeChat.id));
  if (watchLeaveBtn) watchLeaveBtn.addEventListener('click', () => leaveGroupScreenShareViewer());
  if (screenMuteBtn) {
    screenMuteBtn.addEventListener('click', () => {
      cinemaScreenMuted = !cinemaScreenMuted;
      const vid = document.getElementById('cinema-screen-video');
      if (vid) vid.muted = cinemaScreenMuted;
      screenMuteBtn.innerHTML = cinemaScreenMuted
        ? '<i class="fa-solid fa-volume-xmark"></i> Sesi Aç'
        : '<i class="fa-solid fa-volume-high"></i> Sesi Kapat';
    });
  }
  if (screenFsBtn) {
    screenFsBtn.addEventListener('click', () => {
      const stage = document.getElementById('cinema-screen-stage');
      if (stage && stage.requestFullscreen) stage.requestFullscreen().catch(() => {});
    });
  }

  // Cinema & Social Link Add Handlers
  const cinemaLinkAddBtn = document.getElementById('cinema-link-add-btn');
  if (cinemaLinkAddBtn) {
    cinemaLinkAddBtn.addEventListener('click', async () => {
      if (!activeChat.parentRoomId || !activeChat.subchannel) return;
      const tInp = document.getElementById('cinema-link-title-input');
      const uInp = document.getElementById('cinema-link-url-input');
      const ok = await addSubchannelLink(activeChat.parentRoomId, activeChat.subchannel.id, tInp ? tInp.value : '', uInp ? uInp.value : '');
      if (ok) {
        if (tInp) tInp.value = '';
        if (uInp) uInp.value = '';
      }
    });
  }

  const socialLinkAddBtn = document.getElementById('social-link-add-btn');
  if (socialLinkAddBtn) {
    socialLinkAddBtn.addEventListener('click', async () => {
      if (!activeChat.parentRoomId || !activeChat.subchannel) return;
      const tInp = document.getElementById('social-link-title-input');
      const uInp = document.getElementById('social-link-url-input');
      const ok = await addSubchannelLink(activeChat.parentRoomId, activeChat.subchannel.id, tInp ? tInp.value : '', uInp ? uInp.value : '');
      if (ok) {
        if (tInp) tInp.value = '';
        if (uInp) uInp.value = '';
      }
    });
  }

  const socialCollapseBtn = document.getElementById('sub-social-collapse-btn');
  const socialBody = document.getElementById('sub-social-body');
  if (socialCollapseBtn && socialBody) {
    socialCollapseBtn.addEventListener('click', () => {
      const hidden = socialBody.style.display === 'none';
      socialBody.style.display = hidden ? 'block' : 'none';
      socialCollapseBtn.innerHTML = hidden ? '<i class="fa-solid fa-chevron-up"></i>' : '<i class="fa-solid fa-chevron-down"></i>';
    });
  }

  // Voice Subchannel Workspace Controls
  const svJoinBtn = document.getElementById('sub-voice-join-btn');
  const svMuteBtn = document.getElementById('sub-voice-mute-btn');
  const svDeafBtn = document.getElementById('sub-voice-deafen-btn');
  const svLeaveBtn = document.getElementById('sub-voice-leave-btn');
  const svShareBtn = document.getElementById('sub-voice-share-btn');
  const svWatchJoinBtn = document.getElementById('sub-voice-watch-join-btn');
  const svShareStopBtn = document.getElementById('sub-voice-share-stop-btn');

  if (svJoinBtn) svJoinBtn.addEventListener('click', () => joinVoiceChannel(activeChat.id));
  if (svMuteBtn) svMuteBtn.addEventListener('click', toggleVoiceMute);
  if (svDeafBtn) svDeafBtn.addEventListener('click', toggleVoiceDeafen);
  if (svLeaveBtn) svLeaveBtn.addEventListener('click', leaveVoiceChannel);
  if (svShareBtn) svShareBtn.addEventListener('click', () => startGroupScreenShare(activeChat.id));
  if (svWatchJoinBtn) svWatchJoinBtn.addEventListener('click', () => joinGroupScreenShare(activeChat.id));
  if (svShareStopBtn) svShareStopBtn.addEventListener('click', () => stopGroupScreenShare(false));

  initInviteAndBotsDock();
}

function showRoomInviteToast(inv) {
  if (!inv || !broadcastAlertContainer) return;
  const card = document.createElement('div');
  card.className = 'broadcast-alert-card room-invite-alert-card';
  const kindLbl = inv.room_kind === 'group' ? 'Grup Daveti' : 'Sunucu Daveti';
  const fromName = (inv.from_handle || '').split('#')[0] || 'Bir kullanıcı';
  card.innerHTML = `
    <div class="broadcast-alert-body">
      <strong><i class="fa-solid fa-envelope-open-text"></i> ${escapeHtml(kindLbl)}: ${escapeHtml(inv.room_name || '')}</strong>
      <small>${escapeHtml(fromName)} seni bu odaya davet etti.</small>
    </div>
    <div class="room-invite-toast-actions">
      <button type="button" class="broadcast-watch-btn accept">Katıl</button>
      <button type="button" class="broadcast-close-btn decline" title="Reddet"><i class="fa-solid fa-xmark"></i></button>
    </div>
  `;
  const removeCard = () => { if (card.parentNode) card.remove(); };
  card.querySelector('.accept').addEventListener('click', () => {
    removeCard();
    respondRoomInvite(inv.id, true);
  });
  card.querySelector('.decline').addEventListener('click', () => {
    removeCard();
    respondRoomInvite(inv.id, false);
  });
  broadcastAlertContainer.appendChild(card);
  playNotificationSound();
  setTimeout(removeCard, 12000);
}

function initInviteAndBotsDock() {
  const modal = document.getElementById('invite-member-modal');
  const closeBtn = document.getElementById('close-invite-modal-btn');
  const titleEl = document.getElementById('invite-modal-title');
  const inp = document.getElementById('invite-handle-input');
  const sendBtn = document.getElementById('send-room-invite-btn');
  const listEl = document.getElementById('invite-candidates-list');
  const linkFooter = document.getElementById('invite-link-footer');
  const copyLinkBtn = document.getElementById('invite-modal-copy-link-btn');

  let activeInviteRoom = null;

  const sendInviteTo = async (targetHandle) => {
    if (!activeInviteRoom) return;
    const clean = (targetHandle || '').trim();
    if (!clean || !clean.includes('#')) {
      showToast('Geçerli bir kullanıcı ID girin (ör: Ahmet#1234).');
      return;
    }
    try {
      const res = await fetch(`/api/rooms/${encodeURIComponent(activeInviteRoom.id)}/invite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ from_handle: currentUser.handle, to_handle: clean })
      });
      const data = await res.json();
      if (data.ok) {
        showToast(`${clean.split('#')[0]} için davet gönderildi!`);
        if (inp) inp.value = '';
      } else {
        showToast(data.error || 'Davet gönderilemedi.');
      }
    } catch (e) {
      showToast('Davet gönderilirken hata oluştu.');
    }
  };

  window.openInviteMemberModal = (roomObj) => {
    if (!modal || !roomObj) return;
    activeInviteRoom = roomObj;
    const isGroup = roomObj.room_kind === 'group';
    if (titleEl) titleEl.textContent = `${roomObj.name} — Üye Davet Et`;
    if (inp) inp.value = '';
    if (linkFooter) {
      linkFooter.style.display = (!isGroup && roomObj.invite_code) ? 'block' : 'none';
    }
    if (copyLinkBtn) {
      copyLinkBtn.onclick = () => {
        const url = `${location.origin}/?join=${encodeURIComponent(roomObj.id)}&code=${encodeURIComponent(roomObj.invite_code || '')}`;
        navigator.clipboard.writeText(url).then(() => showToast('Davet linki kopyalandı.')).catch(() => showToast(url));
      };
    }

    if (listEl) {
      listEl.innerHTML = '';
      const seen = new Set();
      const candidates = [];
      (friendsState.friends || []).forEach(f => {
        if (f.handle && !seen.has(f.handle.toLowerCase())) {
          seen.add(f.handle.toLowerCase());
          candidates.push({ handle: f.handle, username: f.handle.split('#')[0], color: f.color, avatar_url: f.avatar_url });
        }
      });
      if (candidates.length === 0) {
        listEl.innerHTML = '<div class="friends-empty">Ekli arkadaş bulunamadı. Yukarıdan ID ile davet gönderebilirsiniz.</div>';
      } else {
        candidates.forEach(c => {
          const row = document.createElement('div');
          row.className = 'friend-req-card';
          row.innerHTML = `
            <div class="avatar sm inv-av"></div>
            <div class="friend-req-info">
              <strong>${escapeHtml(c.username)}</strong>
              <small>${escapeHtml(c.handle)}</small>
            </div>
            <button type="button" class="feature-btn-secondary inv-send-one">Davet Et</button>
          `;
          setAvatarElement(row.querySelector('.inv-av'), c.username, c.color, c.avatar_url);
          row.querySelector('.inv-send-one').addEventListener('click', (e) => {
            e.currentTarget.disabled = true;
            e.currentTarget.textContent = 'Gönderildi';
            sendInviteTo(c.handle);
          });
          listEl.appendChild(row);
        });
      }
    }

    modal.style.display = 'flex';
    setTimeout(() => { if (inp) inp.focus(); }, 60);
  };

  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => { modal.style.display = 'none'; });
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });
  }
  if (sendBtn && inp) {
    sendBtn.addEventListener('click', () => sendInviteTo(inp.value));
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); sendInviteTo(inp.value); }
    });
  }

  initGroupInfoModal();
}

function initGroupInfoModal() {
  const modal = document.getElementById('group-info-modal');
  const closeBtn = document.getElementById('close-group-info-btn');
  const headingEl = document.getElementById('ginfo-modal-heading');
  const avatarEl = document.getElementById('ginfo-avatar');
  const avatarEditBtn = document.getElementById('ginfo-avatar-edit-btn');
  const avatarInput = document.getElementById('ginfo-avatar-input');
  const avatarRemoveBtn = document.getElementById('ginfo-avatar-remove-btn');
  const nameDisplay = document.getElementById('ginfo-name-display');
  const kindBadge = document.getElementById('ginfo-kind-badge');
  const descDisplay = document.getElementById('ginfo-desc-display');
  const editToggleBtn = document.getElementById('ginfo-edit-toggle-btn');
  const editForm = document.getElementById('ginfo-edit-form');
  const nameInput = document.getElementById('ginfo-name-input');
  const descInput = document.getElementById('ginfo-desc-input');
  const saveEditBtn = document.getElementById('ginfo-save-edit-btn');
  const cancelEditBtn = document.getElementById('ginfo-cancel-edit-btn');
  const inviteBtn = document.getElementById('ginfo-invite-btn');
  const settingsBtn = document.getElementById('ginfo-settings-btn');
  const leaveBtn = document.getElementById('ginfo-leave-btn');
  const deleteBtn = document.getElementById('ginfo-delete-btn');
  const membersCountEl = document.getElementById('ginfo-members-count');
  const adminsCountEl = document.getElementById('ginfo-admins-count');
  const membersListEl = document.getElementById('ginfo-members-list');

  let currentInfoRoom = null;
  let currentSettingsData = null;

  const syncLocalRoomView = (roomObj) => {
    if (!roomObj || !roomObj.id) return;
    const idx = rooms.findIndex(r => r.id === roomObj.id);
    if (idx >= 0) rooms[idx] = { ...rooms[idx], ...roomObj };
    renderRoomsList();
    if (activeChat.id === roomObj.id) {
      activeChat.name = roomObj.name || activeChat.name;
      if (activeChatTitle) activeChatTitle.textContent = activeChat.name;
      if (activeChatAvatar) {
        const hasPhoto = Boolean(roomObj.avatar_url);
        activeChatAvatar.innerHTML = renderRoomIconHtml(roomObj.icon, hasPhoto ? roomObj.avatar_url : '');
        activeChatAvatar.style.background = hasPhoto ? 'transparent' : 'var(--accent)';
      }
      if (activeChatStatus) {
        const lockTxt = roomObj.invite_only ? 'Davetle Özel Oda • ' : '';
        activeChatStatus.textContent = lockTxt + (roomObj.description || 'Herkes için sohbet odası');
      }
    }
  };

  const renderGroupInfoState = (st) => {
    if (!st || !st.room) return;
    currentSettingsData = st;
    currentInfoRoom = st.room;
    const r = st.room;
    const isOwner = Boolean(st.is_owner);
    const isAdmin = Boolean(st.is_admin || isOwner);
    const isGroup = r.room_kind === 'group';
    const members = Array.isArray(st.members) ? st.members : [];
    const adminsCount = members.filter(m => m.is_owner || m.is_admin).length;

    if (modal) modal.dataset.roomId = r.id;
    if (headingEl) headingEl.textContent = isGroup ? 'Grup Bilgisi' : 'Sunucu Bilgisi';
    if (avatarEl) {
      const hasPhoto = Boolean(r.avatar_url);
      avatarEl.innerHTML = renderRoomIconHtml(r.icon, hasPhoto ? r.avatar_url : '');
      avatarEl.style.background = hasPhoto ? 'transparent' : 'var(--accent)';
    }
    if (avatarEditBtn) avatarEditBtn.style.display = isAdmin ? 'inline-flex' : 'none';
    if (avatarRemoveBtn) avatarRemoveBtn.style.display = (isAdmin && r.avatar_url) ? 'inline-flex' : 'none';
    if (nameDisplay) nameDisplay.textContent = r.name || 'Grup';
    if (kindBadge) kindBadge.textContent = `${isGroup ? 'Grup' : 'Sunucu'} • ${members.length} üye`;
    if (descDisplay) {
      descDisplay.textContent = r.description || (isAdmin ? 'Açıklama eklemek için düzenle simgesine bas.' : '');
      descDisplay.style.display = (r.description || isAdmin) ? 'block' : 'none';
    }
    if (editToggleBtn) editToggleBtn.style.display = isAdmin ? 'inline-flex' : 'none';
    if (editForm && !isAdmin) editForm.style.display = 'none';

    if (settingsBtn) settingsBtn.style.display = isOwner ? 'flex' : 'none';
    if (deleteBtn) deleteBtn.style.display = isOwner ? 'flex' : 'none';
    if (leaveBtn) leaveBtn.style.display = !isOwner ? 'flex' : 'none';

    if (membersCountEl) membersCountEl.textContent = String(members.length);
    if (adminsCountEl) adminsCountEl.textContent = `${adminsCount} yönetici`;

    if (membersListEl) {
      membersListEl.innerHTML = '';
      members.forEach(mem => {
        const row = document.createElement('div');
        row.className = 'ginfo-member-row';

        let rolePill = '';
        if (mem.is_owner) {
          rolePill = '<span class="ginfo-role-pill owner">👑 Kurucu</span>';
        } else if (mem.is_admin) {
          rolePill = '<span class="ginfo-role-pill admin">🛡️ Yönetici</span>';
        }

        const isSelf = currentUser && currentUser.handle && mem.handle.toLowerCase() === currentUser.handle.toLowerCase();
        const statusTxt = mem.online ? '🟢 Çevrimiçi' : '⚫ Çevrimdışı';

        row.innerHTML = `
          <div class="avatar sm ginfo-mem-av"></div>
          <div class="ginfo-member-info">
            <div class="ginfo-member-top">
              <span class="ginfo-member-name">${escapeHtml(mem.username || mem.handle.split('#')[0])}${isSelf ? ' (Sen)' : ''}</span>
              ${rolePill}
            </div>
            <div class="ginfo-member-sub">
              <span>${statusTxt}</span>
              <span>• ${escapeHtml(mem.handle)}</span>
            </div>
          </div>
          <div class="ginfo-member-actions"></div>
        `;
        setAvatarElement(row.querySelector('.ginfo-mem-av'), mem.username || mem.handle, mem.color, mem.avatar_url);

        const infoClickArea = row.querySelector('.ginfo-member-info');
        if (infoClickArea) {
          infoClickArea.addEventListener('click', () => {
            if (typeof openUserProfileCard === 'function') {
              openUserProfileCard(mem.handle);
            }
          });
        }

        const actionsEl = row.querySelector('.ginfo-member-actions');
        if (actionsEl && !mem.is_owner && !isSelf) {
          if (isOwner) {
            const adminBtn = document.createElement('button');
            adminBtn.type = 'button';
            adminBtn.className = 'ginfo-mem-btn';
            adminBtn.innerHTML = mem.is_admin
              ? '<i class="fa-solid fa-user-minus"></i> Yön. Al'
              : '<i class="fa-solid fa-shield-halved"></i> Yönetici Yap';
            adminBtn.addEventListener('click', async (e) => {
              e.stopPropagation();
              try {
                const res = await fetch(`/api/rooms/${encodeURIComponent(r.id)}/admin`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    handle: currentUser.handle,
                    target_handle: mem.handle,
                    is_admin: !mem.is_admin
                  })
                });
                const updated = await res.json();
                if (updated && updated.ok) {
                  showToast(mem.is_admin ? 'Yöneticilik alındı.' : `${mem.username} grup yöneticisi yapıldı!`);
                  syncLocalRoomView(updated.room);
                  renderGroupInfoState(updated);
                } else {
                  showToast((updated && updated.error) || 'İşlem başarısız.');
                }
              } catch (err) {
                showToast('Yönetici güncellenemedi.');
              }
            });
            actionsEl.appendChild(adminBtn);
          }

          if (isOwner || (isAdmin && !mem.is_admin)) {
            const kickBtn = document.createElement('button');
            kickBtn.type = 'button';
            kickBtn.className = 'ginfo-mem-btn danger';
            kickBtn.title = 'Gruptan Çıkar';
            kickBtn.innerHTML = '<i class="fa-solid fa-user-xmark"></i> Çıkar';
            kickBtn.addEventListener('click', async (e) => {
              e.stopPropagation();
              if (!confirm(`${mem.username || mem.handle} kişisini gruptan çıkarmak istediğine emin misin?`)) return;
              try {
                const res = await fetch(`/api/rooms/${encodeURIComponent(r.id)}/kick`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    handle: currentUser.handle,
                    target_handle: mem.handle
                  })
                });
                const updated = await res.json();
                if (updated && updated.ok) {
                  showToast('Üye gruptan çıkarıldı.');
                  syncLocalRoomView(updated.room);
                  renderGroupInfoState(updated);
                } else {
                  showToast((updated && updated.error) || 'Üye çıkarılamadı.');
                }
              } catch (err) {
                showToast('Üye çıkarılırken hata oluştu.');
              }
            });
            actionsEl.appendChild(kickBtn);
          }
        }
        membersListEl.appendChild(row);
      });
    }
  };

  window.openGroupInfoModal = async (roomId, silent = false) => {
    const targetId = roomId || activeChat.parentRoomId || activeChat.id;
    if (!targetId || activeChat.isDirect || !modal) return;
    if (editForm && !silent) editForm.style.display = 'none';
    if (!silent) modal.style.display = 'flex';
    try {
      const res = await fetch(`/api/rooms/${encodeURIComponent(targetId)}/settings?handle=${encodeURIComponent(currentUser.handle || '')}`);
      const st = await res.json();
      if (st && st.ok) {
        renderGroupInfoState(st);
      } else if (!silent) {
        showToast((st && st.error) || 'Grup bilgileri alınamadı.');
      }
    } catch (e) {
      if (!silent) showToast('Grup bilgileri yüklenemedi.');
    }
  };

  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => { modal.style.display = 'none'; });
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });
  }

  if (avatarEditBtn && avatarInput) {
    avatarEditBtn.addEventListener('click', () => avatarInput.click());
    avatarInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      avatarInput.value = '';
      if (!file || !currentInfoRoom) return;
      try {
        const fd = new FormData();
        fd.append('file', file);
        const upRes = await fetch('/api/rooms/avatar', { method: 'POST', body: fd });
        const upData = await upRes.json();
        if (!upData || !upData.ok || !upData.avatar_url) {
          showToast((upData && upData.error) || 'Fotoğraf yüklenemedi.');
          return;
        }
        const saveRes = await fetch(`/api/rooms/${encodeURIComponent(currentInfoRoom.id)}/settings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ handle: currentUser.handle, avatar_url: upData.avatar_url })
        });
        const saved = await saveRes.json();
        if (saved && saved.ok) {
          showToast('Grup profil fotoğrafı güncellendi!');
          syncLocalRoomView(saved.room);
          renderGroupInfoState(saved);
        } else {
          showToast((saved && saved.error) || 'Fotoğraf kaydedilemedi.');
        }
      } catch (err) {
        showToast('Fotoğraf güncellenirken hata oluştu.');
      }
    });
  }

  if (avatarRemoveBtn) {
    avatarRemoveBtn.addEventListener('click', async () => {
      if (!currentInfoRoom) return;
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(currentInfoRoom.id)}/settings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ handle: currentUser.handle, avatar_url: '' })
        });
        const saved = await res.json();
        if (saved && saved.ok) {
          showToast('Grup profil fotoğrafı kaldırıldı.');
          syncLocalRoomView(saved.room);
          renderGroupInfoState(saved);
        }
      } catch (e) {}
    });
  }

  if (editToggleBtn && editForm) {
    editToggleBtn.addEventListener('click', () => {
      const isOpen = editForm.style.display === 'flex';
      if (isOpen) {
        editForm.style.display = 'none';
        return;
      }
      if (nameInput && currentInfoRoom) nameInput.value = currentInfoRoom.name || '';
      if (descInput && currentInfoRoom) descInput.value = currentInfoRoom.description || '';
      editForm.style.display = 'flex';
      if (nameInput) nameInput.focus();
    });
  }
  if (cancelEditBtn && editForm) {
    cancelEditBtn.addEventListener('click', () => { editForm.style.display = 'none'; });
  }
  if (saveEditBtn) {
    saveEditBtn.addEventListener('click', async () => {
      if (!currentInfoRoom) return;
      const newName = (nameInput ? nameInput.value : '').trim();
      const newDesc = (descInput ? descInput.value : '').trim();
      if (newName.length < 2) {
        showToast('Grup adı en az 2 karakter olmalıdır.');
        return;
      }
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(currentInfoRoom.id)}/settings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ handle: currentUser.handle, name: newName, description: newDesc })
        });
        const saved = await res.json();
        if (saved && saved.ok) {
          showToast('Grup bilgileri güncellendi!');
          if (editForm) editForm.style.display = 'none';
          syncLocalRoomView(saved.room);
          renderGroupInfoState(saved);
        } else {
          showToast((saved && saved.error) || 'Bilgiler güncellenemedi.');
        }
      } catch (e) {
        showToast('Bilgiler güncellenemedi.');
      }
    });
  }

  if (inviteBtn) {
    inviteBtn.addEventListener('click', () => {
      if (!currentInfoRoom) return;
      if (modal) modal.style.display = 'none';
      if (typeof window.openInviteMemberModal === 'function') {
        window.openInviteMemberModal(currentInfoRoom);
      }
    });
  }

  if (settingsBtn) {
    settingsBtn.addEventListener('click', () => {
      if (!currentInfoRoom) return;
      if (modal) modal.style.display = 'none';
      if (typeof window.openServerSettingsModal === 'function') {
        window.openServerSettingsModal(currentInfoRoom.id);
      }
    });
  }

  if (leaveBtn) {
    leaveBtn.addEventListener('click', async () => {
      if (!currentInfoRoom) return;
      if (!confirm(`"${currentInfoRoom.name}" grubundan ayrılmak istediğine emin misin?`)) return;
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(currentInfoRoom.id)}/leave`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ handle: currentUser.handle })
        });
        const data = await res.json();
        if (data && data.ok) {
          showToast('Gruptan ayrıldınız.');
          if (modal) modal.style.display = 'none';
          if (Array.isArray(data.rooms)) {
            rooms = data.rooms;
          } else {
            rooms = rooms.filter(r => r.id !== currentInfoRoom.id);
          }
          renderRoomsList();
          await selectFirstAvailableRoomOrEmpty();
        } else {
          showToast((data && data.error) || 'Gruptan ayrılınamadı.');
        }
      } catch (e) {
        showToast('İşlem başarısız.');
      }
    });
  }

  if (deleteBtn) {
    deleteBtn.addEventListener('click', async () => {
      if (!currentInfoRoom) return;
      if (!confirm(`"${currentInfoRoom.name}" grubunu/sunucusunu kalıcı olarak silmek istediğine emin misin?`)) return;
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(currentInfoRoom.id)}?handle=${encodeURIComponent(currentUser.handle)}`, {
          method: 'DELETE'
        });
        const data = await res.json();
        if (data && data.ok) {
          showToast('Silindi.');
          if (modal) modal.style.display = 'none';
          rooms = rooms.filter(r => r.id !== currentInfoRoom.id);
          renderRoomsList();
          await selectFirstAvailableRoomOrEmpty();
        } else {
          showToast((data && data.error) || 'Silinemedi.');
        }
      } catch (e) {
        showToast('Silinirken hata oluştu.');
      }
    });
  }
}

// ==================== GENERAL HELPERS ====================
function openImageModal(url) {
  if (modalImg) modalImg.src = url;
  if (imageModal) imageModal.style.display = 'flex';
}

function getInitials(name) {
  if (!name) return '?';
  const clean = name.split('#')[0].trim();
  const parts = clean.split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

function stringToColor(str) {
  if (!str) return '#10b981';
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colors = ['#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#06b6d4', '#ef4444', '#14b8a6'];
  return colors[Math.abs(hash) % colors.length];
}

function escapeHtml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function linkify(text) {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  return text.replace(urlRegex, (url) => {
    return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="msg-link">${url}</a>`;
  });
}

function formatBytes(bytes, decimals = 1) {
  if (!bytes) return '0 B';
  if (typeof bytes === 'string' && isNaN(Number(bytes))) return bytes;
  const num = Number(bytes);
  if (!num) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(num) / Math.log(k));
  return parseFloat((num / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function scrollToMessage(msgId) {
  const row = document.querySelector(`.message-row[data-msg-id="${msgId}"]`);
  if (row) {
    row.scrollIntoView({ behavior: 'smooth', block: 'center' });
    row.classList.add('highlighted');
    setTimeout(() => row.classList.remove('highlighted'), 2000);
  }
}

function createAudioPlayerHTML(url) {
  return `
    <div class="voice-player">
      <audio src="${url}" controls preload="metadata"></audio>
    </div>
  `;
}

function updateDesktopActivityPreview() {
  const preview = document.getElementById('desktop-activity-preview');
  if (!preview) return;
  if (!desktopActivityEnabled) {
    preview.textContent = 'Paylaşım kapalı — normal profil durumun gösteriliyor.';
    return;
  }
  if (lastDesktopActivity && lastDesktopActivity.active && lastDesktopActivity.label) {
    preview.textContent = `Şu an algılanan: ${lastDesktopActivity.label}`;
    return;
  }
  preview.textContent = 'Açık masaüstü uygulaması bekleniyor...';
}

function applyDesktopActivityStatus(activity) {
  lastDesktopActivity = activity || null;
  updateDesktopActivityPreview();

  if (!window.chatDesktop || !window.chatDesktop.isDesktop) return;
  const targetStatus = (desktopActivityEnabled && activity && activity.active && activity.label)
    ? String(activity.label).slice(0, 50)
    : (manualBaseStatus || 'Müsait');

  if (currentUser.status_text === targetStatus && socket && socket.readyState !== WebSocket.OPEN) return;

  const changed = currentUser.status_text !== targetStatus;
  currentUser.status_text = targetStatus;
  localStorage.setItem('chat_status_text', targetStatus);
  refreshMyProfileUI();

  if (currentUser.username && socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      action: 'update_profile',
      status_text: targetStatus,
      color: currentUser.color
    }));
  } else if (changed) {
    renderUsersList();
  }
}

function initDesktopActivityBridge() {
  if (!window.chatDesktop || !window.chatDesktop.isDesktop) return;
  const section = document.getElementById('desktop-activity-section');
  const toggle = document.getElementById('desktop-activity-toggle');
  if (section) section.style.display = 'block';

  window.chatDesktop.getActivityEnabled().then((enabled) => {
    desktopActivityEnabled = Boolean(enabled);
    if (toggle) toggle.checked = desktopActivityEnabled;
    updateDesktopActivityPreview();
    return window.chatDesktop.getCurrentActivity();
  }).then((initialActivity) => {
    if (initialActivity) applyDesktopActivityStatus(initialActivity);
  }).catch(() => {});

  if (toggle) {
    toggle.addEventListener('change', () => {
      const next = Boolean(toggle.checked);
      window.chatDesktop.setActivityEnabled(next).then((saved) => {
        desktopActivityEnabled = Boolean(saved);
        toggle.checked = desktopActivityEnabled;
        if (!desktopActivityEnabled) {
          applyDesktopActivityStatus({ active: false, label: '', kind: 'idle' });
        } else {
          window.chatDesktop.getCurrentActivity().then((act) => applyDesktopActivityStatus(act)).catch(() => {});
        }
      }).catch(() => {});
    });
  }

  window.chatDesktop.onActivityChange((activity) => {
    applyDesktopActivityStatus(activity);
  });
}

// Start application when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
