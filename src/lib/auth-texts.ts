import type { TransLang } from "@/lib/islamic-content";

export const LOGIN_PAGE_TEXTS: Record<TransLang, {
  welcomeBack: string;
  signInSubtitle: string;
  signIn: string;
  email: string;
  password: string;
  signingIn: string;
  emailPlaceholder: string;
  passwordPlaceholder: string;
  noAccount: string;
  createOne: string;
  continueWithout: string;
}> = {
  en: {
    welcomeBack: "Welcome Back",
    signInSubtitle: "Sign in to access your Zakat history",
    signIn: "Sign In",
    email: "Email",
    password: "Password",
    signingIn: "Signing in...",
    emailPlaceholder: "your@email.com",
    passwordPlaceholder: "Your password",
    noAccount: "Don't have an account?",
    createOne: "Create one",
    continueWithout: "Continue without signing in",
  },
  bn: {
    welcomeBack: "স্বাগতম",
    signInSubtitle: "আপনার যাকাত ইতিহাস দেখতে সাইন ইন করুন",
    signIn: "সাইন ইন",
    email: "ইমেইল",
    password: "পাসওয়ার্ড",
    signingIn: "সাইন ইন হচ্ছে...",
    emailPlaceholder: "your@email.com",
    passwordPlaceholder: "আপনার পাসওয়ার্ড",
    noAccount: "অ্যাকাউন্ট নেই?",
    createOne: "তৈরি করুন",
    continueWithout: "সাইন ইন ছাড়া চালিয়ে যান",
  },
  ur: {
    welcomeBack: "خوش آمدید",
    signInSubtitle: "اپنی زکاۃ کی تاریخ دیکھنے کے لیے سائن ان کریں",
    signIn: "سائن ان",
    email: "ای میل",
    password: "پاسورڈ",
    signingIn: "سائن ان ہو رہا ہے...",
    emailPlaceholder: "your@email.com",
    passwordPlaceholder: "آپ کا پاسورڈ",
    noAccount: "اکاؤنٹ نہیں ہے؟",
    createOne: "بنائیں",
    continueWithout: "بغیر سائن ان کے جاری رکھیں",
  },
  ar: {
    welcomeBack: "مرحباً بعودتك",
    signInSubtitle: "سجّل الدخول للوصول إلى سجل زكاتك",
    signIn: "تسجيل الدخول",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    signingIn: "جارٍ تسجيل الدخول...",
    emailPlaceholder: "your@email.com",
    passwordPlaceholder: "كلمة المرور",
    noAccount: "ليس لديك حساب؟",
    createOne: "أنشئ حساباً",
    continueWithout: "المتابعة بدون تسجيل الدخول",
  },
  tr: {
    welcomeBack: "Tekrar Hoş Geldiniz",
    signInSubtitle: "Zekât geçmişinize erişmek için giriş yapın",
    signIn: "Giriş Yap",
    email: "E-posta",
    password: "Şifre",
    signingIn: "Giriş yapılıyor...",
    emailPlaceholder: "your@email.com",
    passwordPlaceholder: "Şifreniz",
    noAccount: "Hesabınız yok mu?",
    createOne: "Oluşturun",
    continueWithout: "Giriş yapmadan devam et",
  },
  ms: {
    welcomeBack: "Selamat Kembali",
    signInSubtitle: "Log masuk untuk mengakses sejarah zakat anda",
    signIn: "Log Masuk",
    email: "E-mel",
    password: "Kata Laluan",
    signingIn: "Sedang log masuk...",
    emailPlaceholder: "your@email.com",
    passwordPlaceholder: "Kata laluan anda",
    noAccount: "Tiada akaun?",
    createOne: "Daftar sekarang",
    continueWithout: "Teruskan tanpa log masuk",
  },
  id: {
    welcomeBack: "Selamat Datang Kembali",
    signInSubtitle: "Masuk untuk mengakses riwayat zakat Anda",
    signIn: "Masuk",
    email: "Email",
    password: "Kata Sandi",
    signingIn: "Sedang masuk...",
    emailPlaceholder: "your@email.com",
    passwordPlaceholder: "Kata sandi Anda",
    noAccount: "Belum punya akun?",
    createOne: "Buat akun",
    continueWithout: "Lanjutkan tanpa masuk",
  },
};

