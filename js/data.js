/* بيانات المتجر — وهمية للعرض التجريبي */
const STORE = {
  name: 'سوق الواحة',
  city: 'العريش',
  whatsapp: '201000000000',      /* رقم تجريبي — مش رقم حقيقي */
  deliveryFee: 15,
  freeOver: 300,
  currency: 'ج.م'
};

const CATEGORIES = [
  { id: 'fresh',   name: 'طازج',        note: 'خضار وبيض',      img: 'img/tomatoes.jpg' },
  { id: 'dairy',   name: 'ألبان وأجبان', note: 'لبن وجبنة',      img: 'img/milk.jpg' },
  { id: 'grocery', name: 'بقالة',       note: 'أرز وزيت وشاي',  img: 'img/rice.jpg' },
  { id: 'drinks',  name: 'مشروبات',     note: 'مياه وعصاير',    img: 'img/water.jpg' },
  { id: 'snacks',  name: 'سناكس',       note: 'شيبسي وتمر',     img: 'img/chips.jpg' }
];

const PRODUCTS = [
  {
    id: 'milk', name: 'لبن كامل الدسم ١ لتر', cat: 'dairy', price: 42, was: 48,
    unit: '١ لتر', img: 'img/milk.jpg', badge: 'الأكثر مبيعًا', rating: 4.8, reviews: 126,
    desc: 'لبن طويل الأجل كامل الدسم، مناسب للشرب والطبخ والحلويات. علبة ١ لتر مقفولة بإحكام وبتتحفظ في التلاجة بعد الفتح.'
  },
  {
    id: 'cheese', name: 'جبنة دمياطي ٥٠٠ جم', cat: 'dairy', price: 78,
    unit: '٥٠٠ جم', img: 'img/cheese.jpg', rating: 4.7, reviews: 88,
    desc: 'جبنة بيضاء طرية بطعم متوازن وملوحة خفيفة، تتقدم على الفطار مع الطماطم والخيار.'
  },
  {
    id: 'eggs', name: 'بيض بلدي ١٠ بيضات', cat: 'fresh', price: 95, was: 110,
    unit: '١٠ بيضات', img: 'img/eggs.jpg', badge: 'عرض', rating: 4.6, reviews: 203,
    desc: 'بيض أحمر طازج في علبة كرتونية محمية، بيتجدد عندنا كل يوم الصبح.'
  },
  {
    id: 'tomatoes', name: 'طماطم بلدي ١ كجم', cat: 'fresh', price: 18,
    unit: '١ كجم', img: 'img/tomatoes.jpg', rating: 4.4, reviews: 61,
    desc: 'طماطم بلدية طازة من السوق، مقطوفة قريب. الأفضل تخزنها بره التلاجة لو هتستخدمها في يومين.'
  },
  {
    id: 'rice-1', name: 'أرز مصري فاخر ١ كجم', cat: 'grocery', price: 38,
    unit: '١ كجم', img: 'img/rice.jpg', rating: 4.6, reviews: 142,
    desc: 'أرز مصري حبة قصيرة، مناسب للكشري والأرز باللبن والمحشي. مغسول ومنقّى.'
  },
  {
    id: 'rice-5', name: 'أرز بسمتي ٥ كجم', cat: 'grocery', price: 320, was: 365,
    unit: '٥ كجم', img: 'img/rice.jpg', badge: 'عرض', rating: 4.8, reviews: 97,
    desc: 'أرز بسمتي طويل الحبة، كيس ٥ كجم يكفي البيت أسبوعين. حبة بتفصل ومش بتلزق.'
  },
  {
    id: 'oil-1', name: 'زيت دوار الشمس ١ لتر', cat: 'grocery', price: 89,
    unit: '١ لتر', img: 'img/oil.jpg', rating: 4.5, reviews: 176,
    desc: 'زيت دوار الشمس للقلي والتحمير، زجاجة ١ لتر بغطاء محكم.'
  },
  {
    id: 'oil-5', name: 'زيت دوار الشمس ٥ لتر', cat: 'grocery', price: 430, was: 470,
    unit: '٥ لتر', img: 'img/oil.jpg', badge: 'أوفر', rating: 4.7, reviews: 119,
    desc: 'عبوة اقتصادية ٥ لتر، أوفر للبيوت الكبيرة وللمطاعم الصغيرة.'
  },
  {
    id: 'tea', name: 'شاي أسود ٢٥٠ جم', cat: 'grocery', price: 65,
    unit: '٢٥٠ جم', img: 'img/tea.jpg', rating: 4.7, reviews: 154,
    desc: 'شاي أسود ناعم بلون غامق وطعم قوي، مناسب للكوب الصبح ولم الشمل.'
  },
  {
    id: 'tea-bags', name: 'شاي فتلة ١٠٠ فتلة', cat: 'grocery', price: 120,
    unit: '١٠٠ فتلة', img: 'img/tea.jpg', rating: 4.5, reviews: 73,
    desc: 'أكياس شاي سريعة التحضير، عملية للشغل والضيوف ومن غير ما تحتاج مصفاة.'
  },
  {
    id: 'dates', name: 'تمر مجدول ٥٠٠ جم', cat: 'snacks', price: 145, was: 165,
    unit: '٥٠٠ جم', img: 'img/dates.jpg', badge: 'عرض', rating: 4.9, reviews: 64,
    desc: 'تمر مجدول طري وحلو، في علبة خشب بغطاها. مثالي مع القهوة أو كسناك صحي.'
  },
  {
    id: 'water', name: 'مياه معدنية ١.٥ لتر', cat: 'drinks', price: 8,
    unit: '١.٥ لتر', img: 'img/water.jpg', rating: 4.3, reviews: 210,
    desc: 'مياه معدنية طبيعية، زجاجة ١.٥ لتر. بنبيعها بالكرتونة كمان لو حبيت.'
  },
  {
    id: 'chips', name: 'شيبسي بالملح ٥٠ جم', cat: 'snacks', price: 12,
    unit: '٥٠ جم', img: 'img/chips.jpg', rating: 4.2, reviews: 188,
    desc: 'رقائق بطاطس مقرمشة بالملح، كيس ٥٠ جم. بتخلص قبل ما توصل البيت، إحنا عارفين.'
  }
];

function productById(id) {
  return PRODUCTS.find(function (p) { return p.id === id; }) || null;
}

function categoryName(id) {
  var c = CATEGORIES.find(function (x) { return x.id === id; });
  return c ? c.name : '';
}

function productsByCategory(id) {
  if (!id || id === 'all') return PRODUCTS.slice();
  return PRODUCTS.filter(function (p) { return p.cat === id; });
}

function offers() {
  return PRODUCTS.filter(function (p) { return typeof p.was === 'number'; });
}

function money(n) {
  return Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}
