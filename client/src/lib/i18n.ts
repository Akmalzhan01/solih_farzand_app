import { useAuthStore } from '@/store/auth.store'
import type { Lang } from '@/types'

const translations = {
  // ── Navbar ──────────────────────────────────────────────────────────────────
  nav_courses:        { uz: 'Kurslar',   ru: 'Курсы',       ky: 'Курстар' },
  nav_leaderboard:    { uz: 'Reyting',   ru: 'Рейтинг',     ky: 'Рейтинг' },
  nav_profile:        { uz: 'Profil',    ru: 'Профиль',     ky: 'Профил' },
  nav_logout:         { uz: 'Chiqish',   ru: 'Выйти',       ky: 'Чыгуу' },
  nav_login:          { uz: 'Kirish',    ru: 'Войти',       ky: 'Кирүү' },

  // ── Home ────────────────────────────────────────────────────────────────────
  home_welcome:             { uz: 'Xush kelibsiz',             ru: 'Добро пожаловать',          ky: 'Кош келиңиз' },
  home_continue_learning:   { uz: "O'rganishni davom eting",   ru: 'Продолжайте обучение',      ky: 'Окууну улантыңыз' },
  home_streak_days:         { uz: 'kun streak',                ru: 'дней streak',               ky: 'күн streak' },
  home_view_courses:        { uz: "Kurslarni ko'rish",         ru: 'Смотреть курсы',            ky: 'Курстарды көрүү' },
  home_madrasa_welcome:     { uz: 'Online madrasaga xush kelibsiz', ru: 'Добро пожаловать в онлайн-медресе', ky: 'Онлайн мадрасага кош келиңиз' },
  home_tagline:             { uz: "Islomni o'rganing —",       ru: 'Изучайте ислам —',          ky: 'Исламды үйрөнүңүз —' },
  home_everyday:            { uz: 'har kuni',                  ru: 'каждый день',               ky: 'күн сайын' },
  home_description:         { uz: "Qur'on, Hadis, Fiqh va boshqa ko'plab mavzularda bepul darslar. O'zbek, Rus va Qirg'iz tillarida.", ru: "Бесплатные уроки по Корану, Хадисам, Фикху и другим темам. На узбекском, русском и кыргызском языках.", ky: "Куран, Хадис, Фикх жана башка темалар боюнча акысыз сабактар. Өзбек, орус жана кыргыз тилдеринде." },
  home_start_free:          { uz: 'Bepul boshlash',            ru: 'Начать бесплатно',          ky: 'Бекер баштоо' },
  home_stats_students:      { uz: "O'quvchilar",               ru: 'Студенты',                  ky: 'Окуучулар' },
  home_stats_courses:       { uz: 'Kurslar',                   ru: 'Курсы',                     ky: 'Курстар' },
  home_stats_lang:          { uz: 'Til',                       ru: 'Язык',                      ky: 'Тил' },
  home_categories:          { uz: 'Kategoriyalar',             ru: 'Категории',                 ky: 'Категориялар' },
  home_latest_courses:      { uz: "So'nggi kurslar",           ru: 'Последние курсы',           ky: 'Акыркы курстар' },
  home_see_all:             { uz: 'Barchasi',                  ru: 'Все',                       ky: 'Баары' },
  home_cta_title:           { uz: 'Bugun boshlang!',           ru: 'Начните сегодня!',          ky: 'Бүгүн баштаңыз!' },
  home_cta_desc:            { uz: 'Hisob ochish bepul. Hech qanday kredit karta talab etilmaydi.', ru: 'Создание аккаунта бесплатно. Кредитная карта не требуется.', ky: 'Аккаунт ачуу акысыз. Кредит карта талап кылынбайт.' },
  home_cta_btn:             { uz: 'Bepul hisob ochish',        ru: 'Создать аккаунт бесплатно', ky: 'Бекер аккаунт ачуу' },

  // ── Courses ─────────────────────────────────────────────────────────────────
  courses_banner_title:     { uz: "Islom ilmlarini\no'rganing 📖",   ru: "Изучайте\nисламские науки 📖",     ky: "Ислам илимдерин\nүйрөнүңүз 📖" },
  courses_banner_desc:      { uz: "Qur'on, hadis, fiqh va arabcha darslar — bolalar uchun qiziqarli formatda.", ru: "Уроки Корана, хадисов, фикха и арабского — в увлекательном формате для детей.", ky: "Куран, хадис, фикх жана арабча сабактар — балдар үчүн кызыктуу форматта." },
  courses_xp_system:        { uz: 'XP tizimi',                ru: 'Система XP',                ky: 'XP тутуму' },
  courses_free:             { uz: 'Bepul',                    ru: 'Бесплатно',                 ky: 'Акысыз' },
  courses_search:           { uz: 'Kurs qidiring...',         ru: 'Поиск курсов...',           ky: 'Курс издөө...' },
  courses_all_categories:   { uz: 'Barcha kategoriyalar',     ru: 'Все категории',             ky: 'Бардык категориялар' },
  courses_all_levels:       { uz: 'Barcha darajalar',         ru: 'Все уровни',                ky: 'Бардык деңгээлдер' },
  courses_not_found:        { uz: 'Kurs topilmadi',           ru: 'Курсы не найдены',          ky: 'Курс табылган жок' },
  courses_found:            { uz: 'ta kurs topildi',          ru: 'курсов найдено',            ky: 'курс табылды' },

  // ── CourseDetail ────────────────────────────────────────────────────────────
  course_not_found:         { uz: 'Kurs topilmadi',           ru: 'Курс не найден',            ky: 'Курс табылган жок' },
  course_teacher:           { uz: "O'qituvchi",               ru: 'Преподаватель',             ky: 'Мугалим' },
  course_not_enrolled:      { uz: "Ro'yxatdasiz",             ru: 'Не записан',                ky: 'Катталган эмес' },
  course_lessons:           { uz: 'dars',                     ru: 'урок',                      ky: 'сабак' },
  course_enrolling:         { uz: "Qo'shilmoqda...",          ru: 'Присоединение...',          ky: 'Кошулуп жатат...' },
  course_enroll_btn:        { uz: "🚀 Kursga yozilish — Bepul", ru: "🚀 Записаться — Бесплатно", ky: "🚀 Кургка жазылуу — Акысыз" },
  course_section:           { uz: "Bo'lim",                   ru: 'Раздел',                    ky: 'Бөлүм' },
  course_section_locked:    { uz: "Bo'lim tugamagan",         ru: 'Раздел не завершён',        ky: 'Бөлүм аяктаган жок' },
  course_chest_open:        { uz: 'Ochish uchun bosing!',     ru: 'Нажмите, чтобы открыть!',  ky: 'Ачуу үчүн басыңыз!' },
  course_xp_earned:         { uz: 'XP olindi!',               ru: 'XP получено!',              ky: 'XP алынды!' },
  course_enrolled:          { uz: "Ro'yxatdasiz",             ru: 'Вы записаны',               ky: 'Катталгансыз' },

  // ── Lesson ──────────────────────────────────────────────────────────────────
  lesson_saving:            { uz: 'Natijalar saqlanmoqda...', ru: 'Сохранение результатов...', ky: 'Натыйжалар сакталууда...' },
  lesson_congrats:          { uz: 'Barakalla!',               ru: 'Барака Аллах!',             ky: 'Барака Аллах!' },
  lesson_completed:         { uz: 'Dars muvaffaqiyatli tugallandi', ru: 'Урок успешно завершён', ky: 'Сабак ийгиликтүү аяктады' },
  lesson_points:            { uz: 'ball',                     ru: 'баллов',                    ky: 'балл' },
  lesson_xp_added:          { uz: "qo'shildi!",               ru: 'добавлено!',                ky: 'кошулду!' },
  lesson_quote:             { uz: '"Ilm o\'rganish — eng yaxshi ibodat."', ru: '"Учёба — лучшее поклонение."', ky: '"Билим алуу — эң жакшы ибадат."' },
  lesson_next:              { uz: 'Keyingi darsga →',         ru: 'Следующий урок →',          ky: 'Кийинки сабакка →' },
  lesson_next_btn:          { uz: 'Keyingi →',                ru: 'Следующий →',               ky: 'Кийинки →' },
  lesson_retry_mistakes:    { uz: '🔄 Xatolarni takrorlash',  ru: '🔄 Повторить ошибки',       ky: '🔄 Каталарды кайталоо' },
  lesson_finish:            { uz: 'Yakunlash',                ru: 'Завершить',                 ky: 'Жыйынтыктоо' },
  lesson_start:             { uz: 'BOSHLASH',                 ru: 'НАЧАТЬ',                    ky: 'БАШТОО' },
  lesson_not_found:         { uz: 'Dars topilmadi',           ru: 'Урок не найден',            ky: 'Сабак табылган жок' },
  lesson_locked_title:      { uz: 'Bu dars hali ochilmagan',  ru: 'Этот урок ещё не открыт',  ky: 'Бул сабак азыр ачылган жок' },
  lesson_locked_desc:       { uz: 'Oldingi darsni tugatgach, bu dars ochiladi.', ru: 'Сначала завершите предыдущий урок.', ky: 'Мурунку сабакты бүткөндөн кийин ачылат.' },
  lesson_back:              { uz: '← Kursga qaytish',         ru: '← К курсу',                ky: '← Курска кайтуу' },
  lesson_saving_btn:        { uz: 'Saqlanmoqda...',           ru: 'Сохранение...',             ky: 'Сакталууда...' },
  lesson_finish_btn:        { uz: '✓ Darsni tugatdim',        ru: '✓ Урок завершён',           ky: '✓ Сабакты бүттүм' },
  lesson_cards_title:       { uz: '🃏 Kartochkalar',          ru: '🃏 Карточки',               ky: '🃏 Карточкалар' },
  lesson_exercises_title:   { uz: '📝 Mashqlar',              ru: '📝 Упражнения',             ky: '📝 Машыгуулар' },

  // ── Matching & True/False ────────────────────────────────────────────────────
  match_all_correct:        { uz: "Hammasi to'g'ri!",         ru: 'Все правильно!',            ky: 'Баары туура!' },
  match_select_hint:        { uz: "So'zni tanlang, keyin uning juftini bosing", ru: 'Выберите слово, затем нажмите на его пару', ky: 'Сөздү тандаңыз, анан жубун басыңыз' },
  fill_blank_hint:          { uz: "📝 Bo'shliqni to'ldiring", ru: '📝 Заполните пропуск',      ky: '📝 Боштукту толтуруңуз' },
  review_round_msg:         { uz: "Xato javoblar takrorlanmoqda — hammasi to'g'ri bo'lgunicha davom etadi", ru: 'Повтор ошибок — продолжается до правильных ответов', ky: 'Ката жооптор кайталанат — баары туура болгунча уланат' },
  trueFalse_correct:        { uz: "✓ To'g'ri!",               ru: '✓ Правильно!',             ky: '✓ Туура!' },
  trueFalse_wrong:          { uz: "✗ Noto'g'ri",              ru: '✗ Неверно',                ky: '✗ Туура эмес' },

  // ── Flashcard ───────────────────────────────────────────────────────────────
  flashcard_front:          { uz: 'Old tomoni',               ru: 'Лицевая сторона',           ky: 'Алд тарабы' },
  flashcard_tap:            { uz: "Ko'rish uchun bosing 👆",   ru: 'Нажмите, чтобы открыть 👆', ky: 'Көрүү үчүн басыңыз 👆' },
  flashcard_back:           { uz: 'Orqa tomoni',              ru: 'Оборотная сторона',         ky: 'Арт тарабы' },
  flashcard_review:         { uz: "Qayta ko'rish",            ru: 'Просмотреть снова',         ky: 'Кайра карап чыгуу' },
  flashcard_dont_know:      { uz: '✗ Bilmadim',               ru: '✗ Не знаю',                 ky: '✗ Билбедим' },
  flashcard_know:           { uz: '✓ Bildim',                 ru: '✓ Знаю',                    ky: '✓ Билем' },

  // ── Login ───────────────────────────────────────────────────────────────────
  login_subtitle:           { uz: 'Ilm olishni davom eting',  ru: 'Продолжайте учиться',       ky: 'Билимди улантыңыз' },
  login_welcome:            { uz: 'Xush kelibsiz!',           ru: 'Добро пожаловать!',         ky: 'Кош келиңиз!' },
  login_subtitle2:          { uz: 'Hisobingizga kiring',      ru: 'Войдите в свой аккаунт',    ky: 'Аккаунтуңузга кириңиз' },
  login_password:           { uz: 'Parol',                    ru: 'Пароль',                    ky: 'Сырсөз' },
  login_loading:            { uz: 'Kirilmoqda...',            ru: 'Вход...',                   ky: 'Кирилүүдө...' },
  login_btn:                { uz: 'Kirish',                   ru: 'Войти',                     ky: 'Кирүү' },
  login_or:                 { uz: 'yoki',                     ru: 'или',                       ky: 'же' },
  login_no_account:         { uz: "Hisob yo'qmi?",            ru: 'Нет аккаунта?',             ky: 'Аккаунт жокпу?' },
  login_register_link:      { uz: "Ro'yxatdan o'ting",        ru: 'Зарегистрироваться',        ky: 'Катталуу' },
  login_error:              { uz: "Email yoki parol noto'g'ri.", ru: 'Неверный email или пароль.', ky: 'Email же сырсөз туура эмес.' },
  login_admin_error:        { uz: 'Admin paneldan foydalaning.', ru: 'Используйте панель администратора.', ky: 'Администратор панелин колдонуңуз.' },

  // ── Register ────────────────────────────────────────────────────────────────
  register_subtitle:        { uz: 'Bepul hisob yarating',     ru: 'Создайте бесплатный аккаунт', ky: 'Акысыз аккаунт жасаңыз' },
  register_title:           { uz: "Ro'yxatdan o'ting",        ru: 'Зарегистрируйтесь',         ky: 'Катталыңыз' },
  register_subtitle2:       { uz: 'Bir necha soniyada tayyor', ru: 'Готово за несколько секунд', ky: 'Бир нече секундада даяр' },
  register_name:            { uz: 'Ism',                      ru: 'Имя',                       ky: 'Аты' },
  register_name_placeholder:{ uz: "To'liq ismingiz",          ru: 'Ваше полное имя',           ky: 'Толук атыңыз' },
  register_lang:            { uz: 'Til',                      ru: 'Язык',                      ky: 'Тил' },
  register_loading:         { uz: "Ro'yxatdan o'tilmoqda...", ru: 'Регистрация...',            ky: 'Катталуудa...' },
  register_btn:             { uz: 'Hisob yaratish',           ru: 'Создать аккаунт',           ky: 'Аккаунт жасоо' },
  register_has_account:     { uz: 'Hisob bormi?',             ru: 'Уже есть аккаунт?',         ky: 'Аккаунтуңуз барбы?' },
  register_login_link:      { uz: 'Kirish',                   ru: 'Войти',                     ky: 'Кирүү' },
  register_error:           { uz: "Bu email allaqachon ro'yxatdan o'tgan bo'lishi mumkin.", ru: 'Этот email уже может быть зарегистрирован.', ky: 'Бул email мурунтан эле катталган болушу мүмкүн.' },

  // ── Validation ──────────────────────────────────────────────────────────────
  val_email:                { uz: "To'g'ri email kiriting",   ru: 'Введите правильный email',  ky: 'Туура email жазыңыз' },
  val_min2:                 { uz: 'Kamida 2 ta belgi',        ru: 'Минимум 2 символа',         ky: 'Жок дегенде 2 белги' },
  val_min6:                 { uz: 'Kamida 6 ta belgi',        ru: 'Минимум 6 символов',        ky: 'Жок дегенде 6 белги' },

  // ── Profile ─────────────────────────────────────────────────────────────────
  profile_student:          { uz: "O'quvchi",                 ru: 'Студент',                   ky: 'Окуучу' },
  profile_in_progress:      { uz: 'Jarayonda',                ru: 'В процессе',                ky: 'Жүрүүдө' },
  profile_completed:        { uz: 'Tugatilgan',               ru: 'Завершено',                 ky: 'Аяктаган' },
  profile_my_courses:       { uz: 'Mening kurslarim',         ru: 'Мои курсы',                 ky: 'Менин курстарым' },
  profile_logout:           { uz: 'Chiqish',                  ru: 'Выйти',                     ky: 'Чыгуу' },

  // ── Leaderboard ─────────────────────────────────────────────────────────────
  lb_title:                 { uz: 'Reyting',                  ru: 'Рейтинг',                   ky: 'Рейтинг' },
  lb_subtitle:              { uz: "Top 50 o'quvchi XP bo'yicha", ru: 'Топ 50 студентов по XP', ky: 'XP боюнча топ 50 окуучу' },
  lb_you:                   { uz: '(Siz)',                    ru: '(Вы)',                      ky: '(Сиз)' },
  lb_days:                  { uz: 'kun',                      ru: 'дн.',                       ky: 'күн' },

  // ── Footer ──────────────────────────────────────────────────────────────────
  footer_pages:             { uz: 'Sahifalar',                ru: 'Страницы',                  ky: 'Барактар' },
  footer_info:              { uz: "Ma'lumot",                 ru: 'Информация',                ky: 'Маалымат' },
  footer_desc:              { uz: "Islomiy bilimlarni o'rganing — Qur'on, Hadis, Fiqh va boshqa mavzularda bepul darslar.", ru: "Изучайте исламские знания — бесплатные уроки по Корану, Хадисам, Фикху и другим темам.", ky: "Ислам билимдерин үйрөнүңүз — Куран, Хадис, Фикх жана башка темалар боюнча акысыз сабактар." },
  footer_free_courses:      { uz: 'Bepul kurslar',            ru: 'Бесплатные курсы',          ky: 'Акысыз курстар' },
  footer_xp_system:         { uz: 'XP va reyting tizimi',     ru: 'Система XP и рейтингов',    ky: 'XP жана рейтинг тутуму' },
  footer_rights:            { uz: 'Barcha huquqlar himoyalangan.', ru: 'Все права защищены.',  ky: 'Бардык укуктар корголгон.' },
  footer_quote:             { uz: "Bilim — eng yaxshi sadaqa.", ru: 'Знание — лучшая благотворительность.', ky: 'Билим — эң жакшы садака.' },
} as const

export type TKey = keyof typeof translations

export function useT() {
  const lang = useAuthStore(s => s.lang)
  return (key: TKey): string => translations[key][lang] ?? translations[key].uz
}

export function tLang(key: TKey, lang: Lang): string {
  return translations[key][lang] ?? translations[key].uz
}