export const REGISTER_PAGE_TEXTS: Record<TransLang, {
  createAccount: string;
  saveCalculations: string;
  creatingAccount: string;
  name: string;
  email: string;
  password: string;
  namePlaceholder: string;
  emailPlaceholder: string;
  passwordPlaceholder: string;
  checkEmail: string;
  verifyEmail: string;
  confirmationSent: string;
  goToLogin: string;
  alreadyHaveAccount: string;
  signIn: string;
}> = {
  en: {
    createAccount: "Create Account",
    saveCalculations: "Save your Zakat calculations across years",
    creatingAccount: "Creating account...",
    name: "Name",
    email: "Email",
    password: "Password",
    namePlaceholder: "Your name",
    emailPlaceholder: "your@email.com",
    passwordPlaceholder: "Min 6 characters",
    checkEmail: "Check Your Email",
    verifyEmail: "Please verify your email to complete registration.",
    confirmationSent: "We've sent a confirmation link to",
    goToLogin: "Go to Login",
    alreadyHaveAccount: "Already have an account?",
    signIn: "Sign in",
  },
  bn: {
    createAccount: "অ্যাকাউন্ট তৈরি করুন",
    saveCalculations: "বছরের পর বছর আপনার যাকাত হিসাব সংরক্ষণ করুন",
    creatingAccount: "অ্যাকাউন্ট তৈরি হচ্ছে...",
    name: "নাম",
    email: "ইমেইল",
    password: "পাসওয়ার্ড",
    namePlaceholder: "আপনার নাম",
    emailPlaceholder: "your@email.com",
    passwordPlaceholder: "সর্বনিম্ন ৬ অক্ষর",
    checkEmail: "আপনার ইমেইল চেক করুন",
    verifyEmail: "নিবন্ধন সম্পন্ন করতে আপনার ইমেইল যাচাই করুন।",
    confirmationSent: "আমরা একটি নিশ্চিতকরণ লিঙ্ক পাঠিয়েছি",
    goToLogin: "লগইনে যান",
    alreadyHaveAccount: "ইতিমধ্যে অ্যাকাউন্ট আছে?",
    signIn: "সাইন ইন",
  },
  ur: {
    createAccount: "اکاؤنٹ بنائیں",
    saveCalculations: "سالوں میں اپنی زکاۃ کی حساب کتاب محفوظ کریں",
    creatingAccount: "اکاؤنٹ بنایا جا رہا ہے...",
    name: "نام",
    email: "ای میل",
    password: "پاسورڈ",
    namePlaceholder: "آپ کا نام",
    emailPlaceholder: "your@email.com",
    passwordPlaceholder: "کم از کم ۶ حروف",
    checkEmail: "اپنا ای میل چیک کریں",
    verifyEmail: "رجسٹریشن مکمل کرنے کے لیے اپنا ای میل تصدیق کریں۔",
    confirmationSent: "ہم نے تصدیقی لنک بھیج دیا ہے",
    goToLogin: "لاگ ان پر جائیں",
    alreadyHaveAccount: "پہلے سے اکاؤنٹ ہے؟",
    signIn: "سائن ان",
  },
  ar: {
    createAccount: "إنشاء حساب",
    saveCalculations: "احفظ حسابات زكاتك عبر السنوات",
    creatingAccount: "جارٍ إنشاء الحساب...",
    name: "الاسم",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    namePlaceholder: "اسمك",
    emailPlaceholder: "your@email.com",
    passwordPlaceholder: "٦ أحرف على الأقل",
    checkEmail: "تحقق من بريدك الإلكتروني",
    verifyEmail: "يرجى التحقق من بريدك الإلكتروني لإكمال التسجيل.",
    confirmationSent: "لقد أرسلنا رابط التأكيد إلى",
    goToLogin: "الذهاب لتسجيل الدخول",
    alreadyHaveAccount: "لديك حساب بالفعل؟",
    signIn: "تسجيل الدخول",
  },
  tr: {
    createAccount: "Hesap Oluştur",
    saveCalculations: "Zekât hesaplamalarınızı yıllar boyunca kaydedin",
    creatingAccount: "Hesap oluşturuluyor...",
    name: "Ad",
    email: "E-posta",
    password: "Şifre",
    namePlaceholder: "Adınız",
    emailPlaceholder: "your@email.com",
    passwordPlaceholder: "En az 6 karakter",
    checkEmail: "E-postanızı Kontrol Edin",
    verifyEmail: "Kaydı tamamlamak için e-postanızı doğrulayın.",
    confirmationSent: "Onay bağlantısını gönderdik",
    goToLogin: "Girişe Git",
    alreadyHaveAccount: "Zaten hesabınız var mı?",
    signIn: "Giriş yap",
  },
  ms: {
    createAccount: "Buat Akaun",
    saveCalculations: "Simpan pengiraan zakat anda merentasi tahun",
    creatingAccount: "Membuat akaun...",
    name: "Nama",
    email: "E-mel",
    password: "Kata Laluan",
    namePlaceholder: "Nama anda",
    emailPlaceholder: "your@email.com",
    passwordPlaceholder: "Minimum 6 aksara",
    checkEmail: "Semak E-mel Anda",
    verifyEmail: "Sila sahkan e-mel anda untuk melengkapkan pendaftaran.",
    confirmationSent: "Kami telah menghantar pautan pengesahan ke",
    goToLogin: "Pergi ke Log Masuk",
    alreadyHaveAccount: "Sudah mempunyai akaun?",
    signIn: "Log masuk",
  },
  id: {
    createAccount: "Buat Akun",
    saveCalculations: "Simpan perhitungan zakat Anda selama bertahun-tahun",
    creatingAccount: "Membuat akun...",
    name: "Nama",
    email: "Email",
    password: "Kata Sandi",
    namePlaceholder: "Nama Anda",
    emailPlaceholder: "your@email.com",
    passwordPlaceholder: "Minimal 6 karakter",
    checkEmail: "Periksa Email Anda",
    verifyEmail: "Silakan verifikasi email Anda untuk menyelesaikan pendaftaran.",
    confirmationSent: "Kami telah mengirim tautan konfirmasi ke",
    goToLogin: "Ke Halaman Masuk",
    alreadyHaveAccount: "Sudah punya akun?",
    signIn: "Masuk",
  },
};

