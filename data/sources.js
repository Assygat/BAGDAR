// Источники всех цифр в продукте. Каждый факт в других файлах ссылается сюда по ключу.
// checked — дата, когда мы открыли источник и сверили цифру.
// published — дата публикации. Если её нет, источник её не показывает или страница постоянно обновляется.
export const SOURCES = {
  ptkReply: {
    title: 'Ответ представителя Политехнического колледжа корпорации «Казахмыс» команде BAĞDAR, 16.12.2026 (без имени и контактов)',
    url: 'https://github.com/Assygat/BAGDAR/blob/main/docs/%D0%96%D0%A3%D0%A0%D0%9D%D0%90%D0%9B%D0%AB.md',
    type: 'ответ представителя колледжа команде, записан в журнале', checked: '2026-12-16', published: '2026-12-16',
  },
  city2025: {
    title: 'Ревизионная комиссия по Карагандинской области. Отчёт об исполнении бюджета г. Балхаш за 2025 год',
    url: 'https://www.gov.kz/api/v1/public/assets/2026/4/27/3fea5eed69c792eebb1854304de3df98_original.1567981.pdf',
    type: 'официальный отчёт', checked: '2026-12-13', published: '2026-04-27',
  },
  statRegion: {
    title: 'Бюро национальной статистики. Карагандинская область',
    url: 'https://stat.gov.kz/ru/region/karagandy/',
    type: 'официальная статистика', checked: '2026-12-13',
  },
  enbekForecast: {
    title: 'Enbek.kz. Среднесрочный прогноз потребности в кадрах на 2026–2035 годы',
    url: 'https://enbek.kz/ru/analytical-data/94',
    type: 'официальный прогноз, базовый сценарий, вся страна', checked: '2026-12-13', published: '2026-04-17',
  },
  juz40: {
    title: 'Опрос JUZ40, 13 246 школьников, в изложении Digital Business, 22.10.2026',
    url: 'https://digitalbusiness.kz/2026-10-22/issledovanie-shkolnikov-v-kazahstane-viyavilo-problemu-o-kotoroy-redko-govoryat-vsluh/',
    type: 'опрос компании, выборка не репрезентативна', checked: '2026-12-13', published: '2026-10-22',
  },
  ptkTrials: {
    title: 'Политехнический колледж корпорации «Казахмыс». График профессиональных проб школьников, 2025–2026 учебный год (скан)',
    url: 'https://ptk-kazakhmys.edu.kz/wp-content/uploads/2025/12/grafik-provedeniya-professionalnyh-prob-shkolnikov.pdf',
    type: 'документ колледжа', checked: '2026-12-13',
  },
  ptkSpecs: {
    title: 'Политехнический колледж корпорации «Казахмыс». Специальности',
    url: 'https://ptk-kazakhmys.edu.kz/enrollee/specialities/',
    type: 'сайт колледжа', checked: '2026-12-13',
  },
  btk: {
    title: 'Балхашский технический колледж имени Р. Кошкарбаева. О колледже',
    url: 'https://btk.mycollege.kz/ru/main/about',
    type: 'сайт колледжа, часть данных старая', checked: '2026-12-13',
  },
  bks: {
    title: 'Балхашский колледж сервиса',
    url: 'https://bks.mycollege.kz/ru/main/index',
    type: 'сайт колледжа', checked: '2026-12-13',
  },
  med: {
    title: 'Высший медицинский колледж города Балхаш',
    url: 'https://medicoll.edu.kz/ru',
    type: 'сайт колледжа', checked: '2026-12-13',
  },
  school9: {
    title: 'Школа № 9 г. Балхаш. Экскурсия 9 «Ә» класса в колледж имени Кошкарбаева, 30.10.2026',
    url: 'https://balkhash.goo.kz/blog/view/13/35918',
    type: 'новость школы', checked: '2026-12-13', published: '2026-10-30',
  },
  kstu: {
    title: 'Карагандинский технический университет имени А. Сагинова. Стоимость обучения для поступающих в 2026 году',
    url: 'https://www.kstu.kz/wp-content/uploads/2026/06/Prejskurant-stoimosti-obucheniya-na-2026-2027-uch.god-angl.pdf',
    type: 'официальный прейскурант', checked: '2026-12-13',
  },
  berlin: {
    title: 'Иммиграционная служба Берлина. Вид на жительство для учёбы',
    url: 'https://www.berlin.de/einwanderung/en/residence/study/',
    type: 'официальный сайт', checked: '2026-12-13',
  },
  daad: {
    title: 'DAAD. Requirements: studying in Germany',
    url: 'https://www.daad.de/en/studying-in-germany/requirements/overview/',
    type: 'официальная служба академических обменов Германии', checked: '2026-12-13',
  },
  tk: {
    title: 'Techniker Krankenkasse. Contribution for students, 2026',
    url: 'https://www.tk.de/en/become-a-member/contribution-foreign-students-german-health-insurance-2038022',
    type: 'сайт одной страховой кассы', checked: '2026-12-13',
  },
  skku: {
    title: 'Sungkyunkwan University. Visa information',
    url: 'https://oiss.skku.edu/oiss/visa.do',
    type: 'сайт одного университета', checked: '2026-12-13',
  },
  studyKorea: {
    title: 'Study in Korea. Part-time work',
    url: 'https://studyinkorea.go.kr/ko/life/residenceAndStayInfo.do?tab=part-time-job',
    type: 'официальный портал', checked: '2026-12-13',
  },
  nasaLake: {
    title: 'NASA Earth Observatory. Lake Balkhash',
    url: 'https://science.nasa.gov/earth/earth-observatory/lake-balkhash-91230/',
    type: 'научный сайт', checked: '2026-12-13',
  },
  naturalEarth: {
    title: 'Natural Earth. Контур озера Балхаш',
    url: 'https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-lakes/',
    type: 'открытые картографические данные', checked: '2026-12-13',
  },
  gks: {
    title: '2026 Global Korea Scholarship. Application Guidelines for Undergraduate Degrees (NIIED)',
    url: 'https://partiuintercambio.org/wp-content/uploads/2025/09/2026-GKS-U-Application-Guidelines-English-1.pdf',
    type: 'официальные правила набора 2026 года, копия на стороннем сайте', checked: '2026-12-13',
  },
  kstuDorm: {
    title: 'Карагандинский технический университет имени А. Сагинова. Заселение в общежития, 2025–2026 (PDF)',
    url: 'https://www.kstu.kz/wp-content/uploads/2025/08/Information-on-accommodation-in-dormitories-of-NAO-2.pdf',
    type: 'памятка университета', checked: '2026-12-13',
  },
  qmu: {
    title: 'Lada.kz по данным Kazinform, 02.08.2026. Цены на обучение в вузах Казахстана, 2026–2027',
    url: 'https://www.lada.kz/kazakhstan-news/156209-nazvany-tseny-na-obuchenie-v-populiarnykh-vuzakh-kazakhstana-gde-deshevle-a-gde-pochti-4-milliona.html',
    type: 'новость, прейскурант самого вуза мы не видели', checked: '2026-12-13', published: '2026-08-02',
  },
  buketov: {
    title: 'Univision.kz. Карагандинский университет имени Е. Букетова, образовательные программы',
    url: 'https://univision.kz/univ/69-karagandinskiy-gosudarstvennyy-universitet-imeni-akademika-e-buketova/edu-program',
    type: 'справочник вузов, дата не указана. Цены оттуда не берём', checked: '2026-12-13',
  },
  daadMoney: {
    title: 'DAAD. Costs of education and living',
    url: 'https://www.daad.de/en/studying-in-germany/living-in-germany/finances/',
    type: 'официальная служба академических обменов Германии', checked: '2026-12-13',
  },
  krCost: {
    title: 'Study in Korea. Study expenses in Korea',
    url: 'https://studyinkorea.go.kr/ko/plan/abroadExpenses.do',
    type: 'официальный портал, средние значения', checked: '2026-12-13',
  },
  krLife: {
    title: 'Study in Korea. Living expenses',
    url: 'https://studyinkorea.go.kr/ko/life/livingExpense.do',
    type: 'официальный портал, примерная оценка', checked: '2026-12-13',
  },
  krEdu: {
    title: 'Study in Korea. Education system',
    url: 'https://studyinkorea.go.kr/ko/plan/educationSystem.do',
    type: 'официальный портал', checked: '2026-12-13',
  },
  krWork: {
    title: 'Study in Korea. Employment system for foreigners, статус D-10',
    url: 'https://studyinkorea.go.kr/ko/work/aboutForeignerEmploymentSystem.do',
    type: 'официальный портал', checked: '2026-12-13',
  },
  recogKz: {
    title: 'Gov.kz. Как признать зарубежный диплом',
    url: 'https://www.gov.kz/situations/146/404?lang=ru',
    type: 'официальный портал', checked: '2026-12-13',
  },
  grants: {
    title: 'Капитал.kz, 26.05.2026. Гранты на 2026–2027 учебный год',
    url: 'https://kapital.kz/gosudarstvo/148512/okolo-90-tysyach-grantov-v-vuzy-napravyat-na-inzhenernye-i-pedagogicheskie-specialnosti.html',
    type: 'новость со ссылкой на министерство', checked: '2026-12-13', published: '2026-05-26',
  },
  smelterMods: {
    title: 'Bizmedia.kz, 24.11.2026. 88 лет балхашской металлургии',
    url: 'https://bizmedia.kz/2026-11-24-ot-pervoj-plavki-do-avtomatizirovannogo-proizvodstva-88-let-balhashskoj-metallurgii/',
    type: 'новость', checked: '2026-12-13', published: '2026-11-24',
  },
  smelterPeople: {
    title: 'Lada.kz, 17.07.2026. Лучших металлургов наградили в Балхаше',
    url: 'https://www.lada.kz/kazakhstan-news/155551-luchshikh-metallurgov-nagradili-v-balkhashe-kazakhmys-raskryl-masshtabnye-plany-razvitiia-goroda.html',
    type: 'новость', checked: '2026-12-13', published: '2026-07-17',
  },
  smelterEco: {
    title: 'Informburo.kz, 08.07.2026. Экологическая модернизация двух заводов',
    url: 'https://informburo.kz/novosti/829-mlrd-tenge-investiruet-kazaxmys-v-ekologiceskuiu-modernizaciiu-dvux-zavodov',
    type: 'новость о планах компании', checked: '2026-12-13', published: '2026-07-08',
  },
  growDirector: {
    title: 'Газета «Время», 11.03.2015. Командир производства',
    url: 'https://time.kz/articles/moment/2015/03/12/komandir-proizvodstva',
    type: 'статья о руководителе завода, 2015 год', checked: '2026-12-13', published: '2015-03-11',
  },
  growGrads: {
    title: 'NUR.KZ, 01.07.2021. Как сложились карьеры выпускников политехнического колледжа корпорации «Казахмыс»',
    url: 'https://www.nur.kz/society/1920374-kak-slozhilis-karery-vypusknikov-politehnicheskogo-kolledzha-korporatsii-kazahmys/',
    type: 'статья о колледже компании, рассказывает об удачных примерах', checked: '2026-12-13', published: '2021-07-01',
  },
  ptkGrads: {
    title: 'Политехнический колледж корпорации «Казахмыс». Отзывы выпускников',
    url: 'https://ptk-kazakhmys.edu.kz/about/feedback/',
    type: 'сайт колледжа, отзывы отбирал сам колледж', checked: '2026-12-13',
  },
  plantDay: {
    title: 'NUR.KZ, 17.07.2023. Один день на предприятии: как работает Балхашский медеплавильный завод',
    url: 'https://www.nur.kz/nurfin/economy/2028918-odin-den-na-predpriyatii-kak-rabotaet-balhashskiy-medeplavilnyy-zavod/',
    type: 'статья о заводе со слов компании', checked: '2026-12-13', published: '2023-07-17',
  },
  etks1: {
    title: 'Единый тарифно-квалификационный справочник, выпуск 1. Приказ № 364 от 01.09.2023, параграфы 441–447',
    url: 'https://zakon.uchet.kz/rus/docs/V2300033389',
    type: 'нормативный документ, копия в справочной системе', checked: '2026-12-13', published: '2023-09-01',
  },
  nurseSteps: {
    title: 'Министерство здравоохранения, 04.08.2025. Расширение сестринской практики',
    url: 'https://www.gov.kz/memleket/entities/dsm/press/news/details/1045202?lang=ru',
    type: 'официальная новость, система ещё внедряется', checked: '2026-12-13', published: '2025-08-04',
  },
  teachPay: {
    title: 'Казахстанская правда, 04.03.2025. Доплаты педагогам за квалификационные категории',
    url: 'https://kazpravda.kz/n/zarplaty-kazahstanskih-pedagogov-vyrosli-novye-doplaty-i-stimuliruyushchie-vyplaty/',
    type: 'новость по данным министерства просвещения', checked: '2026-12-13', published: '2025-03-04',
  },
  knpp: {
    title: 'Казахстанские атомные электрические станции. Ход проекта',
    url: 'https://www.knpp.kz/ru',
    type: 'официальный сайт', checked: '2026-12-13',
  },
  wna: {
    title: 'World Nuclear Association. Nuclear Power in Kazakhstan',
    url: 'https://world-nuclear.org/information-library/country-profiles/countries-g-n/kazakhstan',
    type: 'отраслевая ассоциация', checked: '2026-12-13',
  },
  forecastPdf: {
    title: 'Центр развития трудовых ресурсов. Среднесрочный прогноз 2026–2035, полный текст (PDF)',
    url: 'https://enbek.kz/storage/analytics/29745-final-rus-2026_04_17-novyy-srednesrochnyy-full.pdf',
    type: 'официальный прогноз, таблицы по областям на стр. 16–17 и 103–104', checked: '2026-12-13', published: '2026-04-17',
  },
  enbekSearch: {
    title: 'Enbek.kz. Поиск вакансий, город Балхаш',
    url: 'https://www.enbek.kz/ru/search/vacancy?region_id=3516',
    type: 'государственный портал, список меняется каждый день', checked: '2026-12-13',
  },
  onet: {
    title: 'O*NET 30.1 Database, файл Interests. U.S. Department of Labor, лицензия CC BY 4.0. BAĞDAR изменил данные: взял 16 профессий и одну шкалу',
    url: 'https://www.onetcenter.org/database.html',
    type: 'открытая база профессий США', checked: '2026-12-13',
  },
  osm: {
    title: 'OpenStreetMap. Координаты Балхаша, Улькена и Караганды, лицензия ODbL',
    url: 'https://www.openstreetmap.org/copyright',
    type: 'открытая карта, расстояние по прямой посчитали сами', checked: '2026-12-13',
  },
};