export const GOOGLE_TEXTS: Record<TransLang, { button: string; or: string; signedIn: string }> = {
  en: { button: "Continue with Google", or: "or", signedIn: "Signed in with Google" },
  bn: { button: "Google দিয়ে চালিয়ে যান", or: "অথবা", signedIn: "Google দিয়ে সাইন ইন করা" },
  ur: { button: "Google کے ساتھ جاری رکھیں", or: "یا", signedIn: "Google سے سائن ان" },
  ar: { button: "المتابعة باستخدام Google", or: "أو", signedIn: "تم الدخول عبر Google" },
  tr: { button: "Google ile devam et", or: "veya", signedIn: "Google ile giriş yapıldı" },
  ms: { button: "Teruskan dengan Google", or: "atau", signedIn: "Log masuk dengan Google" },
  id: { button: "Lanjutkan dengan Google", or: "atau", signedIn: "Masuk dengan Google" },
};

export const AUTH_UI_TEXTS: Record<TransLang, {
  headline: string;
  features: [string, string, string, string];
  backHome: string;
  privacy: string;
  terms: string;
  showPassword: string;
  hidePassword: string;
}> = {
  en: { headline: "Your zakat and worship, kept in one place.", features: ["Zakat history, year after year", "Daily salat tracker", "A record of your sadaqah", "Tasbih and favourites on every device"], backHome: "Back to home", privacy: "Privacy policy", terms: "Usage rights", showPassword: "Show password", hidePassword: "Hide password" },
  bn: { headline: "আপনার যাকাত আর ইবাদতের হিসাব, এক জায়গায়।", features: ["বছরের পর বছর যাকাতের ইতিহাস", "প্রতিদিনের সালাত ট্র্যাকার", "আপনার সদকার হিসাব", "তাসবিহ আর পছন্দের দু'আ সব ডিভাইসে"], backHome: "হোমে ফিরুন", privacy: "প্রাইভেসি নীতি", terms: "ব্যবহারের শর্ত", showPassword: "পাসওয়ার্ড দেখুন", hidePassword: "পাসওয়ার্ড লুকান" },
  ur: { headline: "آپ کی زکاۃ اور عبادت کا حساب، ایک ہی جگہ۔", features: ["سال بہ سال زکاۃ کی تاریخ", "روزانہ نماز ٹریکر", "آپ کے صدقے کا ریکارڈ", "تسبیح اور پسندیدہ دعائیں ہر ڈیوائس پر"], backHome: "ہوم پر واپس", privacy: "رازداری کی پالیسی", terms: "استعمال کے حقوق", showPassword: "پاسورڈ دکھائیں", hidePassword: "پاسورڈ چھپائیں" },
  ar: { headline: "زكاتك وعبادتك محفوظة في مكان واحد.", features: ["سجل الزكاة عامًا بعد عام", "متابعة الصلوات اليومية", "سجل صدقاتك", "التسبيح والمفضلة على كل أجهزتك"], backHome: "العودة للرئيسية", privacy: "سياسة الخصوصية", terms: "حقوق الاستخدام", showPassword: "إظهار كلمة المرور", hidePassword: "إخفاء كلمة المرور" },
  tr: { headline: "Zekâtınız ve ibadetleriniz tek bir yerde.", features: ["Yıllar boyunca zekât geçmişi", "Günlük namaz takibi", "Sadaka kaydınız", "Tesbih ve favoriler tüm cihazlarınızda"], backHome: "Ana sayfaya dön", privacy: "Gizlilik politikası", terms: "Kullanım hakları", showPassword: "Şifreyi göster", hidePassword: "Şifreyi gizle" },
  ms: { headline: "Zakat dan ibadah anda, disimpan di satu tempat.", features: ["Sejarah zakat dari tahun ke tahun", "Penjejak solat harian", "Rekod sedekah anda", "Tasbih dan kegemaran pada setiap peranti"], backHome: "Kembali ke laman utama", privacy: "Dasar privasi", terms: "Hak penggunaan", showPassword: "Tunjukkan kata laluan", hidePassword: "Sembunyikan kata laluan" },
  id: { headline: "Zakat dan ibadah Anda, tersimpan di satu tempat.", features: ["Riwayat zakat dari tahun ke tahun", "Pelacak salat harian", "Catatan sedekah Anda", "Tasbih dan favorit di semua perangkat"], backHome: "Kembali ke beranda", privacy: "Kebijakan privasi", terms: "Hak penggunaan", showPassword: "Tampilkan kata sandi", hidePassword: "Sembunyikan kata sandi" },
};

/** What the sign-in service can answer, in the reader's language. */
const AUTH_ERRORS: Record<TransLang, { credentials: string; exists: string; unconfirmed: string; tooMany: string; failed: string }> = {
  en: { credentials: "The email or password is not right.", exists: "There is already an account with this email. Sign in instead.", unconfirmed: "Confirm your email first, then sign in.", tooMany: "Too many tries. Wait a minute and try again.", failed: "Sign-in did not work. Please try again." },
  bn: { credentials: "ইমেইল বা পাসওয়ার্ড ঠিক নেই।", exists: "এই ইমেইলে আগেই অ্যাকাউন্ট আছে। সাইন ইন করুন।", unconfirmed: "আগে ইমেইল যাচাই করুন, তারপর সাইন ইন করুন।", tooMany: "অনেকবার চেষ্টা হয়েছে। এক মিনিট পরে আবার করুন।", failed: "সাইন ইন হলো না। আবার চেষ্টা করুন।" },
  ur: { credentials: "ای میل یا پاسورڈ درست نہیں۔", exists: "اس ای میل پر اکاؤنٹ پہلے سے ہے۔ سائن ان کریں۔", unconfirmed: "پہلے اپنا ای میل تصدیق کریں، پھر سائن ان کریں۔", tooMany: "بہت زیادہ کوششیں۔ ایک منٹ بعد دوبارہ کریں۔", failed: "سائن ان نہیں ہوا۔ دوبارہ کوشش کریں۔" },
  ar: { credentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.", exists: "يوجد حساب بهذا البريد. سجّل الدخول.", unconfirmed: "أكّد بريدك الإلكتروني أولًا ثم سجّل الدخول.", tooMany: "محاولات كثيرة. انتظر دقيقة ثم حاول مجددًا.", failed: "تعذّر تسجيل الدخول. حاول مرة أخرى." },
  tr: { credentials: "E-posta veya şifre hatalı.", exists: "Bu e-postayla zaten bir hesap var. Giriş yapın.", unconfirmed: "Önce e-postanızı doğrulayın, sonra giriş yapın.", tooMany: "Çok fazla deneme. Bir dakika sonra tekrar deneyin.", failed: "Giriş yapılamadı. Lütfen tekrar deneyin." },
  ms: { credentials: "E-mel atau kata laluan tidak betul.", exists: "Akaun dengan e-mel ini sudah ada. Sila log masuk.", unconfirmed: "Sahkan e-mel anda dahulu, kemudian log masuk.", tooMany: "Terlalu banyak percubaan. Tunggu seminit dan cuba lagi.", failed: "Log masuk tidak berjaya. Sila cuba lagi." },
  id: { credentials: "Email atau kata sandi salah.", exists: "Akun dengan email ini sudah ada. Silakan masuk.", unconfirmed: "Konfirmasi email Anda dulu, lalu masuk.", tooMany: "Terlalu banyak percobaan. Tunggu satu menit lalu coba lagi.", failed: "Gagal masuk. Silakan coba lagi." },
};

export function authErrorText(message: string, lang: TransLang) {
  const t = AUTH_ERRORS[lang];
  if (/invalid login credentials/i.test(message)) return t.credentials;
  if (/already registered/i.test(message)) return t.exists;
  if (/not confirmed/i.test(message)) return t.unconfirmed;
  if (/rate limit|security purposes|too many/i.test(message)) return t.tooMany;
  return t.failed;
}
