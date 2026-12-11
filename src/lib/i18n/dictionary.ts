/**
 * Interface translations: English → Pashto (ps) / Dari (fa).
 * One entry per line: "English|پښتو|دری". Keys match visible text exactly.
 */
const RAW = `
Dashboard|ډشبورډ|داشبورد
Main Dashboard|اصلي ډشبورډ|داشبورد اصلی
Executive Dashboard|اجرايي ډشبورډ|داشبورد اجرایی
Financial overview|مالي لنډیز|خلاصهٔ مالی
Financial Overview|مالي لنډیز|خلاصهٔ مالی
Business Overview|د سوداګرۍ لنډیز|نمای کلی تجارت
Accounting|محاسبه|حسابداری
Account Types|د حسابونو ډولونه|انواع حساب
Accounting Periods|محاسبوي دورې|دوره‌های حسابداری
Accounting Settings|د محاسبې تنظیمات|تنظیمات حسابداری
Add Customer / Supplier|پېرودونکی / عرضه کوونکی زیات کړئ|افزودن مشتری / تهیه‌کننده
Add Product|محصول زیات کړئ|افزودن محصول
Administration|اداره|مدیریت
Administration Center|د ادارې مرکز|مرکز مدیریت
Aging (AR/AP)|د پورونو عمر|سن بدهی‌ها
Analytics|تحلیل|تحلیل
Approval Queue|د منظورۍ کتار|صف تأیید
Approvals|منظورۍ|تأییدها
Audit Center|د تفتیش مرکز|مرکز حسابرسی
Authentication|ننوتل او امنیت|احراز هویت
Backup & Recovery|بیک اپ او بیا راګرځول|پشتیبان‌گیری و بازیابی
Backup|بیک اپ|پشتیبان
Balance Sheet|بیلانس شیټ|بیلانس شیت
Bank Reconciliation|د بانک تطبیق|تطبیق بانکی
Barcodes|بارکوډونه|بارکدها
Batches|بستې|دسته‌ها
Branding|نښه او بڼه|برندینگ
Brands|برانډونه|برندها
Budget vs Actual|بودیجه او اصلي|بودجه در برابر واقعی
Business Analytics|د سوداګرۍ تحلیل|تحلیل تجارت
Campaigns|کمپاینونه|کمپاین‌ها
Cash & Bank Accounts|نغدې او بانکي حسابونه|حساب‌های نقد و بانک
Cash Flow|نغدي جریان|جریان نقدی
Cash Sessions|نغدي ناستې|جلسات صندوق
Catalog|کتلاګ|کاتالوگ
Changes in Equity|په پانګه کې بدلونونه|تغییرات در سرمایه
Chart of Accounts|د حسابونو چارټ|سرفصل حساب‌ها
Cheques|چکونه|چک‌ها
Colors|رنګونه|رنگ‌ها
Company|شرکت|شرکت
Conflict Resolution|د ټکر حل|حل تعارض
Control Center|د کنټرول مرکز|مرکز کنترول
Cost Centers|د لګښت مرکزونه|مراکز هزینه
Countries|هېوادونه|کشورها
Coupons|کوپونونه|کوپن‌ها
Create Journal Entry|ژورنال ثبت جوړ کړئ|ایجاد ثبت روزنامه
Create Purchase Invoice|د پېر بل جوړ کړئ|ایجاد بل خرید
Create Sales Invoice|د پلور بل جوړ کړئ|ایجاد بل فروش
Credit Notes|کریډټ یادښتونه|یادداشت‌های کریدت
Currencies|اسعار|اسعار
Currency Exchange|د اسعارو تبادله|تبادلهٔ اسعار
Currency|اسعار|اسعار
Custom Fields|ځانګړې ساحې|فیلدهای سفارشی
Customer Categories|د پېرودونکو کټګورۍ|دسته‌بندی مشتریان
Customers|پېرودونکي|مشتریان
Customers & Partners|پېرودونکي او شریکان|مشتریان و شرکا
Debit Notes|ډیبټ یادښتونه|یادداشت‌های دبت
Delivery Notes|د سپارنې یادښتونه|حواله‌های تحویل
Departments|څانګې|بخش‌ها
Devices|وسایل|دستگاه‌ها
Discount Groups|د تخفیف ډلې|گروه‌های تخفیف
Discount Rules|د تخفیف قواعد|قوانین تخفیف
Executive Alerts|اجرايي خبرتیاوې|هشدارهای اجرایی
Expense Analysis|د لګښتونو تحلیل|تحلیل مصارف
Expense Categories|د لګښت کټګورۍ|دسته‌بندی مصارف
File Storage|د فایلونو ځای|ذخیرهٔ فایل
Finance|مالیه|مالی
Financial Statements|مالي صورتحسابونه|صورت‌های مالی
Fiscal Years|مالي کلونه|سال‌های مالی
Forecast vs Actual|اټکل او اصلي|پیش‌بینی در برابر واقعی
General Ledger|عمومي دفتر|دفتر کل
Goods Receipts|د توکو ترلاسه کول|رسید کالا
Governance|حکمرانی|حاکمیت داده
Governance (Server)|حکمرانی (سرور)|حاکمیت داده (سرور)
Data Governance|د معلوماتو حکمرانی|حاکمیت داده
Inbox|راغلي|صندوق ورودی
Income Categories|د عاید کټګورۍ|دسته‌بندی درآمد
Inventory|ګدام|موجودی
Inventory Adjustment|د ګدام سمون|تعدیل موجودی
Inventory Hub|د ګدام مرکز|مرکز موجودی
Inventory Settings|د ګدام تنظیمات|تنظیمات موجودی
Inventory Valuation|د ګدام ارزونه|ارزش‌گذاری موجودی
Journal Entries|ژورنال ثبتونه|ثبت‌های روزنامه
License|جواز|مجوز
Make Payment|تادیه وکړئ|پرداخت
Manufacturers|جوړوونکي|تولیدکنندگان
Master Data Hub|د اصلي معلوماتو مرکز|مرکز داده‌های پایه
Measurement Categories|د اندازې کټګورۍ|دسته‌بندی اندازه‌گیری
Monitoring|څارنه|نظارت
New Customer|نوی پېرودونکی|مشتری جدید
New Purchase Order|نوی د پېر امر|سفارش خرید جدید
New Quotation|نوې بیه ورکونه|پیش‌بل جدید
New Sales Order|نوی د پلور امر|سفارش فروش جدید
New Supplier|نوی عرضه کوونکی|تهیه‌کنندهٔ جدید
Notification Center|د خبرتیاوو مرکز|مرکز اعلان‌ها
Offline Mode|بې انټرنټه حالت|حالت آفلاین
Offline Queue|بې انټرنټه کتار|صف آفلاین
Onboarding / Company Setup|د شرکت جوړول|راه‌اندازی شرکت
Partner Dashboard|د شریکانو ډشبورډ|داشبورد شرکا
Payment Methods|د تادیې لارې|روش‌های پرداخت
Payment Terms|د تادیې شرطونه|شرایط پرداخت
Payments|تادیې|پرداخت‌ها
Posting Rules|د ثبت قواعد|قوانین ثبت
Price Approvals|د بیې منظورۍ|تأیید قیمت‌ها
Price Evaluator|د بیې ارزونکی|ارزیاب قیمت
Price History|د بیې تاریخچه|تاریخچهٔ قیمت
Price Lists|د بیو لېستونه|لیست‌های قیمت
Price Rules|د بیې قواعد|قوانین قیمت
Pricing & Tax|بیه او مالیه|قیمت و مالیه
Product Categories|د محصول کټګورۍ|دسته‌بندی محصولات
Product Dashboard|د محصول ډشبورډ|داشبورد محصولات
Product Subcategories|د محصول فرعي کټګورۍ|زیردسته‌های محصول
Products|محصولات|محصولات
Profit & Loss|ګټه او زیان|مفاد و ضرر
Projects|پروژې|پروژه‌ها
Promotions|پروموشنونه|تبلیغات فروش
Purchase|پېر|خرید
Purchases|پېرونه|خریدها
Purchase Documents|د پېر اسناد|اسناد خرید
Purchase Invoices|د پېر بلونه|بلهای خرید
Purchase Invoice|د پېر بل|بل خرید
Purchase Orders|د پېر امرونه|سفارش‌های خرید
Purchase Order|د پېر امر|سفارش خرید
Purchase Requests|د پېر غوښتنې|درخواست‌های خرید
Purchase Returns|د پېر بېرته ستنول|برگشت خرید
Quotations|بیه ورکونې|پیش‌بلها
Quotation|بیه ورکونه|پیش‌بل
Receipts|رسیدونه|رسیدها
Receive Payment|تادیه ترلاسه کړئ|دریافت پرداخت
Recurring Journals|تکراري ژورنالونه|روزنامه‌های تکراری
Reference Data|مرجع معلومات|داده‌های مرجع
Release Operations|د خپرونې عملیات|عملیات انتشار
Reorder Alerts|د بیا امر خبرتیاوې|هشدار سفارش مجدد
Report Center|د راپورونو مرکز|مرکز راپور‌ها
Report Designer|د راپور ډیزاینر|طراح راپور
Report Schedules|د راپور مهالوېش|زمان‌بندی راپور
Reports|راپورونه|راپور‌ها
Sales|پلور|فروش
Sales Documents|د پلور اسناد|اسناد فروش
Sales Hub|د پلور مرکز|مرکز فروش
Sales Invoices|د پلور بلونه|بلهای فروش
Sales Invoice|د پلور بل|بل فروش
Sales Orders|د پلور امرونه|سفارش‌های فروش
Sales Order|د پلور امر|سفارش فروش
Sales Returns|د پلور بېرته ستنول|برگشت فروش
Saved Reports|خوندي راپورونه|راپور‌های ذخیره‌شده
Serial Numbers|سریال نمبرونه|شماره‌های سریال
Settings|تنظیمات|تنظیمات
Shipping Methods|د لېږد لارې|روش‌های ارسال
Sizes|اندازې|سایزها
Stock|ذخیره|گدام
Stock Counts|د ذخیرې شمېرنه|شمارش گدام
Stock Movements|د ذخیرې حرکتونه|گردش گدام
Stock on Hand|موجوده ذخیره|موجودی فعلی
Supplier Categories|د عرضه کوونکو کټګورۍ|دسته‌بندی تأمین‌کنندگان
Suppliers|عرضه کوونکي|تأمین‌کنندگان
Sync Engine|د همغږۍ انجن|موتور همگام‌سازی
System|سیستم|سیستم
System Settings|د سیستم تنظیمات|تنظیمات سیستم
Tags|ټګونه|برچسب‌ها
Tax Categories|د مالیې کټګورۍ|دسته‌بندی مالیه
Tax Exemptions|د مالیې معافیتونه|معافیت‌های مالیهی
Tax Groups|د مالیې ډلې|گروه‌های مالیهی
Tax Jurisdictions|مالیاتي سیمې|حوزه‌های مالیهی
Tax Rates|د مالیې نرخونه|نرخ‌های مالیه
Tax Summary|د مالیې لنډیز|خلاصهٔ مالیه
Transfer Stock|ذخیره انتقال کړئ|انتقال موجودی
Transfers|انتقالونه|انتقال‌ها
Treasury|خزانه|خزانه
Treasury Hub|د خزانې مرکز|مرکز خزانه
Treasury Position|د خزانې حالت|وضعیت خزانه
Trial Balance|ازمایښتي بیلانس|تراز آزمایشی
Units of Measure|د اندازې واحدونه|واحدهای اندازه‌گیری
Voucher Series|د سند لړۍ|سری اسناد
Warehouse Locations|د ګدام ځایونه|مکان‌های گدام
Warehouses|ګدامونه|گدامها
Workflow Engine|د کار جریان انجن|موتور گردش کار
About eKhata|د eKhata په اړه|دربارهٔ eKhata
Favorites|خوښې|علاقه‌مندی‌ها
Recent|وروستي|اخیر
Search|لټون|جستجو
Menu|مینو|منو
Branch|څانګه|شعبه
Language|ژبه|زبان
English|English|English
Theme|بڼه|پوسته
Light|روښانه|روشن
Dark|تیاره|تاریک
Comfortable|پراخ|راحت
Compact|کمپکټ|فشرده
Density|ګڼوالی|تراکم
Sign out|وتل|خروج
Sign in|ننوتل|ورود
Company & profile|شرکت او پروفایل|شرکت و پروفایل
Revenue & income|عاید او درآمد|درآمد و عواید
Costs & expenses|لګښتونه او مصارف|هزینه‌ها و مصارف
Cash & bank balances|نغدې او بانکي بیلانسونه|موجودی نقد و بانک
Working capital|کاري پانګه|سرمایهٔ در گردش
Profitability & reports|ګټه او راپورونه|مفاد و راپور‌ها
Sales revenue|د پلور عاید|درآمد فروش
Other income|نور عاید|سایر درآمدها
Top earners|تر ټولو ډېر عاید|پردرآمدترین‌ها
Cost of goods sold|د پلورل شوو توکو لګښت|بهای تمام‌شدهٔ کالای فروش‌رفته
Operating expenses|عملیاتي لګښتونه|هزینه‌های عملیاتی
Other expenses|نور لګښتونه|سایر هزینه‌ها
Cash on hand|لاس ته نغدې|نقد در دست
Bank accounts|بانکي حسابونه|حساب‌های بانکی
Receivables to collect|د ټولولو پورونه|مطالبات قابل وصول
Payables due|د ورکړې پورونه|بدهی‌های قابل پرداخت
Gross profit|ناخالصه ګټه|مفاد ناخالص
Net margin|خالص حاشیه|حاشیهٔ خالص
Net profit this month|د دې میاشتې خالصه ګټه|مفاد خالص این ماه
Open a financial report|مالي راپور پرانیزئ|باز کردن راپور مالی
Review expenses|لګښتونه وګورئ|بررسی مصارف
View aging report|د پورونو د عمر راپور وګورئ|مشاهدهٔ راپور سن بدهی
View cash accounts|نغدي حسابونه وګورئ|مشاهدهٔ حساب‌های نقدی
View sales invoices|د پلور بلونه وګورئ|مشاهدهٔ بلهای فروش
Money available right now|همدا اوس شته پیسې|پول موجود در همین لحظه
What it cost to run your business|ستاسو د سوداګرۍ لګښت|هزینهٔ اداره کسب‌وکار شما
What remains after all business costs|د ټولو لګښتونو وروسته پاتې|باقی‌مانده پس از همهٔ هزینه‌ها
What you need to collect and pay|څه باید ټول او ورکړل شي|آنچه باید وصول و پرداخت شود
What your business earned this month|ستاسو سوداګرۍ دا میاشت څومره وګټل|درآمد کسب‌وکار شما در این ماه
No customer sales recorded this month.|دا میاشت د پېرودونکو پلور نه دی ثبت شوی.|این ماه فروشی به مشتریان ثبت نشده است.
New invoice|نوی بل|بل جدید
Record expense|لګښت ثبت کړئ|ثبت هزینه
Quick access|چټک لاسرسی|دسترسی سریع
Quick|چټک|سریع
Account|حساب|حساب
Add line|کرښه زیاته کړئ|افزودن سطر
Amount|مقدار|مبلغ
Back|شاته|بازگشت
Date|نېټه|تاریخ
Description|تشریح|شرح
Details|جزییات|جزئیات
Doc No|د سند نمبر|شمارهٔ سند
Line Items|توکي|اقلام
No documents yet.|تر اوسه سند نشته.|هنوز سندی وجود ندارد.
No lines yet.|تر اوسه کرښه نشته.|هنوز سطری وجود ندارد.
Notes|یادښتونه|یادداشت‌ها
Partner|شریک|طرف حساب
Qty|شمېر|تعداد
Reference|حواله|مرجع
Status|حالت|وضعیت
Total|ټول|جمع کل
Unit Price|د واحد بیه|قیمت واحد
Product|محصول|محصول
Customer|پېرودونکی|مشتری
Supplier|عرضه کوونکی|تهیه‌کننده
Save|خوندي کړئ|ذخیره
Saving...|خوندي کېږي...|در حال ذخیره...
Cancel|لغوه|لغو
Delete|ړنګول|حذف
Edit|سمون|ویرایش
View|کتل|مشاهده
Close|بندول|بستن
Actions|کړنې|عملیات
Export|صادرول|خروجی
Print|چاپ|چاپ
Filter|فلټر|فیلتر
Name|نوم|نام
Code|کوډ|کد
Type|ډول|نوع
Active|فعال|فعال
Inactive|غیر فعال|غیرفعال
Draft|مسوده|پیش‌نویس
Approved|منظور شوی|تأییدشده
Posted|ثبت شوی|ثبت‌شده
Cancelled|لغوه شوی|لغوشده
Paid|ورکړل شوی|پرداخت‌شده
Unpaid|نه ورکړل شوی|پرداخت‌نشده
Debit|ډیبټ|دبت
Credit|کریډټ|کریدت
Balance|بیلانس|مانده
Subtotal|فرعي ټول|جمع جزء
Discount|تخفیف|تخفیف
Tax|مالیه|مالیه
Phone|تلیفون|تلفن
Address|پته|آدرس
Email|برېښنالیک|ایمیل
Password|پټنوم|رمز عبور
Confirm password|پټنوم تایید کړئ|تأیید رمز عبور
New password|نوی پټنوم|رمز عبور جدید
Remember me|ما په یاد ولره|مرا به خاطر بسپار
Trust this device|په دې وسیله باور وکړئ|به این دستگاه اعتماد کن
Mobile number|د موبایل شمېره|شمارهٔ موبایل
Back to sign in|بېرته ننوتلو ته|بازگشت به ورود
Try again|بیا هڅه وکړئ|دوباره تلاش کنید
Loading...|راپورته کېږي...|در حال بارگذاری...
Loading workspace…|کاري ځای راپورته کېږي…|در حال بارگذاری فضای کار…
Select a company first.|لومړی شرکت وټاکئ.|ابتدا یک شرکت انتخاب کنید.
Select a company to continue.|د دوام لپاره شرکت وټاکئ.|برای ادامه یک شرکت انتخاب کنید.
Welcome to eKhata|eKhata ته ښه راغلاست|به eKhata خوش آمدید
System status|د سیستم حالت|وضعیت سیستم
You are offline|تاسو بې انټرنټه یاست|شما آفلاین هستید
Waiting to sync|د همغږۍ په تمه|در انتظار همگام‌سازی
Sync now|اوس همغږي کړئ|همین حالا همگام‌سازی کن
Sync|همغږي|همگام‌سازی
Online|آنلاین|آنلاین
Offline|بې انټرنټه|آفلاین
Yes|هو|بله
No|نه|خیر
All|ټول|همه
Today|نن|امروز
This month|دا میاشت|این ماه
From|له|از
To|تر|تا
Period|موده|دوره
Opening balance|پیل بیلانس|ماندهٔ افتتاحیه
Closing balance|پای بیلانس|ماندهٔ پایانی
Revenue|عاید|درآمد
Expenses|لګښتونه|مصارف
Net profit|خالصه ګټه|مفاد خالص
Assets|شتمنۍ|دارایی‌ها
Liabilities|مسؤلیتونه|بدهی‌ها
Equity|پانګه|سرمایه
Income|عاید|درآمد
Expense|لګښت|هزینه
Cash|نغدې|نقد
Bank|بانک|بانک
Help|مرسته|راهنما
Notifications|خبرتیاوې|اعلان‌ها
Mark all read|ټول لوستل شوي|علامت‌گذاری همه به‌عنوان خوانده‌شده
Company profile|د شرکت پېژندنه|مشخصات شرکت
Company profile saved|د شرکت معلومات خوندي شول|مشخصات شرکت ذخیره شد
Company profile could not be saved.|د شرکت معلومات خوندي نه شول.|مشخصات شرکت ذخیره نشد.
Company name|د شرکت نوم|نام شرکت
Legal name (optional)|قانوني نوم (اختیاري)|نام قانونی (اختیاری)
Company email|د شرکت برېښنالیک|ایمیل شرکت
Company phone|د شرکت د تلیفون شمېره|شمارهٔ تلفن شرکت
Company address|د شرکت پته|آدرس شرکت
Country|هېواد|کشور
Tax identification number|د مالیې پېژندنې شمېره|شمارهٔ تشخیصیهٔ مالیهی
Business registration number|د سوداګرۍ د ثبت شمېره|شمارهٔ ثبت تجارت
Website|وېبپاڼه|وب‌سایت
Upload logo|لوګو پورته کړئ|بارگذاری لوگو
Remove logo|لوګو لرې کړئ|حذف لوگو
Company logo|د شرکت لوګو|لوگوی شرکت
Financial setup|مالي تنظیمات|تنظیمات مالی
Business type|د سوداګرۍ ډول|نوع تجارت
Base currency|بنسټیز اسعار|اسعار پایه
Fiscal year start month|د مالي کال د پیل میاشت|ماه آغاز سال مالی
Save changes|بدلونونه خوندي کړئ|ذخیرهٔ تغییرات
Only company owners and administrators can edit this profile.|یوازې د شرکت خاوندان او مدیران دا معلومات بدلولای شي.|فقط مالکان و مدیران شرکت می‌توانند این مشخصات را ویرایش کنند.
Logo could not be loaded.|لوګو ښکاره نه شوه.|لوگو بارگذاری نشد.
Connect to the internet to update your company profile.|د شرکت د معلوماتو د بدلولو لپاره له انټرنټ سره وصل شئ.|برای به‌روزرسانی مشخصات شرکت به اینترنت وصل شوید.
Choose a PNG, JPEG or WebP logo.|د PNG، JPEG یا WebP بڼې لوګو وټاکئ.|یک لوگو با قالب PNG، JPEG یا WebP انتخاب کنید.
Logo must be 2 MB or smaller.|د لوګو اندازه باید ۲ مېګابایټه یا کمه وي.|حجم لوگو باید ۲ مگابایت یا کمتر باشد.
Category|کټګوري|کتگوری
Saved|خوندي شو|ذخیره شد
Select...|وټاکئ...|انتخاب کنید...
Archived|ارشیف شوی|آرشیف‌شده
Module|ماډیول|ماډیول
Warehouse|ګدام|گدام
Kind|ډول|نوع
Loading…|راپورته کېږي…|در حال بارگیری…
Priority|لومړیتوب|اولویت
Excel|اکسل|اکسل
Current|اوسنی|فعلی
Value|ارزښت|ارزش
Variance|توپیر|تفاوت
Class|صنف|صنف
As of|تر نېټې|تا تاریخ
Open|پرانیستی|باز
Pending|په تمه|در انتظار
Previous|مخکینی|قبلی
Reason|دلیل|دلیل
Restored|بېرته راګرځول شو|بازگردانده شد
Brand|برانډ|برند
Budget|بودیجه|بودجه
End|پای|ختم
Frequency|تکرار|تکرار
Opening|پیل|افتتاحیه
Restore|بېرته راګرځول|بازگرداندن
Scope|ساحه|ساحه
Severity|شدت|شدت
Start|پیل|آغاز
Starts at|د پیل وخت|زمان آغاز
Title|سرلیک|عنوان
Voucher|سند|سند
Actual|واقعي|واقعی
Add|زیاتول|افزودن
Archive|ارشیفول|آرشیف کردن
Closing|پای|اختتامیه
Custom|ځانګړی|دلخواه
Deleted|ړنګ شوی|حذف‌شده
Documents|اسناد|اسناد
Ends at|د پای وخت|زمان ختم
Inflow|راتګ|دریافتی
Label|نښه|برچسب
Lines|کرښې|سطرها
Next|راتلونکی|بعدی
Outflow|وتګ|پرداختی
Outstanding|پاتې|باقی‌مانده
Parent|اصلي|اصلی
Select account|حساب وټاکئ|حساب را انتخاب کنید
Symbol|سمبول|سمبول
Var %|توپیر ٪|تفاوت ٪
Voucher type|د سند ډول|نوع سند
When|کله|زمان
All statuses|ټول حالتونه|همه حالت‌ها
Base|بنسټ|اساس
Conflicts|ټکرونه|تعارض‌ها
Cost|لګښت|قیمت تمام‌شد
Created|جوړ شوی|ایجادشده
Critical|بحراني|بحرانی
Direction|لوری|جهت
Effective from|د اعتبار پیل|اعتبار از
Effective to|د اعتبار پای|اعتبار تا
Entity|موجودیت|موجودیت
Gross Profit|ناخالصه ګټه|مفاد ناخالص
Message|پیغام|پیام
Min qty|لږ تر لږه مقدار|حداقل مقدار
Mobile|موبایل|موبایل
Net Profit|خالصه ګټه|مفاد خالص
Post|ثبتول|ثبت کردن
Prev|مخکینی|قبلی
Promise|ژمنه|وعده
Report|راپور|راپور
Reset|بیا تنظیمول|تنظیم دوباره
Show archived|ارشیف شوي وښیئ|نمایش آرشیف‌شده‌ها
Time|وخت|زمان
Totals|مجموعې|مجموع‌ها
Updated|تازه شوی|به‌روز شده
Accounts|حسابونه|حساب‌ها
Action|کړنه|عمل
Added|زیات شو|افزوده شد
All Categories|ټولې کټګورۍ|همه کتگوری‌ها
All Statuses|ټول حالتونه|همه حالت‌ها
All warehouses|ټول ګدامونه|همه گدام‌ها
Approve|منظورول|تأیید کردن
Audit|تفتیش|تفتیش
Available|موجود|موجود
Bank name|د بانک نوم|نام بانک
Barcode|بارکوډ|بارکود
Calc|محاسبه|محاسبه
Clear|پاکول|پاک کردن
Credit Limit|د پور حد|حد قرضه
Default|اصلي|پیش‌فرض
Disc %|تخفیف ٪|تخفیف ٪
Discount %|تخفیف ٪|تخفیف ٪
Forecast|اټکل|پیش‌بینی
Group|ډله|گروپ
Image URL|د انځور لینک|لینک تصویر
Invoices|بلونه|بل‌ها
Locked|قفل شوی|قفل‌شده
Max qty|تر ټولو ډېر مقدار|حداکثر مقدار
Narration|شرح|شرح
Net|خالص|خالص
New|نوی|جدید
Next run|راتلونکی اجرا|اجرای بعدی
Not found.|ونه موندل شو.|یافت نشد.
Note|یادښت|یادداشت
Old|زوړ|قدیمی
On Hand|موجود|موجود
OpEx|عملیاتي لګښتونه|مصارف عملیاتی
Optional|اختیاري|اختیاری
Overdue|له مودې تېر|معیاد گذشته
Pick a product|محصول وټاکئ|محصول را انتخاب کنید
Primary|اصلي|اصلی
Rate|نرخ|نرخ
Rejected|رد شوی|ردشده
Removed|لرې شو|برداشته شد
Reserved|ساتل شوی|ریزرف‌شده
Retail|پرچون|پرچون
Retention|ساتنه|نگهداری
Role|رول|نقش
Start date|د پیل نېټه|تاریخ آغاز
Unit price|د واحد بیه|قیمت واحد
Zone|ساحه|ساحه
— none —|— هېڅ —|— هیچ —
Account Ledger|د حساب دفتر|دفتر حساب
Account number|د حساب شمېره|شمارهٔ حساب
Actor|کاروونکی|کاربر
Addresses|پتې|آدرس‌ها
Aging Analysis|د پورونو د عمر تحلیل|تحلیل عمر قرضه‌ها
Aisle|دهلیز|دهلیز
All Partners|ټول شریکان|همه طرف‌های حساب
All Types|ټول ډولونه|همه انواع
All categories|ټولې کټګورۍ|همه کتگوری‌ها
All types|ټول ډولونه|همه انواع
Apply|پلي کول|تطبیق کردن
Archive selected|ټاکل شوي ارشیف کړئ|آرشیف کردن انتخاب‌شده‌ها
Archived selection|ټاکل شوي ارشیف شول|انتخاب‌شده‌ها آرشیف شدند
Archives|ارشیفونه|آرشیف‌ها
Avg Cost|منځنی لګښت|اوسط قیمت تمام‌شد
Avg cost|منځنی لګښت|اوسط قیمت تمام‌شد
Backup & Recovery Center|د بیک اپ او بیا راګرځولو مرکز|مرکز بک‌اپ و بازیابی
Backups|بیک اپونه|بک‌اپ‌ها
Bank Accounts|بانکي حسابونه|حساب‌های بانکی
Barcode Manager|د بارکوډ مدیریت|مدیریت بارکود
Bin|خانه|خانه
Business Partners|سوداګریز شریکان|طرف‌های تجارتی
Buy X get Y|X واخلئ Y وړیا|X بخرید Y رایگان
CFO Dashboard|د مالي مدیر ډشبورډ|داشبورد مدیر مالی
Carrier|لېږدوونکی|انتقال‌دهنده
Cash Flow Summary|د نغدي جریان لنډیز|خلاصهٔ جریان نقدی
Cash In|نغدي راتګ|دریافت نقد
Cash Inflow|نغدي راتګ|دریافتی نقد
Cash Out|نغدي وتګ|پرداخت نقد
Cash Outflow|نغدي وتګ|پرداختی نقد
Checksum|چک‌سم|چک‌سم
Closed|تړل شوی|بسته‌شده
Color|رنګ|رنگ
Company Name|د شرکت نوم|نام شرکت
Comparative|پرتلیز|مقایسوی
Compare|پرتله کول|مقایسه
Compare with|پرتله له|مقایسه با
Completed|بشپړ شوی|تکمیل‌شده
Compound|مرکب|مرکب
Conflict Resolution Center|د ټکرونو د حل مرکز|مرکز حل تعارض
Contact|اړیکه|تماس
Contacts|اړیکې|تماس‌ها
Contributions|ونډې|سهم‌گذاری‌ها
Coupon|کوپون|کوپن
Credit:|کریډټ:|کریدت:
Daily|ورځنی|روزانه
Days|ورځې|روز
Debit:|ډیبټ:|دبت:
Decimal precision|د اعشاریې دقت|دقت اعشاری
Default Currency|اصلي اسعار|اسعار پیش‌فرض
Default Language|اصلي ژبه|زبان پیش‌فرض
Detail|جزییات|جزئیات
Distributions|وېش|توزیع‌ها
Due|د تادیې وړ|قابل پرداخت
Each line needs an account|هره کرښه حساب ته اړتیا لري|هر سطر به یک حساب نیاز دارد
Empty file|تش فایل|فایل خالی
End date|د پای نېټه|تاریخ ختم
Ends|پای|ختم
Enterprise Control Center|د شرکت د کنټرول مرکز|مرکز کنترول شرکت
Exchange rate|د اسعارو نرخ|نرخ اسعار
Expires|پای ته رسېږي|ختم اعتبار
Failed|ناکام|ناکام
Field|ساحه|فیلد
Filters|فلټرونه|فیلترها
Fixed amount|ثابت مبلغ|مبلغ ثابت
Forever|تل|همیشه
Format|بڼه|قالب
Future|راتلونکی|آینده
General|عمومي|عمومی
Generated|جوړ شوی|ایجادشده
Go home|اصلي پاڼې ته|رفتن به صفحهٔ اصلی
Header|سرلیک|سرصفحه
High|لوړ|بلند
Identity|هویت|هویت
Images|انځورونه|تصاویر
Input tax|د پېر مالیه|مالیهٔ خرید
Input taxable|د پېر مالیه وړ مبلغ|مبلغ مشمول مالیهٔ خرید
Interactive Analytics|تعاملي تحلیل|تحلیل تعاملی
Inventory Value|د زېرمې ارزښت|ارزش موجودی
Invoice|بل|بل
Invoiced total|د بلونو مجموعه|مجموع بل‌ها
Legal hold|قانوني بندیز|توقیف قانونی
Level|کچه|سطح
Line|کرښه|سطر
Lookup|لټون|جستجو
Low|ټیټ|پایین
Loyalty|وفاداري|وفاداری
Mark as read|لوستل شوی په نښه کړئ|علامت‌گذاری به‌عنوان خوانده‌شده
Mark cleared|تصفیه شوی په نښه کړئ|علامت‌گذاری به‌عنوان تصفیه‌شده
Max price|لوړه بیه|حداکثر قیمت
Medium|منځنی|متوسط
Min price|ټیټه بیه|حداقل قیمت
Monthly|میاشتنی|ماهانه
Months|میاشتې|ماه
Net Cash Flow|خالص نغدي جریان|جریان نقدی خالص
Net Profit Share|د خالصې ګټې ونډه|سهم مفاد خالص
Net movement|خالص حرکت|حرکت خالص
New Batch|نوی بچ|بچ جدید
New Movement|نوی حرکت|حرکت جدید
New Product|نوی محصول|محصول جدید
New Serial|نوی سریال|سریال جدید
New schedule|نوی مهالوېش|زمان‌بندی جدید
No data.|معلومات نشته.|معلوماتی وجود ندارد.
No events yet.|تر اوسه پېښه نشته.|هنوز رویدادی وجود ندارد.
No transactions.|معامله نشته.|معامله‌ای وجود ندارد.
None yet.|تر اوسه هېڅ نشته.|هنوز چیزی وجود ندارد.
Open Alerts|پرانیستې خبرتیاوې|هشدارهای باز
Open orders|پرانیستي امرونه|فرمایش‌های باز
Operating Profit|عملیاتي ګټه|مفاد عملیاتی
Other|نور|سایر
Output tax|د پلور مالیه|مالیهٔ فروش
Output taxable|د پلور مالیه وړ مبلغ|مبلغ مشمول مالیهٔ فروش
Owner|خاوند|مالک
Padding|د عددونو اوږدوالی|تعداد ارقام
Pending sync|د همغږۍ په تمه|در انتظار هم‌آهنگ‌سازی
Percentage|سلنه|فیصدی
Permissions|واکونه|صلاحیت‌ها
Plan|پلان|پلان
Points|نمرې|امتیاز
Post-deploy|له خپرولو وروسته|پس از نشر
Posting date|د ثبت نېټه|تاریخ ثبت
Pre-deploy|له خپرولو مخکې|پیش از نشر
Precision|دقت|دقت
Preferences|غوره توبونه|ترجیحات
Prefix|مختاړی|پیشوند
Price|بیه|قیمت
Promotion|پروموشن|پروموشن
Qty on hand|موجود مقدار|مقدار موجود
Rack|الماری|الماری
Rate %|نرخ ٪|نرخ ٪
Read-only|یوازې د لوستلو|فقط خواندنی
Record|ریکارډ|ریکارد
Records|ریکارډونه|ریکاردها
Region|سیمه|منطقه
Reject|ردول|رد کردن
Remove|لرې کول|برداشتن
Require approval|منظوري اړینه ده|نیاز به تأیید
Resolve|حل کول|حل کردن
Resolved|حل شوی|حل‌شده
Returned|بېرته ستون شوی|برگشتی
Reverse|معکوسول|معکوس کردن
Review|بیا کتنه|بازبینی
Revoke|لغوه کول|لغو کردن
Rollback|بېرته ګرځول|برگرداندن
Row actions|د کرښې کړنې|عملیات سطر
Run diagnostics|ازموینه پیل کړئ|اجرای عیب‌یابی
Sales Return|د پلور بېرته ستنول|برگشت فروش
Search...|لټون...|جستجو...
Seasonal|موسمي|موسمی
Section|برخه|بخش
Section not found|برخه ونه موندل شوه|بخش یافت نشد
Select product...|محصول وټاکئ...|محصول را انتخاب کنید...
Sessions|ناستې|نشست‌ها
Share|شریکول|شریک ساختن
Shared|شریک شوی|شریک‌شده
Size|اندازه|اندازه
Stackable|یوځای کېدونکی|قابل جمع
Starts|پیل|آغاز
Storage|حافظه|حافظه
Storage Usage|د حافظې کارونه|مصرف حافظه
Storage used|کارول شوې حافظه|حافظهٔ استفاده‌شده
Submit|سپارل|ارسال
Synced|همغږی شو|هم‌آهنگ شد
Synchronization Center|د همغږۍ مرکز|مرکز هم‌آهنگ‌سازی
System Health|د سیستم روغتیا|سلامت سیستم
Tags (comma-separated)|ټګونه (په کامې جلا)|برچسب‌ها (جدا با کامه)
Tax %|مالیه ٪|مالیه ٪
Tax group|د مالیې ډله|گروپ مالیه
Total closing|ټول پای بیلانس|مجموع بیلانس اختتامیه
Unit|واحد|واحد
Unit Cost|د واحد لګښت|قیمت تمام‌شد واحد
Unread|نالوستی|خوانده‌نشده
Usage limit|د کارونې حد|حد استفاده
Variants|بڼې|گونه‌ها
Weekly|اونیز|هفته‌وار
Weight|وزن|وزن
WhatsApp|واټساپ|واتساپ
Wholesale|عمده|عمده
Years|کلونه|سال
→ Synchronization Center|→ د همغږۍ مرکز|→ مرکز هم‌آهنگ‌سازی
1 · System Overview|۱ · د سیستم لنډیز|۱ · نمای کلی سیستم
2 · Offline Status|۲ · بې انټرنټه حالت|۲ · وضعیت آفلاین
3 · Synchronization Status|۳ · د همغږۍ حالت|۳ · وضعیت هم‌آهنگ‌سازی
4 · Backup Health|۴ · د بیک اپ روغتیا|۴ · سلامت بک‌اپ
5 · Storage Health|۵ · د حافظې روغتیا|۵ · سلامت حافظه
6 · Security Status|۶ · د امنیت حالت|۶ · وضعیت امنیت
7 · License Status|۷ · د جواز حالت|۷ · وضعیت جواز
8 · Device Activity|۸ · د وسیلو فعالیت|۸ · فعالیت دستگاه‌ها
Absolute session timeout (hours)|د ناستې وروستی حد (ساعتونه)|حد نهایی نشست (ساعت)
Absolute timeout (hours)|وروستی حد (ساعتونه)|حد نهایی (ساعت)
Accent|مرستندوی رنګ|رنگ تأکیدی
Accent Color|مرستندوی رنګ|رنگ تأکیدی
Access|لاسرسی|دسترسی
Access log|د لاسرسي ثبت|ثبت دسترسی
Access restricted|لاسرسی محدود دی|دسترسی محدود است
Account #|د حساب شمېره|شمارهٔ حساب
Account archived|حساب ارشیف شو|حساب آرشیف شد
Account balances|د حسابونو بیلانسونه|بیلانس حساب‌ها
Account name|د حساب نوم|نام حساب
Accounts Payable|ورکول کېدونکي حسابونه|حسابات قابل پرداخت
Accounts Receivable|ترلاسه کېدونکي حسابونه|حسابات قابل دریافت
Ack|تایید|تأیید
Acknowledged|تایید شو|تأیید شد
Activate|فعالول|فعال کردن
Activate License|جواز فعال کړئ|فعال کردن جواز
Active Sessions|فعالې ناستې|نشست‌های فعال
Active policies|فعالې پالیسۍ|پالیسی‌های فعال
Activities|فعالیتونه|فعالیت‌ها
Activities & Communication|فعالیتونه او اړیکې|فعالیت‌ها و ارتباطات
Add Customer|پېرودونکی زیات کړئ|افزودن مشتری
Add a customer, supplier, employee, or any business contact.|پېرودونکی، عرضه کوونکی، کارکوونکی یا بله سوداګریزه اړیکه زیاته کړئ.|مشتری، تهیه‌کننده، کارمند یا هر طرف تجارتی دیگر را اضافه کنید.
Add a new product to your catalog.|خپل کتلاګ ته نوی محصول زیات کړئ.|محصول جدیدی به کتلاگ خود اضافه کنید.
Add item|توکی زیات کړئ|افزودن قلم
Address 1|پته ۱|آدرس ۱
Address 2|پته ۲|آدرس ۲
Address Line 1|د پتې لومړۍ کرښه|سطر اول آدرس
Address Line 2|د پتې دویمه کرښه|سطر دوم آدرس
Adjust|سمول|تعدیل کردن
Adjusted|سم شوی|تعدیل‌شده
Administration Modules|د ادارې ماډیولونه|ماډیول‌های اداره
Aging|د پورونو عمر|عمر قرضه‌ها
Alert Center|د خبرتیاوو مرکز|مرکز هشدارها
All Brands|ټول برانډونه|همه برندها
All Codes for this Product|د دې محصول ټول کوډونه|همه کودهای این محصول
All Groups|ټولې ډلې|همه گروپ‌ها
All classes|ټول صنفونه|همه صنف‌ها
All companies|ټول شرکتونه|همه شرکت‌ها
All directions|ټول لوري|همه جهت‌ها
All document types|د سند ټول ډولونه|همه انواع سند
All exports are audited.|ټول صادرات تفتیش کېږي.|همه صادرات ثبت و تفتیش می‌شوند.
All fiscal years|ټول مالي کلونه|همه سال‌های مالی
All inventory transactions.|د زېرمې ټولې معاملې.|همه معاملات موجودی.
All ledger accounts with debit / credit totals|د دفتر ټول حسابونه د ډیبټ / کریډټ مجموعو سره|همه حساب‌های دفتر با مجموع دبت / کریدت
All priorities|ټول لومړیتوبونه|همه اولویت‌ها
All severities|ټول شدتونه|همه شدت‌ها
All status|ټول حالتونه|همه حالت‌ها
All systems nominal.|ټول سیستمونه سم کار کوي.|همه سیستم‌ها درست کار می‌کنند.
Allow CSV export|د CSV صادرولو اجازه ورکړئ|اجازهٔ صادر کردن CSV
Already saved on server|مخکې په سرور کې خوندي شوی|قبلاً در سرور ذخیره شده است
Alt text|بدیل متن|متن بدیل
Always on — delivered to the header bell and the Enterprise Inbox.|تل فعال — د سرپاڼې زنګ او راغلو پیغامونو صندوق ته رسېږي.|همیشه فعال — به زنگ سرصفحه و صندوق ورودی می‌رسد.
Amount must be positive|مبلغ باید مثبت وي|مبلغ باید مثبت باشد
Announcement published.|اعلان خپور شو.|اعلان نشر شد.
Announcements|اعلانونه|اعلانات
Announcements are visible to the configured audience while active.|اعلانونه د فعالیت پر مهال ټاکل شوو کاروونکو ته ښکاري.|اعلانات در زمان فعال بودن برای مخاطبان تعیین‌شده نمایش داده می‌شوند.
Anonymous|بې نومه|ناشناس
Appearance|بڼه|ظاهر
Application Name|د اپلیکېشن نوم|نام برنامه
Applied on next posted movement. Existing balances unchanged.|په راتلونکي ثبت شوي حرکت پلي کېږي. اوسني بیلانسونه نه بدلېږي.|بر حرکت ثبت‌شدهٔ بعدی تطبیق می‌شود. بیلانس‌های فعلی تغییر نمی‌کند.
Applies to purchases|پر پېر پلي کېږي|بر خرید تطبیق می‌شود
Applies to sales|پر پلور پلي کېږي|بر فروش تطبیق می‌شود
Apply on top of prior taxes|د مخکینیو مالیو له پاسه پلي کړئ|تطبیق بالای مالیه‌های قبلی
Apply retention policy|د ساتنې پالیسي پلي کړئ|تطبیق پالیسی نگهداری
Approval Inbox|د منظوریو صندوق|صندوق تأییدها
Approval required for changes|د بدلونونو لپاره منظوري اړینه ده|برای تغییرات تأیید لازم است
Approval steps|د منظورۍ پړاوونه|مراحل تأیید
Archive a record|ریکارډ ارشیف کړئ|آرشیف کردن ریکارد
Archive center|د ارشیف مرکز|مرکز آرشیف
Archive record|ریکارډ ارشیف کړئ|آرشیف کردن ریکارد
Archived Records|ارشیف شوي ریکارډونه|ریکاردهای آرشیف‌شده
Archived on server|په سرور کې ارشیف شو|در سرور آرشیف شد
Asset Purchase|د شتمنۍ پېر|خرید دارایی
Assets, liabilities, and equity as of a date|په یوه نېټه شتمنۍ، دیون او پانګه|دارایی‌ها، بدهی‌ها و سرمایه در یک تاریخ
Attach a file (offline-safe)|فایل ضمیمه کړئ (بې انټرنټه هم کار کوي)|ضمیمه کردن فایل (بدون انترنت هم کار می‌کند)
Attachment URL|د ضمیمې لینک|لینک ضمیمه
Attention|پاملرنه|توجه
Audience roles|د مخاطبانو رولونه|نقش‌های مخاطبان
Audit Log|د تفتیش ثبت|ثبت تفتیش
Audit every security change|هر امنیتي بدلون ثبت کړئ|ثبت هر تغییر امنیتی
Audit trail|د تفتیش لړۍ|سابقهٔ تفتیش
Authentication Settings|د ننوتلو تنظیمات|تنظیمات ورود
Auto cleanup|اتومات پاکول|پاک‌سازی خودکار
Auto-apply|اتومات پلي کول|تطبیق خودکار
Auto-post|اتومات ثبت|ثبت خودکار
Auto-trust first device per user|د هر کاروونکي لومړۍ وسیله اتومات باوري وګڼئ|اعتماد خودکار به اولین دستگاه هر کاربر
Automatic|اتومات|خودکار
Automatic (every 30s)|اتومات (هر ۳۰ ثانیې)|خودکار (هر ۳۰ ثانیه)
Automatic Synchronization|اتومات همغږي|هم‌آهنگ‌سازی خودکار
Automatic business alerts across finance, cash, receivables, and inventory|د مالي چارو، نغدو، طلباتو او زېرمې اتومات خبرتیاوې|هشدارهای خودکار برای امور مالی، نقد، طلبات و موجودی
Automatic schedule|اتومات مهالوېش|زمان‌بندی خودکار
Automatic, manual, or coupon-driven promotions.|اتومات، لاسي یا د کوپون پر بنسټ پروموشنونه.|پروموشن‌های خودکار، دستی یا با کوپن.
Back to Administration|بېرته ادارې ته|بازگشت به اداره
Back to inbox|بېرته صندوق ته|بازگشت به صندوق ورودی
Backup deleted|بیک اپ ړنګ شو|بک‌اپ حذف شد
Backup history|د بیک اپ تاریخچه|تاریخچهٔ بک‌اپ
Backup note|د بیک اپ یادښت|یادداشت بک‌اپ
Balance per cash/bank account as of a given date|په ټاکلې نېټه د هر نغدي/بانکي حساب بیلانس|بیلانس هر حساب نقد/بانک در تاریخ معین
Bank / Cash Account|بانکي / نغدي حساب|حساب بانک / نقد
Bank Position|د بانک حالت|وضعیت بانک
Bank account|بانکي حساب|حساب بانکی
Bank branch|د بانک څانګه|شعبهٔ بانک
Bank — Current|بانک — جاري|بانک — جاری
Bank — Foreign Currency|بانک — بهرني اسعار|بانک — اسعار خارجی
Bank — Savings|بانک — سپما|بانک — پس‌انداز
Base Cost|بنسټیز لګښت|قیمت تمام‌شد پایه
Base cost|بنسټیز لګښت|قیمت تمام‌شد پایه
Base unit|بنسټیز واحد|واحد اساسی
Batch|بچ|بچ
Batch #|د بچ شمېره|شمارهٔ بچ
Batch No|د بچ شمېره|شمارهٔ بچ
Beta|ازمایښتي|آزمایشی
Bind to the OTP SMS provider once configured in Authentication settings.|کله چې د ننوتلو په تنظیماتو کې د SMS خدمت تنظیم شي، له هغه سره یې ونښلوئ.|پس از تنظیم خدمات پیامک در تنظیمات ورود، به آن وصل کنید.
Blocked|بند شوی|مسدود
Body font|د متن فونټ|فونت متن
Bounced|برګشت شوی|برگشت‌خورده
Branch Configuration|د څانګې تنظیمات|تنظیمات شعبه
Branch-specific|څانګې ته ځانګړی|مخصوص شعبه
Branches|څانګې|شعبه‌ها
Branding reset to defaults|نښه او بڼه لومړني حالت ته وګرځېده|برندینگ به حالت اولیه برگشت
Branding saved. All reports and exports now use this design.|نښه او بڼه خوندي شوه. ټول راپورونه او صادرات اوس دا ډیزاین کاروي.|برندینگ ذخیره شد. همه راپورها و صادرات اکنون از این طرح استفاده می‌کنند.
Broadcasts appear as a banner and land in every eligible user's inbox.|اعلانونه د بنر په توګه ښکاري او د هر وړ کاروونکي صندوق ته رسېږي.|اعلانات به شکل بنر نمایش داده می‌شود و به صندوق هر کاربر واجد شرایط می‌رسد.
Browse settings|تنظیمات وګورئ|مرور تنظیمات
Browser denied notification permission.|براوزر د خبرتیاوو اجازه ورنه کړه.|مرورگر اجازهٔ اعلان‌ها را نداد.
Bundle Components|د بنډل برخې|اجزای بسته
Bundle Items|د بنډل توکي|اقلام بسته
Business License|د سوداګرۍ جواز|جواز تجارت
Buy qty|د اخیستلو مقدار|مقدار خرید
Buy qty (for buy/get)|د اخیستلو مقدار (واخلئ/وړیا)|مقدار خرید (بخرید/بگیرید)
By Product Type|د محصول د ډول له مخې|به اساس نوع محصول
By Type|د ډول له مخې|به اساس نوع
Bypass blocked|تېرېدل بند دي|دور زدن مسدود است
Cache Management|د کېش مدیریت|مدیریت حافظهٔ موقت
Cached Records|زېرمه شوي ریکارډونه|ریکاردهای ذخیره‌شده
Calculation|محاسبه|محاسبه
Campaign|کمپاین|کمپاین
Capture configuration changes|د تنظیماتو بدلونونه ثبت کړئ|ثبت تغییرات تنظیمات
Capture data changes|د معلوماتو بدلونونه ثبت کړئ|ثبت تغییرات معلومات
Capture exports|صادرات ثبت کړئ|ثبت صادرات
Capture logins & logouts|ننوتل او وتل ثبت کړئ|ثبت ورود و خروج
Card|کارت|کارت
Cash Inflow vs Outflow|نغدي راتګ او وتګ|دریافتی و پرداختی نقد
Cash Position|د نغدو حالت|وضعیت نقد
Cash account|نغدي حساب|حساب نقد
Cash, bank, cheques, and currency exchange.|نغدې، بانک، چکونه او د اسعارو تبادله.|نقد، بانک، چک‌ها و تبادلهٔ اسعار.
Cash, petty cash, and bank accounts.|نغدې، وړې نغدې او بانکي حسابونه.|نقد، صندوق کوچک و حساب‌های بانکی.
Catalog of all products, services, digital items, and bundles.|د ټولو محصولاتو، خدمتونو، ډیجیټل توکو او بنډلونو کتلاګ.|کتلاگ همه محصولات، خدمات، اقلام دیجیتال و بسته‌ها.
Categories|کټګورۍ|کتگوری‌ها
Ccy|اسعار|اسعار
Central database for customers, suppliers, employees, and all business contacts.|د پېرودونکو، عرضه کوونکو، کارکوونکو او ټولو سوداګریزو اړیکو مرکزي ډیټابېس.|دیتابیس مرکزی مشتریان، تهیه‌کنندگان، کارمندان و همه طرف‌های تجارتی.
Central, reusable reference data used by every module.|مرکزي مرجع معلومات چې هر ماډیول یې کاروي.|معلومات مرجع مرکزی که هر ماډیول از آن استفاده می‌کند.
Certificate|تصدیقنامه|تصدیق‌نامه
Certificate #|د تصدیقنامې شمېره|شمارهٔ تصدیق‌نامه
Certified accounting|تصدیق شوې محاسبه|محاسبهٔ تصدیق‌شده
Change %|بدلون ٪|تغییر ٪
Change Audit|د بدلونونو تفتیش|تفتیش تغییرات
Channel|چینل|کانال
Checkbox|چک‌بکس|چک‌باکس
Cheque|چک|چک
Cheque No|د چک شمېره|شمارهٔ چک
Choose account|حساب وټاکئ|حساب را انتخاب کنید
Choose an account|یو حساب وټاکئ|یک حساب را انتخاب کنید
Choose the destination account|د مقصد حساب وټاکئ|حساب مقصد را انتخاب کنید
City|ښار|شهر
Clear all local data|د دې وسیلې ټول معلومات پاک کړئ|پاک کردن همه معلومات این دستگاه
Clear rollback flag|د بېرته ګرځولو نښه پاکه کړئ|پاک کردن علامت برگرداندن
Clear temporary files|لنډمهاله فایلونه پاک کړئ|پاک کردن فایل‌های موقت
Clear this company|دا شرکت پاک کړئ|پاک کردن این شرکت
Cleared|تصفیه شوی|تصفیه‌شده
Click the star next to any sidebar module to pin it here.|د هر ماډیول څنګ ته ستوری کېکاږئ چې دلته یې وټومبئ.|برای سنجاق کردن هر ماډیول در این‌جا، ستارهٔ کنار آن را بزنید.
Close cash session|نغدي ناسته وتړئ|بستن جلسهٔ صندوق
Close session|ناسته وتړئ|بستن جلسه
Closing amount (expected)|د پای مبلغ (متوقع)|مبلغ اختتامیه (متوقع)
Cloud (coming soon)|کلاوډ (ژر راځي)|کلاود (به‌زودی)
Code expired|کوډ پای ته رسېدلی|کود منقضی شده است
Code length|د کوډ اوږدوالی|طول کود
Collect outstanding invoices and plan upcoming supplier payments.|پاتې بلونه ټول کړئ او د عرضه کوونکو راتلونکې تادیې پلان کړئ.|بل‌های باقی‌مانده را وصول و پرداخت‌های آیندهٔ تهیه‌کنندگان را پلان کنید.
Coming soon|ژر راځي|به‌زودی
Comment (optional)…|تبصره (اختیاري)…|تبصره (اختیاری)…
Companies|شرکتونه|شرکت‌ها
Company branding for every report & export|د هر راپور او صادراتو لپاره د شرکت نښه او بڼه|برندینگ شرکت برای هر راپور و صادرات
Company cache cleared|د شرکت کېش پاک شو|حافظهٔ موقت شرکت پاک شد
Company created|شرکت جوړ شو|شرکت ایجاد شد
Company- and role-scoped notifications across every module.|په هر ماډیول کې د شرکت او رول پر بنسټ خبرتیاوې.|اعلان‌ها به اساس شرکت و نقش در همه ماډیول‌ها.
Company-wide costing and stock rules.|د ټول شرکت لپاره د لګښت او زېرمې قواعد.|قواعد قیمت تمام‌شد و موجودی برای تمام شرکت.
Comparative income statement|پرتلیز د عوایدو صورت|صورت عواید مقایسوی
Compare from|پرتله له|مقایسه از
Compare posted actuals to any active budget|ثبت شوي واقعي ارقام له هرې فعالې بودیجې سره پرتله کړئ|ارقام واقعی ثبت‌شده را با هر بودجهٔ فعال مقایسه کنید
Export CSV|CSV ته صادرول|صدور به CSV
Generate now|اوس یې جوړ کړئ|اکنون ایجاد کنید
History|تاریخچه|تاریخچه
Import|واردول|وارد کردن
Link|لینک|لینک
Most Used|ډېر کارېدلي|پراستفاده‌ترین
Pause|درول|توقف
Protected|خوندي شوی|محافظت‌شده
Refresh|تازه کول|تازه‌سازی
Resume|بیا پیلول|ازسرگیری
Verify|تایید کول|تأیید
Action required|اقدام ته اړتیا ده|نیاز به اقدام
Administrator|مدیر|مدیر
All certified engines green|ټول تصدیق شوي انجنونه سم دي|همه موتورهای تأییدشده سالم‌اند
All flags default ON. Disable an enhancement to instantly fall back to certified baseline behavior.|ټولې ځانګړنې په اصل کې فعالې دي. د یوې ځانګړنې په بندولو سره سیستم سمدستي تصدیق شوي اساسي حالت ته ستنېږي.|همه قابلیت‌ها به‌طور پیش‌فرض فعال‌اند. با غیرفعال کردن یک قابلیت، سیستم فوراً به حالت پایهٔ تأییدشده برمی‌گردد.
All modules included|ټول ماډیولونه پکې شامل دي|همه ماډیول‌ها شامل است
All partners|ټول شریکان|همه طرف‌های معامله
All products|ټول اجناس|همه اجناس
All settings|ټول تنظیمات|همه تنظیمات
All systems nominal — no active alerts.|ټول سیستمونه سم دي — هېڅ فعال خبرداری نشته.|همه سیستم‌ها عادی است — هیچ هشدار فعالی نیست.
Allow negative stock|منفي موجودي ته اجازه ورکول|اجازهٔ موجودی منفی
Any override to a protected record requires an approval workflow.|د خوندي شوي ریکارډ هر بدلون د تصویب بهیر ته اړتیا لري.|هر تغییر در سابقهٔ محافظت‌شده نیاز به روند تصویب دارد.
Apply Merge|یوځای کول پلي کړئ|اعمال ادغام
Approximate|تخمیني|تخمینی
Approximate local size|په وسیله کې تخمیني حجم|حجم تخمینی در دستگاه
Archive blocked|ارشیف کول بند شول|آرشیف مسدود شد
Auto-generate alerts on movements|په حرکتونو اتومات خبرداری جوړول|ایجاد خودکار هشدار برای حرکات
Awaiting review|د بیاکتنې په تمه|در انتظار بازبینی
Awaiting sync|د همغږۍ په تمه|در انتظار همگام‌سازی
Backup failed|بک‌اپ ناکام شو|پشتیبان‌گیری ناکام شد
Backup verification|د بک‌اپ تایید|تأیید نسخهٔ پشتیبان
Cache reference data locally so the app keeps working when disconnected.|اساسي معلومات په وسیله کې وساتئ څو اپ له انټرنېټ پرته هم کار وکړي.|معلومات مرجع را در دستگاه نگه دارید تا برنامه بدون انترنت هم کار کند.
Caps Lock is on|Caps Lock فعال دی|Caps Lock روشن است
Capture business activity locally. Nothing is sent to the server until synchronization runs.|سوداګریز فعالیت په وسیله کې ثبتوي. تر همغږۍ پورې هېڅ شی سرور ته نه لېږل کېږي.|فعالیت تجارتی در دستگاه ثبت می‌شود. تا زمان همگام‌سازی چیزی به سرور فرستاده نمی‌شود.
Change method|طریقه بدلول|تغییر روش
Choose a new password for|نوی پټنوم وټاکئ د|رمز عبور جدید انتخاب کنید برای
Clear history|تاریخچه پاکول|پاک کردن تاریخچه
Click|کلیک|کلیک
Company could not be created. Check your connection and try again.|شرکت جوړ نه شو. خپله اړیکه وګورئ او بیا هڅه وکړئ.|شرکت ایجاد نشد. اتصال خود را بررسی کرده دوباره کوشش کنید.
Compare to|پرتله له|مقایسه با
Compares treasury cash movement vs the linked GL account for a period.|په یوه دوره کې د خزانې نغدي حرکت د اړوند لوی دفتر حساب سره پرتله کوي.|حرکت نقدی خزانه را با حساب مرتبط دفتر کل در یک دوره مقایسه می‌کند.
Comparing|پرتله کېږي|در حال مقایسه
Complete the recovery flow to regain access to your account.|خپل حساب ته د بیا لاسرسي لپاره د بیا رغونې پړاوونه بشپړ کړئ.|برای دسترسی دوباره به حساب، مراحل بازیابی را تکمیل کنید.
Component|برخه|جزء
Composite compliance score|د مطابقت ټولیزه نمره|نمرهٔ مجموعی مطابقت
Configuration modules|د تنظیماتو ماډیولونه|ماډیول‌های تنظیمات
Configure posting rules|د ثبت قواعد تنظیمول|تنظیم قواعد ثبت
Configured|تنظیم شوی|تنظیم‌شده
Confirmed|تایید شوی|تأییدشده
Conflict|ټکر|تعارض
Conflict rejected|ټکر رد شو|تعارض رد شد
Connectivity|اړیکه|اتصال
Contents|منځپانګه|محتویات
Continue with Google|د Google سره دوام ورکړئ|ادامه با Google
Contra / Adjustments|متقابل / تعدیلات|متقابل / تعدیلات
Control how the app behaves without an internet connection.|وټاکئ چې اپ له انټرنېټ پرته څنګه کار وکړي.|تعیین کنید برنامه بدون انترنت چگونه کار کند.
Controls|کنټرولونه|کنترول‌ها
Corrupt|خراب|خراب
Cost + margin|تمام شوی قیمت + ګټه|قیمت تمام‌شد + مفاد
Cost Price|د تمامېدو قیمت|قیمت تمام‌شد
Cost Structure|د لګښت جوړښت|ساختار مصارف
Cost of Sales|د پلور تمام شوی قیمت|قیمت تمام‌شد فروش
Cost of Sales vs Operating Expenses|د پلور تمام شوی قیمت او عملیاتي مصارف|قیمت تمام‌شد فروش در برابر مصارف عملیاتی
Could not complete|بشپړ نه شو|تکمیل نشد
Could not load this authorization request|د اجازې دا غوښتنه پرانیستل نه شوه|این درخواست اجازه بارگذاری نشد
Count Date|د شمېرنې نېټه|تاریخ شمارش
Count created|شمېرنه جوړه شوه|شمارش ایجاد شد
Counted|شمېرل شوی|شمارش‌شده
Counted amount (actual)|شمېرل شوې اندازه (واقعي)|مبلغ شمارش‌شده (واقعی)
Coupon code (optional)|د کوپن کوډ (اختیاري)|کود کوپن (اختیاری)
Coupon codes with usage limits, expiry, and per-customer caps.|د کوپن کوډونه د کارونې حد، د پای نېټې او د هر مشتري د حد سره.|کودهای کوپن با حد استفاده، تاریخ ختم و سقف برای هر مشتری.
Create New|نوی جوړ کړئ|ایجاد جدید
Create as pending|د ځنډېدلي په توګه جوړ کړئ|ایجاد به‌حیث معلق
Create backup|بک‌اپ جوړ کړئ|ایجاد نسخهٔ پشتیبان
Create your business workspace to see your financial overview.|د مالي لنډیز لیدو لپاره خپل سوداګریز کاري ځای جوړ کړئ.|برای دیدن خلاصهٔ مالی، فضای کاری تجارت خود را ایجاد کنید.
Create your company|خپل شرکت جوړ کړئ|شرکت خود را ایجاد کنید
Credit Days|د پور ورځې|روزهای قرض
Credit account|کریډټ حساب|حساب کریدت
Currency code (3 letters)|د اسعارو کوډ (۳ توري)|کود اسعار (۳ حرف)
Current Balance:|اوسنی بیلانس:|بیلانس فعلی:
Current License|اوسنی جواز|جواز فعلی
Current Ratio|جاري نسبت|نسبت جاری
Current release|اوسنۍ نسخه|نسخهٔ فعلی
Customer (optional)|مشتري (اختیاري)|مشتری (اختیاری)
Customer category|د مشتري کټګوري|کتگوری مشتری
Customer-specific|د مشتري ځانګړی|مخصوص مشتری
DOM Ready|DOM چمتو|DOM آماده
Dari|دري|دری
Dari (فارسی)|دري|دری
Data Governance & Compliance|د معلوماتو اداره او مطابقت|ادارهٔ معلومات و مطابقت
Data access log|معلوماتو ته د لاسرسي ثبت|ثبت دسترسی به معلومات
Data catalog|د معلوماتو کتلاګ|کتلاگ معلومات
Data quality|د معلوماتو کیفیت|کیفیت معلومات
Database Status|د ډیټابېس حالت|وضعیت دیتابیس
Date Format|د نېټې بڼه|شکل تاریخ
Deactivate|غیرفعالول|غیرفعال کردن
Dealer|عمده پلورونکی|نماینده فروش
Debit account|ډیبټ حساب|حساب دبت
Decimal Precision|د اعشاریې دقت|دقت اعشاری
Decision recorded|پرېکړه ثبت شوه|تصمیم ثبت شد
Dedicated view of your customer database, receivables, and sales relationships.|ستاسو د مشتریانو، د هغوی د طلباتو او د پلور اړیکو ځانګړې لیدنه.|نمای مخصوص مشتریان، طلبات و روابط فروش شما.
Dedicated view of your supplier database, payables, and purchase relationships.|ستاسو د عرضه کوونکو، د هغوی د پورونو او د پېرود اړیکو ځانګړې لیدنه.|نمای مخصوص تهیه‌کنندگان، دیون و روابط خرید شما.
Default currency|اصلي اسعار|اسعار پیش‌فرض
Default discount (%)|اصلي تخفیف (٪)|تخفیف پیش‌فرض (٪)
Default discount group|د تخفیف اصلي ګروپ|گروه تخفیف پیش‌فرض
Default for its type|د خپل ډول لپاره اصلي|پیش‌فرض برای نوع خود
Default price list|د قیمتونو اصلي لېست|لیست قیمت پیش‌فرض
Default tax rate (%)|د مالیې اصلي نرخ (٪)|نرخ مالیهٔ پیش‌فرض (٪)
Default value|اصلي ارزښت|مقدار پیش‌فرض
Defaults applied to all accounting transactions|هغه اصلي تنظیمات چې په ټولو محاسبوي معاملو پلي کېږي|پیش‌فرض‌هایی که بر همه معاملات محاسبوی اعمال می‌شود
Define extra fields admins can add to any entity.|هغه اضافي خانې تعریف کړئ چې مدیران یې هرې برخې ته ورزیاتولی شي.|خانه‌های اضافی را تعریف کنید که مدیران به هر بخش افزوده می‌توانند.
Definitions|تعریفونه|تعاریف
Delegate|سپارل|واگذاری
Delegate to (user id)|سپارل (د کاروونکي پېژند)|واگذاری به (شناسهٔ کاربر)
Delete this journal entry?|دا ورځنۍ ثبت حذف شي؟|این ثبت روزنامچه حذف شود؟
Delivery channels|د رسولو لارې|راه‌های ارسال
Department|څانګه|دیپارتمنت
Deposited|جمع شوی|تحویل بانک شد
Desktop notifications|د کمپیوټر خبرتیاوې|اعلان‌های کمپیوتر
Destination Warehouse|د مقصد ګدام|گدام مقصد
Device|وسیله|دستگاه
Direction (in/out)|لوری (دننه/بهر)|جهت (ورود/خروج)
Directory|لارښود لېست|فهرست
Disaster recovery|له پېښې وروسته بیا رغونه|بازیابی پس از حادثه
Disc Days|د تخفیف ورځې|روزهای تخفیف
Discount Campaigns|د تخفیف کمپاینونه|کمپاین‌های تخفیف
Discount breakdown|د تخفیف تفصیل|تفصیل تخفیف
Discount days|د تخفیف ورځې|روزهای تخفیف
Dismiss announcement|اعلان لرې کړئ|بستن اعلان
Dismissed|لرې شوی|بسته‌شده
Display Name|ښودل کېدونکی نوم|نام نمایشی
Display eKhata branding in the sidebar footer.|د اړخ مینو په پای کې د eKhata نښه ښودل.|نمایش نشان eKhata در پایین منوی کناری.
Doc no...|د سند شمېره...|شمارهٔ سند...
Docs|اسناد|اسناد
Document type|د سند ډول|نوع سند
Double-entry transactions and their lifecycle|دوه اړخیزې معاملې او د هغوی پړاوونه|معاملات دوطرفه و مراحل آن
Download|ښکته کول|دانلود
Download as…|ښکته کول په بڼه…|دانلود به شکل…
Download bundle|بنډل ښکته کول|دانلود بسته
Draft a balanced double-entry transaction|یوه متوازنه دوه اړخیزه معامله مسوده کړئ|یک معاملهٔ متوازن دوطرفه را مسوده کنید
Drafts|مسودې|مسوده‌ها
Drill from any report → account → journal → source document|له هر راپور څخه ← حساب ← ورځنی دفتر ← اصلي سند ته تلل|از هر راپور ← حساب ← روزنامچه ← سند اصلی
Drill →|تفصیل ←|تفصیل ←
Dropdown|د انتخاب لېست|لیست انتخاب
Due date|د تادیې نېټه|تاریخ سررسید
Duplicate|کاپي کول|کاپی کردن
Duplicated|کاپي شو|کاپی شد
Duplicates|تکراري|تکراری‌ها
Dynamic pricing rules (markup, markdown, cost+, quantity, time, branch, customer).|د قیمت ټاکلو متحرک قواعد (زیاتوالی، کموالی، تمام شوی قیمت+، مقدار، وخت، څانګه، مشتري).|قواعد متحرک قیمت‌گذاری (افزایش، کاهش، قیمت تمام‌شد+، مقدار، زمان، شعبه، مشتری).
Early-pay discount %|د مخکې تادیې تخفیف ٪|تخفیف پرداخت پیش از وقت ٪
Earn|ګټل|کسب
Edit entry|ثبت سمول|ویرایش ثبت
Edit record|ریکارډ سمول|ویرایش سابقه
Effective|نافذ|نافذ
Effective in this company|په دې شرکت کې نافذ|نافذ در این شرکت
Email (future ready)|برېښنالیک (راتلونکي ته چمتو)|ایمیل (آماده برای آینده)
Email for one-time code|د یو ځل کوډ لپاره برېښنالیک|ایمیل برای کود یک‌بارمصرف
Emergency export|بېړنی صادرات|صدور عاجل
Emergency export ready|بېړنی صادرات چمتو دی|صدور عاجل آماده است
Emergency tools for health checks, index rebuild, local storage repair and unfiltered export.|د روغتیا کتنې، د فهرست بیا جوړولو، د وسیلې د زېرمې ترمیم او بشپړ صادرات لپاره بېړني وسایل.|ابزار عاجل برای بررسی سلامت، بازسازی فهرست، ترمیم حافظهٔ دستگاه و صدور کامل.
Empty snapshot.|تش انځور.|نسخهٔ خالی.
Enable Offline Mode|آفلاین حالت فعالول|فعال کردن حالت آفلاین
Enable automatic backups|اتومات بک‌اپ فعالول|فعال کردن پشتیبان‌گیری خودکار
Encrypt Local Data (preview)|د وسیلې معلومات کوډ کول (ازمایښتي)|رمزگذاری معلومات دستگاه (آزمایشی)
End (optional)|پای (اختیاري)|ختم (اختیاری)
End date (optional)|د پای نېټه (اختیاري)|تاریخ ختم (اختیاری)
Enforced|پلي شوی|اجراشده
Enforcement Log|د پلي کولو ثبت|ثبت اجرا
Enter code|کوډ ولیکئ|کود را وارد کنید
Enterprise Nav|اصلي مینو|منوی اصلی
Enterprise Release History|د نسخو تاریخچه|تاریخچهٔ نسخه‌ها
Enterprise invariant — cannot be disabled.|اساسي قاعده — نه شي بندېدلی.|قاعدهٔ اساسی — غیرفعال شده نمی‌تواند.
Enterprise role catalog|د دندو (رولونو) لېست|فهرست نقش‌ها
Enterprise-grade configuration, security, governance and system health — one place to run eKhata.|تنظیمات، امنیت، اداره او د سیستم روغتیا — د eKhata د چلولو یو ځای.|تنظیمات، امنیت، اداره و سلامت سیستم — یک‌جا برای ادارهٔ eKhata.
Enterprise-grade security|لوړه کچه امنیت|امنیت سطح بالا
Entries waiting for accountant or admin approval|هغه ثبتونه چې د محاسب یا مدیر تصویب ته په تمه دي|ثبت‌هایی که در انتظار تصویب محاسب یا مدیر است
Error|تېروتنه|خطا
Escalate|پورته مقام ته لېږل|ارجاع به مقام بالاتر
Estimated days|اټکلي ورځې|روزهای تخمینی
Event|پېښه|رویداد
Events|پېښې|رویدادها
Events (30d)|پېښې (۳۰ ورځې)|رویدادها (۳۰ روز)
Every N|هر N|هر N
Every access, export and policy change is captured and mirrored to the certified Audit Trail.|هر لاسرسی، صادرات او د پالیسۍ بدلون ثبتېږي او د تفتیش په ثبت کې هم ساتل کېږي.|هر دسترسی، صدور و تغییر پالیسی ثبت شده و در ثبت تفتیش نیز نگهداری می‌شود.
Every configuration surface, organized like SAP, NetSuite, Dynamics and Odoo Enterprise.|د تنظیماتو ټولې برخې، د لویو ERP سیستمونو په څېر منظمې.|همه بخش‌های تنظیمات، مانند سیستم‌های بزرگ ERP منظم.
Every policy change, archive attempt and restore is logged with RLS.|د پالیسۍ هر بدلون، د ارشیف هڅه او بیا راګرځول ثبتېږي.|هر تغییر پالیسی، تلاش آرشیف و بازگردانی ثبت می‌شود.
Every setting change is audited|د تنظیماتو هر بدلون ثبتېږي|هر تغییر تنظیمات ثبت می‌شود
Excel (.xlsx)|Excel (.xlsx)|Excel (.xlsx)
Excise|د تولید مالیه|مالیهٔ تولید
Exclusive (added to price)|جلا (پر قیمت ورزیاتېږي)|جداگانه (به قیمت افزوده می‌شود)
Executive KPIs, trends, insights, and top movers|د مدیریت مهم شاخصونه، بهیرونه او غوره توکي|شاخص‌های مهم مدیریتی، روندها و اقلام برتر
Exempt specific customers, products, or categories from tax.|ځانګړي مشتریان، اجناس یا کټګورۍ له مالیې معاف کړئ.|مشتریان، اجناس یا کتگوری‌های مشخص را از مالیه معاف کنید.
Expense Claim|د مصرف غوښتنه|درخواست مصرف
Expire|ختمول|ختم کردن
Expired|ختم شوی|ختم‌شده
Expires at|د ختمېدو وخت|زمان ختم
Expires in|ختمېږي په|ختم می‌شود در
Expiry|د ختمېدو نېټه|تاریخ ختم
Expiry Date|د ختمېدو نېټه|تاریخ ختم
Expiry Notify Days|د ختمېدو د خبرتیا ورځې|روزهای اطلاع ختم
Explore the rest of the Administration Center.|د ادارې مرکز پاتې برخې وګورئ.|بخش‌های دیگر مرکز اداره را ببینید.
Export Excel|Excel ته صادرول|صدور به Excel
Export history|د صادراتو تاریخچه|تاریخچهٔ صدور
Export report|راپور صادرول|صدور راپور
Exports|صادرات|صادرات
Exports (30d)|صادرات (۳۰ ورځې)|صادرات (۳۰ روز)
FIFO (First In, First Out)|FIFO (لومړی راغلی، لومړی وتلی)|FIFO (اول وارد، اول صادر)
Factor to base|اساسي واحد ته ضریب|ضریب تبدیل به واحد پایه
Fail|ناکام|ناکام
Failed / Conflict|ناکام / ټکر|ناکام / تعارض
Failed sync|ناکامه همغږي|همگام‌سازی ناکام
Failed to load|پرانیستل ناکام شول|بارگذاری ناکام شد
Failed to save policy|پالیسي خوندي نه شوه|پالیسی ذخیره نشد
Failures|ناکامۍ|ناکامی‌ها
Favorable|مساعد|مساعد
Feature flag kill-switches|د ځانګړنو د بندولو سویچونه|کلیدهای قطع قابلیت‌ها
Feature flags|د ځانګړنو سویچونه|کلیدهای قابلیت
Featured|ځانګړی|ویژه
Features|ځانګړنې|قابلیت‌ها
Field visibility, masking and role-based restrictions.|د خانو ښودل، پټول او د دندې پر بنسټ محدودیتونه.|نمایش خانه‌ها، پنهان‌سازی و محدودیت‌های مبتنی بر نقش.
File|فایل|فایل
Files|فایلونه|فایل‌ها
Filter by code or name|د کوډ یا نوم له مخې فلټر|فلتر بر اساس کود یا نام
Financial|مالي|مالی
Financial Protection|مالي خوندیتوب|محافظت مالی
Financial Reports & Analytics|مالي راپورونه او تحلیل|راپورهای مالی و تحلیل
Financial data protection|د مالي معلوماتو خوندیتوب|محافظت معلومات مالی
Financial guarded|مالي خوندي|محافظت مالی
Financial insights|مالي لیدلوري|تحلیل‌های مالی
Financial period lock|د مالي دورې قفل|قفل دورهٔ مالی
Financial records require manual review — silent merge is blocked.|مالي ریکارډونه لاسي بیاکتنې ته اړتیا لري — اتومات یوځای کول بند دي.|سوابق مالی نیاز به بازبینی دستی دارد — ادغام خودکار مسدود است.
Financial-protected module — auto cleanup is disabled by policy.|مالي خوندي ماډیول — اتومات پاکول د پالیسۍ له مخې بند دي.|ماډیول محافظت‌شدهٔ مالی — پاک‌سازی خودکار طبق پالیسی غیرفعال است.
Financial-protected module — server refuses auto-cleanup and archive.|مالي خوندي ماډیول — سرور اتومات پاکول او ارشیف نه مني.|ماډیول محافظت‌شدهٔ مالی — سرور پاک‌سازی خودکار و آرشیف را نمی‌پذیرد.
First Name|نوم|نام
First name|نوم|نام
Fiscal year|مالي کال|سال مالی
Fixed price|ثابت قیمت|قیمت ثابت
Footer|پای لیک|پاورقی
For the active company|د فعال شرکت لپاره|برای شرکت فعال
Forecast scenario|د وړاندوینې حالت|سناریوی پیش‌بینی
Forgot password?|پټنوم مو هېر شوی؟|رمز عبور را فراموش کرده‌اید؟
Free item|وړیا جنس|جنس رایگان
Frequency ranking builds as you use the app.|د کارونې درجه‌بندي د اپ له کارولو سره جوړېږي.|رتبه‌بندی استفاده با کار کردن در برنامه ساخته می‌شود.
Full partner record|د شریک بشپړ ریکارډ|سابقهٔ کامل طرف معامله
Generation history|د جوړولو تاریخچه|تاریخچهٔ ایجاد
Geographic scope for tax rules (country, state, city, or custom zone).|د مالیې د قواعدو جغرافیایي ساحه (هېواد، ولایت، ښار یا ځانګړې سیمه).|ساحهٔ جغرافیایی قواعد مالیه (کشور، ولایت، شهر یا ساحهٔ خاص).
Get qty|ترلاسه کېدونکی مقدار|مقدار دریافتی
Get qty (for buy/get)|ترلاسه کېدونکی مقدار (د واخله/ترلاسه کړه لپاره)|مقدار دریافتی (برای بخر/بگیر)
Global ISO country list (read-only).|د هېوادونو نړیوال ISO لېست (یوازې د لوستلو لپاره).|فهرست جهانی ISO کشورها (فقط خواندنی).
Google sign-in failed. Please try again.|د Google له لارې ننوتل ناکام شول. بیا هڅه وکړئ.|ورود با Google ناکام شد. دوباره کوشش کنید.
Grace remaining|پاتې مهلت|مهلت باقی‌مانده
Gross|ناخالص|ناخالص
Gross Margin|ناخالصه ګټه|حاشیهٔ مفاد ناخالص
Group (e.g. Clothing, Shoes)|ګروپ (لکه کالي، بوټان)|گروه (مثلاً لباس، بوت)
Group / header|ګروپ / سرلیک|گروه / سرعنوان
Group multiple tax rates (e.g. VAT + city tax) applied together.|څو مالیاتي نرخونه سره یوځای کړئ چې په ګډه پلي شي.|چند نرخ مالیه را گروه کنید تا یک‌جا اعمال شود.
Groups for units of measure (Length, Weight, Volume, ...).|د اندازه کولو د واحدونو ګروپونه (اوږدوالی، وزن، حجم، ...).|گروه‌های واحد اندازه‌گیری (طول، وزن، حجم، ...).
HS Code|د HS کوډ|کود HS
Header font|د سرلیک لیکبڼه|فونت سرعنوان
Health|روغتیا|سلامت
Health Score|د روغتیا نمره|نمرهٔ سلامت
Health check|د روغتیا کتنه|بررسی سلامت
Health check complete|د روغتیا کتنه بشپړه شوه|بررسی سلامت تکمیل شد
Height|لوړوالی|ارتفاع
Help text|د مرستې متن|متن کمکی
Hex|Hex|Hex
High risk|لوړ خطر|خطر بلند
Human-readable label|د لوستلو وړ نوم|برچسب قابل خواندن
Identity verified|هویت تایید شو|هویت تأیید شد
Idle session timeout (minutes)|د بې‌کارۍ وروسته د وتلو وخت (دقیقې)|زمان خروج پس از بی‌کاری (دقیقه)
Idle timeout (min)|د بې‌کارۍ وخت (دقیقې)|زمان بی‌کاری (دقیقه)
Immutable audit trail of price changes.|د قیمتونو د بدلون نه بدلېدونکی ثبت.|ثبت تغییرناپذیر تغییرات قیمت.
Import validation history|د واردولو د کتنې تاریخچه|تاریخچهٔ بررسی واردات
Imports|واردول|واردات
In progress|په جریان کې|در جریان
In-app notifications|د اپ دننه خبرتیاوې|اعلان‌های داخل برنامه
Inclusive (included in price)|شامل (په قیمت کې شامل)|شامل (در قیمت شامل است)
Individual unit tracking.|د هر واحد جلا تعقیب.|تعقیب هر واحد به‌طور جداگانه.
Inflow vs outflow|راتلونکې او وتونکې پیسې|ورود در برابر خروج پول
Info|معلومات|معلومات
Input tax (purchases)|د پېرود مالیه|مالیهٔ خرید
Inputs|داخلې|ورودی‌ها
Installations|نصبونه|نصب‌ها
Invalid|ناسم|نامعتبر
Inventory & Physical|موجودي او فزیکي شمېرنه|موجودی و شمارش فزیکی
Inventory Dashboard|د موجودۍ ډشبورډ|دشبورد موجودی
Inventory Transfer|د موجودۍ لېږد|انتقال موجودی
Inventory method|د موجودۍ طریقه|روش موجودی
Invoice #|د بل شمېره|شمارهٔ بل
Invoiced|بل شوی|بل‌شده
Issue date|د صادرېدو نېټه|تاریخ صدور
Issued|صادر شوی|صادرشده
Issued (we paid)|صادر شوی (موږ ورکړی)|صادرشده (ما پرداخته‌ایم)
Issued and received cheque register.|د صادر شوو او ترلاسه شوو چکونو دفتر.|دفتر چک‌های صادرشده و دریافتی.
Item description|د جنس تشریح|شرح جنس
Job title|دنده|وظیفه
Journal|ورځنی دفتر|روزنامچه
Journal Entry|د ورځني دفتر ثبت|ثبت روزنامچه
Journal must be balanced and non-zero|ثبت باید متوازن وي او صفر نه وي|ثبت باید متوازن و غیرصفر باشد
Jump to another module|بل ماډیول ته تلل|رفتن به ماډیول دیگر
Keep Local|د وسیلې نسخه وساتئ|نسخهٔ دستگاه را نگه دارید
Keep Server|د سرور نسخه وساتئ|نسخهٔ سرور را نگه دارید
Keep last N|وروستي N وساتئ|آخرین N را نگه دارید
Keyboard Shortcuts|د کیبورډ لنډلارې|میان‌برهای کیبورد
Keyboard shortcuts|د کیبورډ لنډلارې|میان‌برهای کیبورد
Kill all feature flags|ټولې ځانګړنې بندول|قطع همه قابلیت‌ها
Last 6 months|وروستۍ ۶ میاشتې|۶ ماه اخیر
Last Name|تخلص|تخلص
Last Sync|وروستۍ همغږي|آخرین همگام‌سازی
Last active|وروستی فعالیت|آخرین فعالیت
Last backup|وروستی بک‌اپ|آخرین نسخهٔ پشتیبان
Last name|تخلص|تخلص
Last run|وروستی اجرا|آخرین اجرا
Last sync|وروستۍ همغږي|آخرین همگام‌سازی
Last synchronization|وروستۍ همغږي|آخرین همگام‌سازی
Latest 100 events. Persisted locally per company.|وروستۍ ۱۰۰ پېښې. د هر شرکت لپاره په وسیله کې ساتل کېږي.|۱۰۰ رویداد اخیر. برای هر شرکت در دستگاه نگهداری می‌شود.
Layout|جوړښت|چیدمان
Lead Time (days)|د رسېدو موده (ورځې)|مدت رسیدن (روز)
Leave empty to broadcast to everyone within scope.|تش یې پرېږدئ څو په ساحه کې ټولو ته ولېږل شي.|خالی بگذارید تا به همه در این ساحه فرستاده شود.
Ledger drill-through|د دفتر تفصیل ته تلل|رفتن به تفصیل دفتر
Legal & Tax|حقوقي او مالیه|حقوقی و مالیه
Length|اوږدوالی|طول
License Management|د جواز مدیریت|مدیریت جواز
Limit|حد|حد
Live checks across every enterprise subsystem.|د سیستم د ټولو برخو ژوندۍ کتنې.|بررسی‌های زندهٔ همه بخش‌های سیستم.
Live enterprise health, alerts, performance metrics and structured logs.|د سیستم ژوندۍ روغتیا، خبرداري، د کارکرد شاخصونه او ثبتونه.|سلامت زندهٔ سیستم، هشدارها، شاخص‌های کارکرد و ثبت‌ها.
Live preview — reflects on every branded report immediately after Save.|ژوندۍ مخکتنه — له خوندي کولو وروسته سمدستي په ټولو راپورونو کې ښکاري.|پیش‌نمایش زنده — پس از ذخیره فوراً در همه راپورها دیده می‌شود.
Live stock value, quantities and alerts across all warehouses.|په ټولو ګدامونو کې د موجودۍ ژوندی ارزښت، مقدارونه او خبرداري.|ارزش، مقدار و هشدارهای زندهٔ موجودی در همه گدام‌ها.
Live system alerts|د سیستم ژوندي خبرداري|هشدارهای زندهٔ سیستم
Load Event|د پرانیستلو پېښه|رویداد بارگذاری
Loading KPIs…|شاخصونه پرانیستل کېږي…|شاخص‌ها در حال بارگذاری…
Loading password reset…|د پټنوم بیا ټاکل پرانیستل کېږي…|بازنشانی رمز در حال بارگذاری…
Loading settings...|تنظیمات پرانیستل کېږي...|تنظیمات در حال بارگذاری...
Loading sign-in…|ننوتل پرانیستل کېږي…|صفحهٔ ورود در حال بارگذاری…
Local (this device)|محلي (دا وسیله)|محلی (این دستگاه)
Local IndexedDB · deterministic checksum · rollback-safe restore|د وسیلې زېرمه · د سموالي کتنه · خوندي بیا راګرځول|حافظهٔ دستگاه · بررسی صحت · بازگردانی مطمئن
Local Storage|د وسیلې زېرمه|حافظهٔ دستگاه
Local Version|د وسیلې نسخه|نسخهٔ دستگاه
Local backup snapshots with checksum-verified integrity.|په وسیله کې بک‌اپونه چې سموالی یې تایید شوی.|نسخه‌های پشتیبان در دستگاه با صحت تأییدشده.
Local cache cleared|د وسیلې موقتي زېرمه پاکه شوه|حافظهٔ موقت دستگاه پاک شد
Local conflicts detected while syncing offline records.|د آفلاین ریکارډونو د همغږۍ پر وخت ټکرونه وموندل شول.|هنگام همگام‌سازی سوابق آفلاین تعارض‌هایی یافت شد.
Local data, cache management, connectivity status and offline preferences for eKhata.|د eKhata لپاره د وسیلې معلومات، موقتي زېرمه، د اړیکې حالت او آفلاین تنظیمات.|معلومات دستگاه، حافظهٔ موقت، وضعیت اتصال و تنظیمات آفلاین برای eKhata.
Local files|د وسیلې فایلونه|فایل‌های دستگاه
Local only|یوازې په وسیله کې|فقط در دستگاه
Lock after failed logins|له ناکامو ننوتلو وروسته قفل|قفل پس از ورودهای ناکام
Lock duration (minutes)|د قفل موده (دقیقې)|مدت قفل (دقیقه)
Locks that guard certified financial data. Bypass is permanently disabled.|هغه قفلونه چې مالي معلومات ساتي. تېرېدل ترې د تل لپاره بند دي.|قفل‌هایی که معلومات مالی را محافظت می‌کند. دور زدن آن برای همیشه غیرفعال است.
Logo & colors|لوګو او رنګونه|لوگو و رنگ‌ها
Look up any barcode, QR, internal or supplier code.|هر بارکوډ، QR، داخلي یا د عرضه کوونکي کوډ ولټوئ.|هر بارکود، QR، کود داخلی یا کود تهیه‌کننده را جستجو کنید.
Lot / batch tracking with expiry.|د لاټ / بچ تعقیب د ختمېدو نېټې سره.|تعقیب لات / بچ با تاریخ ختم.
Low risk|ټیټ خطر|خطر کم
Low stock only|یوازې کمه موجودي|فقط موجودی کم
Low-Stock Notify Days|د کمې موجودۍ د خبرتیا ورځې|روزهای اطلاع موجودی کم
Loyalty Pts|د وفادارۍ نمرې|امتیاز وفاداری
Loyalty Tier|د وفادارۍ درجه|درجهٔ وفاداری
Main warehouse|اصلي ګدام|گدام اصلی
Manage|مدیریت|مدیریت
Manage accounting years and their lifecycle|مالي کلونه او د هغوی پړاوونه اداره کړئ|سال‌های مالی و مراحل آن را مدیریت کنید
Manage your accounting structure|خپل محاسبوي جوړښت اداره کړئ|ساختار محاسبوی خود را مدیریت کنید
Managed by Cloud auth|د Cloud له خوا اداره کېږي|توسط Cloud مدیریت می‌شود
Manual|لاسي|دستی
Manual Review|لاسي بیاکتنه|بازبینی دستی
Manufacturer|تولیدوونکی|تولیدکننده
Mappings used by the posting engine when other modules record a transaction|هغه حسابونه چې د نورو ماډیولونو د معاملو د ثبت پر وخت کارول کېږي|حساب‌هایی که هنگام ثبت معاملات ماډیول‌های دیگر استفاده می‌شود
Mark bounced|برګشتي په نښه کړئ|علامت‌گذاری برگشتی
Mark deposited|بانک ته سپارل شوی په نښه کړئ|علامت‌گذاری تحویل بانک
Markdown %|د قیمت کموالی ٪|کاهش قیمت ٪
Marketing campaigns that group promotions with a shared budget window.|هغه بازارموندنې کمپاینونه چې تخفیفونه په ګډه بودیجه کې راټولوي.|کمپاین‌های بازاریابی که تخفیف‌ها را در یک بودجهٔ مشترک گروه می‌کند.
Markup %|د قیمت زیاتوالی ٪|افزایش قیمت ٪
Master Data|اساسي معلومات|معلومات اساسی
Matched product|موندل شوی جنس|جنس مطابق
Max Stock|اعظمي موجودي|حداکثر موجودی
Max age (days)|اعظمي عمر (ورځې)|حداکثر عمر (روز)
Max attempts|اعظمي هڅې|حداکثر تلاش‌ها
Max branches|اعظمي څانګې|حداکثر شعبه‌ها
Max devices per user|د هر کاروونکي اعظمي وسیلې|حداکثر دستگاه برای هر کاربر
Max discount cap|د تخفیف اعظمي حد|سقف تخفیف
Max occurrences (optional)|اعظمي تکرار (اختیاري)|حداکثر تکرار (اختیاری)
Max requests / hour|په ساعت کې اعظمي غوښتنې|حداکثر درخواست در ساعت
Max users|اعظمي کاروونکي|حداکثر کاربران
Media & Meta|انځورونه او نور معلومات|تصاویر و معلومات اضافی
Medium risk|منځنی خطر|خطر متوسط
Memory|حافظه|حافظه
Memory Limit|د حافظې حد|حد حافظه
Memory Used|کارول شوې حافظه|حافظهٔ استفاده‌شده
Merges use it to detect independent field changes.|یوځای کول یې د جلا بدلونونو د موندلو لپاره کاروي.|ادغام‌ها از آن برای تشخیص تغییرات جداگانه استفاده می‌کند.
Meta|نور معلومات|معلومات اضافی
Metadata inventory of all governed data surfaces.|د ټولو اداره کېدونکو معلوماتو فهرست.|فهرست همه معلومات تحت اداره.
Mfg|تولید|تولید
Mfg Date|د تولید نېټه|تاریخ تولید
Min Order Qty|د فرمایش اقل مقدار|حداقل مقدار فرمایش
Min Stock|اقل موجودي|حداقل موجودی
Min amount|اقل مبلغ|حداقل مبلغ
Min order amount|د فرمایش اقل مبلغ|حداقل مبلغ فرمایش
Minimum password length|د پټنوم اقل اوږدوالی|حداقل طول رمز عبور
Missing information, duplicates, invalid values and incomplete profiles.|نیمګړي معلومات، تکراري، ناسم ارزښتونه او نابشپړ پروفایلونه.|معلومات ناقص، تکراری‌ها، مقادیر نامعتبر و پروفایل‌های ناتکمیل.
Mobile verification sandbox|د موبایل د تایید ازمایښتي چاپېریال|محیط آزمایشی تأیید موبایل
Module Entitlements|د ماډیولونو اجازې|مجوزهای ماډیول
Module × action matrix. Owner is locked and always has full access.|د ماډیول او عمل جدول. مالک تل بشپړ لاسرسی لري او نه بدلېږي.|جدول ماډیول و عمل. مالک همیشه دسترسی کامل دارد و تغییر نمی‌کند.
Modules & Reports|ماډیولونه او راپورونه|ماډیول‌ها و راپورها
Monitoring & Observability|څارنه|نظارت
Monthly P&L for CFO|د مالي مدیر لپاره میاشتنۍ ګټه او زیان|مفاد و ضرر ماهانه برای مدیر مالی
Monthly detail (drill-through)|میاشتنی تفصیل|تفصیل ماهانه
Movement of equity accounts, including net profit allocation for the period.|د پانګې د حسابونو حرکت، د دورې د خالصې ګټې د وېش په ګډون.|حرکت حساب‌های سرمایه، به شمول تخصیص مفاد خالص دوره.
Movement saved|حرکت خوندي شو|حرکت ذخیره شد
Multi use|څو ځله کارول|چندبار مصرف
Multi-currency support with exchange rates|د څو اسعارو ملاتړ د تبادلې له نرخونو سره|پشتیبانی چند اسعار با نرخ تبادله
Multi-select|څو انتخابه|چند انتخابی
Muted categories|غلې شوې کټګورۍ|کتگوری‌های بی‌صدا
Name is required|نوم اړین دی|نام ضروری است
Narration template|د تشریح قالب|قالب شرح
National ID|تذکره|تذکره
Net Cash|خالصې نغدې|نقد خالص
Net Cash Movement|د نغدو خالص حرکت|حرکت خالص نقد
Net Days|د تادیې ورځې|روزهای پرداخت
Net Margin|خالصه ګټه ٪|حاشیهٔ مفاد خالص
Net Variance|خالص توپیر|تفاوت خالص
Net days|د تادیې ورځې|روزهای پرداخت
Net tax payable|د ورکړې وړ خالصه مالیه|مالیهٔ خالص قابل پرداخت
New / Update|نوی / تازه کول|جدید / به‌روزرسانی
New / update policy|نوې پالیسي / تازه کول|پالیسی جدید / به‌روزرسانی
New / update server policy|د سرور نوې پالیسي / تازه کول|پالیسی جدید سرور / به‌روزرسانی
New Account|نوی حساب|حساب جدید
New Business Partner|نوی سوداګریز شریک|طرف معاملهٔ جدید
New Count|نوې شمېرنه|شمارش جدید
New Currency|نوي اسعار|اسعار جدید
New Entry|نوی ثبت|ثبت جدید
New Fiscal Year|نوی مالي کال|سال مالی جدید
New Journal Entry|د ورځني دفتر نوی ثبت|ثبت جدید روزنامچه
New Offline Transaction|نوې آفلاین معامله|معاملهٔ آفلاین جدید
New Partner|نوی شریک|طرف معاملهٔ جدید
New Period|نوې دوره|دورهٔ جدید
New Recurring Schedule|نوی تکراري مهالوېش|تقسیم اوقات تکراری جدید
New Schedule|نوی مهالوېش|تقسیم اوقات جدید
New Stock Count|د موجودۍ نوې شمېرنه|شمارش جدید موجودی
New Stock Movement|د موجودۍ نوی حرکت|حرکت جدید موجودی
New account|نوی حساب|حساب جدید
New cheque|نوی چک|چک جدید
New code|نوی کوډ|کود جدید
New code sent|نوی کوډ ولېږل شو|کود جدید فرستاده شد
New offline transaction|نوې آفلاین معامله|معاملهٔ آفلاین جدید
New request|نوې غوښتنه|درخواست جدید
New rule|نوې قاعده|قاعدهٔ جدید
Next #|راتلونکې شمېره|شمارهٔ بعدی
Next Sync|راتلونکې همغږي|همگام‌سازی بعدی
Next backup|راتلونکی بک‌اپ|نسخهٔ پشتیبان بعدی
Next number|راتلونکې شمېره|شمارهٔ بعدی
Next run date|د راتلونکي اجرا نېټه|تاریخ اجرای بعدی
No access records yet.|تر اوسه د لاسرسي ثبت نشته.|هنوز ثبت دسترسی وجود ندارد.
No accounts|هېڅ حساب نشته|هیچ حسابی نیست
No accounts yet.|تر اوسه حساب نشته.|هنوز حسابی نیست.
No accounts yet. Create one to get started.|تر اوسه حساب نشته. د پیل لپاره یو جوړ کړئ.|هنوز حسابی نیست. برای شروع یکی ایجاد کنید.
No active company|فعال شرکت نشته|شرکت فعال نیست
No activity|فعالیت نشته|فعالیتی نیست
No activity in range.|په دې موده کې فعالیت نشته.|در این مدت فعالیتی نیست.
No activity yet.|تر اوسه فعالیت نشته.|هنوز فعالیتی نیست.
No alerts. Run a scan to check the current state.|خبرداری نشته. د اوسني حالت د کتلو لپاره کتنه پیل کړئ.|هشداری نیست. برای دیدن وضعیت فعلی بررسی را اجرا کنید.
No announcements yet.|تر اوسه اعلان نشته.|هنوز اعلانی نیست.
No approvals in this bucket|په دې برخه کې تصویب نشته|در این بخش تصویبی نیست
No archived records yet.|تر اوسه ارشیف شوی ریکارډ نشته.|هنوز سابقهٔ آرشیف‌شده نیست.
No archived records.|ارشیف شوی ریکارډ نشته.|سابقهٔ آرشیف‌شده نیست.
No audit entries yet.|تر اوسه د تفتیش ثبت نشته.|هنوز ثبت تفتیش نیست.
No audit events recorded yet.|تر اوسه د تفتیش پېښه نه ده ثبت شوې.|هنوز رویداد تفتیش ثبت نشده است.
No backups yet. Create your first one above.|تر اوسه بک‌اپ نشته. لومړی یې پورته جوړ کړئ.|هنوز نسخهٔ پشتیبان نیست. اولین را در بالا ایجاد کنید.
No batches.|بچ نشته.|بچ نیست.
No budget lines or postings in this period.|په دې دوره کې د بودیجې قلم یا ثبت نشته.|در این دوره قلم بودجه یا ثبت نیست.
No budgets have been created yet.|تر اوسه بودیجه نه ده جوړه شوې.|هنوز بودجه‌ای ایجاد نشده است.
No cheques yet.|تر اوسه چک نشته.|هنوز چکی نیست.
No components.|برخې نشته.|جزئی نیست.
No conflicts recorded. Data integrity is intact.|ټکر نه دی ثبت شوی. معلومات روغ دي.|تعارضی ثبت نشده. معلومات سالم است.
No counts.|شمېرنه نشته.|شمارشی نیست.
No critical alerts. All systems nominal.|جدي خبرداری نشته. ټول سیستمونه سم دي.|هشدار جدی نیست. همه سیستم‌ها عادی است.
No currencies|اسعار نشته|اسعاری نیست
No data|معلومات نشته|معلوماتی نیست
No data yet|تر اوسه معلومات نشته|هنوز معلوماتی نیست
No devices recorded yet.|تر اوسه وسیله نه ده ثبت شوې.|هنوز دستگاهی ثبت نشده است.
No earlier enterprise-certified release available.|پخوانۍ تصدیق شوې نسخه نشته.|نسخهٔ تأییدشدهٔ قبلی موجود نیست.
No enforcement events yet.|تر اوسه د پلي کولو پېښه نشته.|هنوز رویداد اجرا نیست.
No entries|ثبت نشته|ثبتی نیست
No equity accounts.|د پانګې حساب نشته.|حساب سرمایه نیست.
No events in range.|په دې موده کې پېښه نشته.|در این مدت رویدادی نیست.
No events match the filter.|له فلټر سره برابره پېښه نشته.|رویدادی مطابق فلتر نیست.
No expenses in this period.|په دې دوره کې مصرف نشته.|در این دوره مصرفی نیست.
No exports recorded.|صادرات نه دي ثبت شوي.|صدوری ثبت نشده است.
No extra codes.|اضافي کوډ نشته.|کود اضافی نیست.
No favorites yet — save reports from any report page.|تر اوسه خوښ شوي نشته — راپورونه د هر راپور له پاڼې خوندي کړئ.|هنوز مورد دلخواه نیست — راپورها را از هر صفحهٔ راپور ذخیره کنید.
No files stored locally yet.|تر اوسه په وسیله کې فایل نه دی ساتل شوی.|هنوز فایلی در دستگاه ذخیره نشده است.
No fiscal years|مالي کال نشته|سال مالی نیست
No forecast lines or postings.|د وړاندوینې قلم یا ثبت نشته.|قلم پیش‌بینی یا ثبت نیست.
No forecasts have been created yet.|تر اوسه وړاندوینه نه ده جوړه شوې.|هنوز پیش‌بینی ایجاد نشده است.
No governance events recorded yet.|تر اوسه د ادارې پېښه نه ده ثبت شوې.|هنوز رویداد اداره ثبت نشده است.
No history.|تاریخچه نشته.|تاریخچه نیست.
No imports recorded. Use the module-level importers; results are captured here.|واردول نه دي ثبت شوي. د هر ماډیول واردونکی وکاروئ؛ پایلې دلته ثبتېږي.|وارداتی ثبت نشده. از واردکنندهٔ هر ماډیول استفاده کنید؛ نتایج اینجا ثبت می‌شود.
No installations registered.|نصب نه دی ثبت شوی.|نصبی ثبت نشده است.
No invoices.|بل نشته.|بلی نیست.
No items yet|تر اوسه توکي نشته|هنوز قلمی نیست
No license installed yet.|تر اوسه جواز نه دی نصب شوی.|هنوز جوازی نصب نشده است.
No log entries match the current filters.|له اوسنیو فلټرونو سره برابر ثبت نشته.|ثبتی مطابق فلترهای فعلی نیست.
No logo|لوګو نشته|لوگو نیست
No match found.|ورته څه ونه موندل شول.|مورد مشابه یافت نشد.
No matches.|ورته څه نشته.|مورد مشابه نیست.
No notifications match your filters.|ستاسو له فلټرونو سره برابره خبرتیا نشته.|اعلانی مطابق فلترهای شما نیست.
No offline transactions.|آفلاین معامله نشته.|معاملهٔ آفلاین نیست.
No open alerts.|خلاص خبرداری نشته.|هشدار بازی نیست.
No open balances as of this date.|تر دې نېټې خلاص بیلانس نشته.|تا این تاریخ بیلانس بازی نیست.
No partners found.|شریک ونه موندل شو.|طرف معامله یافت نشد.
No partners yet.|تر اوسه شریک نشته.|هنوز طرف معامله‌ای نیست.
No payments.|تادیه نشته.|پرداختی نیست.
No pending cheques.|ځنډېدلی چک نشته.|چک معلق نیست.
No periods|دوره نشته|دوره‌ای نیست
No policies configured yet. Financial records remain protected by default.|تر اوسه پالیسي نه ده تنظیم شوې. مالي ریکارډونه په اصل کې خوندي دي.|هنوز پالیسی تنظیم نشده. سوابق مالی به‌طور پیش‌فرض محافظت می‌شود.
No posted activity in this period.|په دې دوره کې ثبت شوی فعالیت نشته.|در این دوره فعالیت ثبت‌شده نیست.
No posted lines in this period.|په دې دوره کې ثبت شوي قلمونه نشته.|در این دوره قلم ثبت‌شده نیست.
No price changes yet|تر اوسه د قیمت بدلون نشته|هنوز تغییر قیمت نیست
No products found.|جنس ونه موندل شو.|جنسی یافت نشد.
No products yet.|تر اوسه جنس نشته.|هنوز جنسی نیست.
No quality issues detected.|د کیفیت ستونزه ونه موندل شوه.|مشکل کیفیت یافت نشد.
No records yet.|تر اوسه ریکارډ نشته.|هنوز سابقه‌ای نیست.
No recurring schedules|تکراري مهالوېش نشته|تقسیم اوقات تکراری نیست
No relations.|اړیکې نشته.|رابطه‌ای نیست.
No requests match the current filter.|له اوسني فلټر سره برابره غوښتنه نشته.|درخواستی مطابق فلتر فعلی نیست.
No requests yet.|تر اوسه غوښتنه نشته.|هنوز درخواستی نیست.
No results.|پایله نشته.|نتیجه‌ای نیست.
No rules|قاعده نشته|قاعده‌ای نیست
No runs yet|تر اوسه اجرا نشته|هنوز اجرایی نیست
No schedules yet.|تر اوسه مهالوېش نشته.|هنوز تقسیم اوقات نیست.
No serials.|سریال نمبر نشته.|سریال نمبر نیست.
No series yet — they auto-create the first time you post each voucher type.|تر اوسه لړۍ نشته — د هر ډول سند د لومړي ثبت پر وخت پخپله جوړېږي.|هنوز سلسله‌ای نیست — با اولین ثبت هر نوع سند خودکار ایجاد می‌شود.
No server policies yet. Financial records remain protected by database triggers by default.|تر اوسه د سرور پالیسي نشته. مالي ریکارډونه په اصل کې خوندي دي.|هنوز پالیسی سرور نیست. سوابق مالی به‌طور پیش‌فرض محافظت می‌شود.
No sessions yet.|تر اوسه ناسته نشته.|هنوز جلسه‌ای نیست.
No stock on hand.|موجودي نشته.|موجودی نیست.
No stock records.|د موجودۍ ریکارډ نشته.|سابقهٔ موجودی نیست.
No sync events yet.|تر اوسه د همغږۍ پېښه نشته.|هنوز رویداد همگام‌سازی نیست.
No taxed invoices in this period.|په دې دوره کې مالیه لرونکی بل نشته.|در این دوره بل دارای مالیه نیست.
No templates yet.|تر اوسه قالب نشته.|هنوز قالبی نیست.
No transactions yet.|تر اوسه معامله نشته.|هنوز معامله‌ای نیست.
No treasury accounts.|د خزانې حساب نشته.|حساب خزانه نیست.
No workflow definitions.|د کاري بهیر تعریف نشته.|تعریف روند کاری نیست.
No workflow steps configured.|د کاري بهیر پړاوونه نه دي تنظیم شوي.|مراحل روند کاری تنظیم نشده است.
None|هېڅ|هیچ
Normal Balance|عادي بیلانس|بیلانس عادی
Normalized:|معیاري شوی:|معیاری‌شده:
Not set|نه دی ټاکل شوی|تعیین نشده
Notes / reason|یادښتونه / دلیل|یادداشت‌ها / دلیل
Notes, evidence links, ticket ids…|یادښتونه، د شواهدو لینکونه، د تکټ شمېرې…|یادداشت‌ها، لینک شواهد، شمارهٔ تکت…
Notification audit trail|د خبرتیاوو د تفتیش ثبت|ثبت تفتیش اعلان‌ها
Number|شمېره|شماره
Number Format|د شمېرو بڼه|شکل اعداد
Numbering for each voucher type|د هر ډول سند شمېره ورکول|شماره‌گذاری هر نوع سند
OS-level notifications when the tab is in the background.|کله چې اپ شاته وي د وسیلې خبرتیاوې.|اعلان‌های دستگاه وقتی برنامه در پس‌زمینه است.
OTP policy|د یو ځل کوډ پالیسي|پالیسی کود یک‌بارمصرف
Object storage attached|د فایلونو زېرمه وصل ده|ذخیرهٔ فایل وصل است
Off|بند|خاموش
Offline Data Retention (days)|د آفلاین معلوماتو ساتل (ورځې)|نگهداری معلومات آفلاین (روز)
Offline File Storage|د آفلاین فایلونو زېرمه|ذخیرهٔ فایل‌های آفلاین
Offline Settings|آفلاین تنظیمات|تنظیمات آفلاین
Offline Transaction Queue|د آفلاین معاملو لیکه|صف معاملات آفلاین
Offline preference saved|آفلاین تنظیم خوندي شو|تنظیم آفلاین ذخیره شد
Offline settings →|آفلاین تنظیمات ←|تنظیمات آفلاین ←
Offline-first ERP|آفلاین کار کوونکی سیستم|سیستم با قابلیت کار آفلاین
Older synced records are pruned to keep local storage healthy.|زاړه همغږي شوي ریکارډونه پاکېږي څو د وسیلې زېرمه سمه پاتې شي.|سوابق کهنهٔ همگام‌شده پاک می‌شود تا حافظهٔ دستگاه سالم بماند.
On hold|ځنډول شوی|معطل
On plan|له پلان سره سم|مطابق پلان
One unified place to manage configuration, security, permissions and preferences.|د تنظیماتو، امنیت، اجازو او غوره‌توبونو د ادارې یو ځای.|یک‌جا برای ادارهٔ تنظیمات، امنیت، مجوزها و ترجیحات.
Only company owners and admins can create or edit server policies.|یوازې د شرکت مالکان او مدیران د سرور پالیسۍ جوړولی یا سمولی شي.|فقط مالکان و مدیران شرکت می‌توانند پالیسی‌های سرور را ایجاد یا ویرایش کنند.
Only owners and admins can archive records on the server.|یوازې مالکان او مدیران په سرور کې ریکارډونه ارشیف کولی شي.|فقط مالکان و مدیران می‌توانند سوابق را در سرور آرشیف کنند.
Only owners and admins can change accounting settings.|یوازې مالکان او مدیران د محاسبې تنظیمات بدلولی شي.|فقط مالکان و مدیران می‌توانند تنظیمات محاسبه را تغییر دهند.
Open Enterprise Inbox →|صندوق خلاص کړئ ←|باز کردن صندوق پیام ←
Open a session, close it with a count, and record the variance.|ناسته پرانیزئ، د شمېرنې سره یې وتړئ او توپیر ثبت کړئ.|جلسه را باز کنید، با شمارش ببندید و تفاوت را ثبت کنید.
Open cash session|د نغدو ناسته پرانیستل|باز کردن جلسهٔ صندوق
Open module|ماډیول پرانیستل|باز کردن ماډیول
Open session|ناسته پرانیستل|باز کردن جلسه
Open →|پرانیستل ←|باز کردن ←
Opened|پرانیستل شوی|بازشده
Opening amount|د پیل مبلغ|مبلغ افتتاحیه
Operating Expenses|عملیاتي مصارف|مصارف عملیاتی
Operating, other, and COGS expenses grouped by account for the period.|د دورې عملیاتي، نور او د پلورل شوو اجناسو مصارف د حساب له مخې.|مصارف عملیاتی، دیگر و قیمت تمام‌شد اجناس فروخته‌شدهٔ دوره به تفکیک حساب.
Operational Alerts|عملیاتي خبرداري|هشدارهای عملیاتی
Optional note — e.g. before end-of-month close|اختیاري یادښت — لکه د میاشتې له تړلو مخکې|یادداشت اختیاری — مثلاً پیش از بستن ماه
Orientation|لوری|جهت صفحه
Original baseline captured.|اصلي حالت ثبت شو.|حالت اصلی ثبت شد.
Other Expenses|نور مصارف|سایر مصارف
Other Income|نور عاید|سایر عواید
Outcome|پایله|نتیجه
Output tax (sales)|د پلور مالیه|مالیهٔ فروش
Output tax collected vs input tax paid, per tax rate.|د پلور راټوله شوې مالیه او د پېرود ورکړل شوې مالیه، د هر نرخ له مخې.|مالیهٔ جمع‌آوری‌شدهٔ فروش در برابر مالیهٔ پرداخت‌شدهٔ خرید، به تفکیک نرخ.
Outstanding by age bucket|پاتې مبلغ د مودې له مخې|باقی‌مانده به تفکیک مدت
Overall Health|ټولیزه روغتیا|سلامت کلی
Overview|لنډیز|خلاصه
Overview of all business partners across your company.|ستاسو د شرکت د ټولو سوداګریزو شریکانو لنډیز.|خلاصهٔ همه طرف‌های معاملهٔ شرکت شما.
PDF (branded)|PDF (د شرکت له نښې سره)|PDF (با نشان شرکت)
Page not found|پاڼه ونه موندل شوه|صفحه یافت نشد
Pages you visit will appear here.|هغه پاڼې چې تاسو یې ګورئ دلته ښکاري.|صفحاتی که می‌بینید اینجا نمایش داده می‌شود.
Paper size|د کاغذ اندازه|اندازهٔ کاغذ
Parent account|اصلي حساب|حساب اصلی
Partner (customer / supplier)|شریک (مشتري / عرضه کوونکی)|طرف معامله (مشتری / تهیه‌کننده)
Partner Type|د شریک ډول|نوع طرف معامله
Partner created|شریک جوړ شو|طرف معامله ایجاد شد
Partners Dashboard|د شریکانو ډشبورډ|دشبورد طرف‌های معامله
Pashto|پښتو|پشتو
Pashto (پښتو)|پښتو|پشتو
Pass|بریالی|موفق
Password expiry (days)|د پټنوم د ختمېدو موده (ورځې)|مدت اعتبار رمز عبور (روز)
Password updated|پټنوم تازه شو|رمز عبور تغییر کرد
Password updated. You can now sign in with your new password.|پټنوم تازه شو. اوس په نوي پټنوم ننوتلی شئ.|رمز عبور تغییر کرد. اکنون با رمز جدید وارد شوید.
Password, session, lockout and OTP requirements.|د پټنوم، ناستې، قفل او یو ځل کوډ شرطونه.|شرایط رمز عبور، جلسه، قفل و کود یک‌بارمصرف.
Paused|درول شوی|متوقف‌شده
Payables (AP)|د ورکړې وړ حسابونه|حسابات قابل پرداخت
Payment|تادیه|پرداخت
Payment allocation|د تادیې وېش|تخصیص پرداخت
Pending Sync|همغږۍ ته په تمه|در انتظار همگام‌سازی
Pending changes|ځنډېدلي بدلونونه|تغییرات معلق
Pending cheques|ځنډېدلي چکونه|چک‌های معلق
Per customer|د هر مشتري لپاره|برای هر مشتری
Per-customer limit|د هر مشتري حد|حد هر مشتری
Per-module retention with legal hold.|د هر ماډیول د ساتلو موده، د قانوني بندیز سره.|مدت نگهداری هر ماډیول، با توقیف قانونی.
Performance Metrics|د کارکرد شاخصونه|شاخص‌های کارکرد
Period totals|د دورې مجموعې|مجموع دوره
Persisted with RLS + policy guard trigger.|په سرور کې په خوندي ډول ساتل کېږي.|در سرور به‌طور محافظت‌شده نگهداری می‌شود.
Petty Cash|کوچنی صندوق|تنخواه‌گردان
Physical count sessions with variance tracking.|د فزیکي شمېرنې ناستې د توپیر له تعقیب سره.|جلسات شمارش فزیکی با تعقیب تفاوت.
Pick a company to see local transactions.|د وسیلې د معاملو لیدو لپاره شرکت وټاکئ.|برای دیدن معاملات دستگاه شرکت را انتخاب کنید.
Pick a company to see sync state.|د همغږۍ حالت لیدو لپاره شرکت وټاکئ.|برای دیدن وضعیت همگام‌سازی شرکت را انتخاب کنید.
Pick a company to view backups.|د بک‌اپونو لیدو لپاره شرکت وټاکئ.|برای دیدن نسخه‌های پشتیبان شرکت را انتخاب کنید.
Pick a company to view conflicts.|د ټکرونو لیدو لپاره شرکت وټاکئ.|برای دیدن تعارض‌ها شرکت را انتخاب کنید.
Pieces, boxes, kg, m, L, and custom units with base-conversion factors.|دانې، کارتن، کیلو، متر، لیتر او ځانګړي واحدونه د تبدیل له ضریب سره.|دانه، کارتن، کیلو، متر، لیتر و واحدهای خاص با ضریب تبدیل.
Pinned|ټومبل شوی|سنجاق‌شده
Policies|پالیسۍ|پالیسی‌ها
Policy|پالیسي|پالیسی
Policy removed|پالیسي لرې شوه|پالیسی حذف شد
Policy saved to server|پالیسي په سرور کې خوندي شوه|پالیسی در سرور ذخیره شد
Post immediately|سمدستي ثبتول|ثبت فوری
Post to Accounting|محاسبې ته ثبتول|ثبت در محاسبه
Post to GL immediately|سمدستي لوی دفتر ته ثبتول|ثبت فوری در دفتر کل
Post to Inventory|موجودۍ ته ثبتول|ثبت در موجودی
Postal Code|پوستي کوډ|کود پستی
Postal code|پوستي کوډ|کود پستی
Postal code pattern|د پوستي کوډ بڼه|الگوی کود پستی
Posted journal entries and vouchers remain immutable.|ثبت شوي ورځني ثبتونه او سندونه نه بدلېږي.|ثبت‌های روزنامچه و اسناد ثبت‌شده تغییرناپذیر می‌ماند.
Posted transaction lock|د ثبت شوو معاملو قفل|قفل معاملات ثبت‌شده
Postgres + RLS enforced|په ډیټابېس کې خوندي|در دیتابیس محافظت‌شده
Preferred supplier|غوره عرضه کوونکی|تهیه‌کنندهٔ ترجیحی
Prepare local records for on-device encryption. Enabled per-device once the encryption engine is released.|د وسیلې ریکارډونه د کوډ کولو لپاره چمتو کوي. د کوډ کولو له خپرېدو وروسته په هره وسیله فعالېږي.|سوابق دستگاه را برای رمزگذاری آماده می‌کند. پس از انتشار رمزگذاری در هر دستگاه فعال می‌شود.
Prepared Local Entities|چمتو شوي ځايي ریکارډونه|سوابق آماده‌شدهٔ دستگاه
Press|کېکاږئ|فشار دهید
Prevents edits to periods marked closed by Accounting.|په هغو دورو کې سمون منع کوي چې محاسبې تړلې دي.|از ویرایش دوره‌هایی که محاسبه بسته است جلوگیری می‌کند.
Preview the resolved price, discounts and taxes for any product.|د هر جنس وروستی قیمت، تخفیفونه او مالیې وګورئ.|قیمت نهایی، تخفیف‌ها و مالیهٔ هر جنس را ببینید.
Preview, duplicates, format and error tracking for every import.|د هر واردولو مخکتنه، تکراري، بڼه او د تېروتنو تعقیب.|پیش‌نمایش، تکراری‌ها، شکل و تعقیب خطا برای هر واردات.
Price Change|د قیمت بدلون|تغییر قیمت
Price list|د قیمتونو لېست|لیست قیمت
Pricing|قیمت ټاکل|قیمت‌گذاری
Pricing, Discounts & Tax|قیمتونه، تخفیفونه او مالیه|قیمت‌ها، تخفیف‌ها و مالیه
Primary Address|اصلي پته|آدرس اصلی
Primary Image URL|د اصلي انځور لینک|لینک تصویر اصلی
Print…|چاپ…|چاپ…
Privacy|محرمیت|محرمیت
Privacy Policy|د محرمیت پالیسي|پالیسی محرمیت
Privacy controls|د محرمیت تنظیمات|تنظیمات محرمیت
Private|شخصي|خصوصی
Product Name|د جنس نوم|نام جنس
Product Type|د جنس ډول|نوع جنس
Product category|د جنس کټګوري|کتگوری جنس
Product created|جنس جوړ شو|جنس ایجاد شد
Products Tracked|تعقیب شوي اجناس|اجناس تحت تعقیب
Products at or below minimum stock.|هغه اجناس چې موجودي یې اقل حد ته رسېدلې یا ترې کمه ده.|اجناسی که موجودی‌شان به حداقل رسیده یا کمتر است.
Profit|ګټه|مفاد
Project|پروژه|پروژه
Publish announcement|اعلان خپرول|نشر اعلان
Published announcements|خپاره شوي اعلانونه|اعلان‌های نشرشده
Publishing announcements is reserved for the Owner and System Administrator.|د اعلانونو خپرول یوازې د مالک او د سیستم مدیر واک دی.|نشر اعلان فقط در صلاحیت مالک و مدیر سیستم است.
Purchase tax|د پېرود مالیه|مالیهٔ خرید
Push (future ready)|پوش خبرتیا (راتلونکي ته چمتو)|اعلان پوش (آماده برای آینده)
Quality|کیفیت|کیفیت
Quality Issues|د کیفیت ستونزې|مشکلات کیفیت
Quantity|مقدار|مقدار
Quantity break|د مقدار له مخې قیمت|قیمت بر اساس مقدار
Quarterly|ربعوار|ربعوار
Queue|لیکه|صف
Queue for sync|د همغږۍ لیکې ته اچول|افزودن به صف همگام‌سازی
Queue is empty|لیکه تشه ده|صف خالی است
Queued for synchronization|د همغږۍ لپاره په لیکه کې|در صف همگام‌سازی
Quick Actions|چټک کارونه|کارهای سریع
Quick Ratio|چټک نسبت|نسبت آنی
Quick edit|چټک سمون|ویرایش سریع
Quick view|چټکه کتنه|مشاهدهٔ سریع
RLS-enforced compliance|په ډیټابېس کې پلي شوی مطابقت|مطابقت اجراشده در دیتابیس
Rate (%)|نرخ (٪)|نرخ (٪)
Rating (1-5)|درجه (۱-۵)|درجه (۱-۵)
Re-enable defaults|اصلي تنظیمات بیا فعالول|فعال کردن دوبارهٔ پیش‌فرض‌ها
Read only|یوازې لوستل|فقط خواندنی
Real-time balances across warehouses.|په ټولو ګدامونو کې اوسنۍ موجودي.|موجودی فعلی در همه گدام‌ها.
Reason for this decision (optional)…|د دې پرېکړې دلیل (اختیاري)…|دلیل این تصمیم (اختیاری)…
Rebuild index|فهرست بیا جوړول|بازسازی فهرست
Rebuild or clear the local database. Server data is not affected.|د وسیلې ډیټابېس بیا جوړ یا پاک کړئ. د سرور معلومات نه اغېزمنېږي.|دیتابیس دستگاه را بازسازی یا پاک کنید. معلومات سرور تغییر نمی‌کند.
Receipt|رسید|رسید
Receivables (AR)|د ترلاسه کېدو وړ حسابونه|حسابات قابل دریافت
Receivables and payables bucketed by days past due|طلبات او پورونه د تېرو شوو ورځو له مخې|طلبات و دیون به تفکیک روزهای گذشته از سررسید
Received|ترلاسه شوی|دریافت‌شده
Received (from partner)|ترلاسه شوی (له شریک څخه)|دریافت‌شده (از طرف معامله)
Received amount|ترلاسه شوی مبلغ|مبلغ دریافتی
Received rate|ترلاسه شوی نرخ|نرخ دریافتی
Recent Administrative Activity|وروستي اداري فعالیتونه|فعالیت‌های اداری اخیر
Recent activity|وروستی فعالیت|فعالیت اخیر
Recent workflow events|د کاري بهیر وروستۍ پېښې|رویدادهای اخیر روند کاری
Recipients|ترلاسه کوونکي|گیرندگان
Recipients (emails, comma separated)|ترلاسه کوونکي (برېښنالیکونه، په کامه جلا)|گیرندگان (ایمیل‌ها، جدا با کامه)
Recommended for enterprises.|د شرکتونو لپاره سپارښتنه کېږي.|برای شرکت‌ها توصیه می‌شود.
Recompute|بیا محاسبه|محاسبهٔ دوباره
Recompute Alerts|خبرداري بیا محاسبه کول|محاسبهٔ دوبارهٔ هشدارها
Reconciliation difference (GL − Treasury)|د تطبیق توپیر (لوی دفتر − خزانه)|تفاوت تطبیق (دفتر کل − خزانه)
Record export|صادرات ثبتول|ثبت صدور
Record id|د ریکارډ پېژند|شناسهٔ سابقه
Record id and label are required|د ریکارډ پېژند او نوم اړین دي|شناسه و نام سابقه ضروری است
Record lock|د ریکارډ قفل|قفل سابقه
Recurring schedule created|تکراري مهالوېش جوړ شو|تقسیم اوقات تکراری ایجاد شد
Redeem|کارول|استفاده
Reference prefix|د حوالې مختاړی|پیشوند مرجع
Refresh server governance data|د سرور د ادارې معلومات تازه کول|تازه‌سازی معلومات ادارهٔ سرور
Register this device|دا وسیله ثبت کړئ|ثبت این دستگاه
Registered devices|ثبت شوې وسیلې|دستگاه‌های ثبت‌شده
Registration No|د ثبت شمېره|شمارهٔ ثبت
Registry integrity|د ثبت روغتیا|صحت ثبت
Related|اړوند|مرتبط
Related / Cross-sell / Up-sell / Alternatives|اړوند / ورسره پلور / لوړ پلور / بدیلونه|مرتبط / فروش همراه / فروش بالاتر / بدیل‌ها
Release Management|د نسخو مدیریت|مدیریت نسخه‌ها
Remember device (days)|وسیله په یاد ساتل (ورځې)|به خاطر سپردن دستگاه (روز)
Remove line|قلم لرې کول|حذف قلم
Remove row|کرښه لرې کول|حذف سطر
Removed from offline queue|له آفلاین لیکې لرې شو|از صف آفلاین حذف شد
Reorder Level|د بیا فرمایش حد|حد فرمایش دوباره
Repair local storage|د وسیلې زېرمه ترمیمول|ترمیم حافظهٔ دستگاه
Report executed|راپور اجرا شو|راپور اجرا شد
Reporting periods within fiscal years|په مالي کلونو کې د راپور دورې|دوره‌های راپور در سال‌های مالی
Request details|د غوښتنې تفصیل|تفصیل درخواست
Request export|د صادراتو غوښتنه|درخواست صدور
Request info|معلومات غوښتل|درخواست معلومات
Request not found.|غوښتنه ونه موندل شوه.|درخواست یافت نشد.
Requests by document type|غوښتنې د سند د ډول له مخې|درخواست‌ها به تفکیک نوع سند
Require OTP for administrators|د مدیرانو لپاره یو ځل کوډ اړین کول|الزامی کردن کود یک‌بارمصرف برای مدیران
Require admin approval for new devices|د نویو وسیلو لپاره د مدیر تصویب اړین کول|الزامی کردن تصویب مدیر برای دستگاه‌های جدید
Require number|شمېره اړینه ده|عدد الزامی
Require symbol|نښه اړینه ده|علامت الزامی
Require trusted devices|باوري وسیلې اړینې دي|دستگاه‌های مورد اعتماد الزامی
Require uppercase|لوی توری اړین دی|حرف بزرگ الزامی
Required|اړین|ضروری
Requires coupon|کوپن ته اړتیا لري|نیاز به کوپن دارد
Resend cooldown (s)|د بیا لېږلو انتظار (ثانیې)|انتظار ارسال دوباره (ثانیه)
Reserved records cannot be silently modified or deleted.|خوندي شوي ریکارډونه په پټه نه بدلېږي او نه حذفېږي.|سوابق محافظت‌شده بی‌صدا تغییر یا حذف شده نمی‌تواند.
Reset defaults|اصلي حالت ته راګرځول|بازگشت به پیش‌فرض
Reset run|اجرا بیا پیلول|شروع دوبارهٔ اجرا
Reset to defaults|اصلي حالت ته راګرځول|بازگشت به پیش‌فرض
Resolution failed|حل ناکام شو|حل ناکام شد
Restore backup|بک‌اپ بیا راګرځول|بازگردانی نسخهٔ پشتیبان
Restore record|ریکارډ بیا راګرځول|بازگردانی سابقه
Restricted|محدود|محدود
Result|پایله|نتیجه
Retention (days)|د ساتلو موده (ورځې)|مدت نگهداری (روز)
Retention Policies|د ساتلو پالیسۍ|پالیسی‌های نگهداری
Retention unit|د ساتلو واحد|واحد نگهداری
Retire announcement|اعلان پای ته رسول|پایان دادن اعلان
Retries|بیا هڅې|تلاش‌های دوباره
Retry after checking server|د سرور له کتنې وروسته بیا هڅه|تلاش دوباره پس از بررسی سرور
Retry failed|بیا هڅه ناکامه شوه|تلاش دوباره ناکام شد
Return|بېرته ستنول|برگشت
Return to sign in|ننوتلو ته بېرته|بازگشت به ورود
Revenue vs Expenses|عاید او مصارف|عواید در برابر مصارف
Revenue vs Net Profit|عاید او خالصه ګټه|عواید در برابر مفاد خالص
Reversal reason|د معکوسولو دلیل|دلیل معکوس کردن
Reverse this posted entry|دا ثبت شوی قلم معکوس کړئ|این ثبت را معکوس کنید
Review notes...|د بیاکتنې یادښتونه...|یادداشت‌های بازبینی...
Review operating expenses regularly to protect your margin.|د خپلې ګټې د ساتلو لپاره عملیاتي مصارف په منظم ډول وګورئ.|برای حفظ مفاد خود مصارف عملیاتی را منظم بازبینی کنید.
Review price changes above the company threshold.|هغه قیمت بدلونونه وګورئ چې د شرکت له حد پورته دي.|تغییرات قیمت بالاتر از حد شرکت را بازبینی کنید.
Reviewing|بیاکتنه کېږي|در حال بازبینی
Role Permissions|د دندې اجازې|مجوزهای نقش
Roles|دندې|نقش‌ها
Roles & Permissions|دندې او اجازې|نقش‌ها و مجوزها
Rollback recommended|شاته تګ سپارښتنه کېږي|برگشت به نسخهٔ قبلی توصیه می‌شود
Rollback target|د شاته تګ نسخه|نسخهٔ هدف برگشت
Route|لار|مسیر
Row count|د کرښو شمېر|تعداد سطرها
Rule type|د قاعدې ډول|نوع قاعده
Rules that resolve into a discount (percent, amount, buy-x-get-y, tier, free item).|هغه قواعد چې تخفیف ټاکي (سلنه، مبلغ، واخله او ترلاسه کړه، درجه، وړیا جنس).|قواعدی که تخفیف را تعیین می‌کند (فیصدی، مبلغ، بخر و بگیر، درجه، جنس رایگان).
Run all due|ټول رسېدلي اجرا کړئ|اجرای همه سررسیدشده‌ها
Run date|د اجرا نېټه|تاریخ اجرا
Run now|اوس اجرا کړئ|اکنون اجرا کنید
Run scan|کتنه پیل کړئ|اجرای بررسی
Running statement|روان صورت حساب|صورت حساب جاری
SMS (future ready)|SMS (راتلونکي ته چمتو)|SMS (آماده برای آینده)
Sales Discount|د پلور تخفیف|تخفیف فروش
Sales tax|د پلور مالیه|مالیهٔ فروش
Sample preview|نمونه‌یي مخکتنه|پیش‌نمایش نمونه
Sampled from the browser performance API (client-side only).|د براوزر د کارکرد له معلوماتو اخیستل شوی.|از معلومات کارکرد مرورگر گرفته شده است.
Save allocations|وېش خوندي کول|ذخیرهٔ تخصیص‌ها
Save draft|مسوده خوندي کول|ذخیرهٔ مسوده
Save failed|خوندي کول ناکام شول|ذخیره ناکام شد
Save policy|پالیسي خوندي کول|ذخیرهٔ پالیسی
Save protection settings|د خوندیتوب تنظیمات خوندي کول|ذخیرهٔ تنظیمات محافظت
Saved offline (draft)|آفلاین خوندي شو (مسوده)|آفلاین ذخیره شد (مسوده)
Scan failed|کتنه ناکامه شوه|بررسی ناکام شد
Scan or type a code and press Enter|کوډ سکن یا ولیکئ او Enter کېکاږئ|کود را اسکن یا تایپ کنید و Enter را فشار دهید
Scan to verify|د تایید لپاره سکن کړئ|برای تأیید اسکن کنید
Schedule|مهالوېش|تقسیم اوقات
Schedule created|مهالوېش جوړ شو|تقسیم اوقات ایجاد شد
Schedule removed|مهالوېش لرې شو|تقسیم اوقات حذف شد
Scheduled|مهالوېش شوی|زمان‌بندی‌شده
Search & Filter|لټون او فلټر|جستجو و فلتر
Search across every configuration surface.|د تنظیماتو په ټولو برخو کې لټون.|جستجو در همه بخش‌های تنظیمات.
Search archives…|په ارشیف کې لټون…|جستجو در آرشیف…
Search by record, type or transaction id…|د ریکارډ، ډول یا د معاملې د شمېرې له مخې لټون…|جستجو بر اساس سابقه، نوع یا شمارهٔ معامله…
Search by type, partner, reference…|د ډول، شریک یا حوالې له مخې لټون…|جستجو بر اساس نوع، طرف معامله یا مرجع…
Search doc no, reference, partner...|د سند شمېره، حواله یا شریک ولټوئ...|جستجوی شمارهٔ سند، مرجع یا طرف معامله...
Search doc no, reference...|د سند شمېره یا حواله ولټوئ...|جستجوی شمارهٔ سند یا مرجع...
Search logs, transactions, devices, backups, sync records…|ثبتونه، معاملې، وسیلې، بک‌اپونه او د همغږۍ ریکارډونه ولټوئ…|جستجوی ثبت‌ها، معاملات، دستگاه‌ها، نسخه‌های پشتیبان و سوابق همگام‌سازی…
Search logs…|په ثبتونو کې لټون…|جستجو در ثبت‌ها…
Search modules, customers, products, invoices, reports…|ماډیولونه، مشتریان، اجناس، بلونه او راپورونه ولټوئ…|جستجوی ماډیول‌ها، مشتریان، اجناس، بل‌ها و راپورها…
Search notifications|په خبرتیاوو کې لټون|جستجو در اعلان‌ها
Search product...|جنس ولټوئ...|جستجوی جنس...
Search reference, title, requester…|حواله، سرلیک یا غوښتونکی ولټوئ…|جستجوی مرجع، عنوان یا درخواست‌کننده…
Search settings…|په تنظیماتو کې لټون…|جستجو در تنظیمات…
Search title or message…|سرلیک یا پیغام ولټوئ…|جستجوی عنوان یا پیام…
Search version, name, id…|نسخه، نوم یا پېژند ولټوئ…|جستجوی نسخه، نام یا شناسه…
Search, review and restore archived records. Protected records cannot be purged.|ارشیف شوي ریکارډونه ولټوئ، وګورئ او بیا راوګرځوئ. خوندي ریکارډونه نه حذفېږي.|سوابق آرشیف‌شده را جستجو، بازبینی و بازگردانی کنید. سوابق محافظت‌شده حذف نمی‌شود.
Search…|لټون…|جستجو…
Security|امنیت|امنیت
Select a bank/cash account.|بانکي یا نغدي حساب وټاکئ.|حساب بانکی یا نقدی را انتخاب کنید.
Select a budget to compare against actuals.|له واقعي ارقامو سره د پرتلې لپاره بودیجه وټاکئ.|برای مقایسه با ارقام واقعی بودجه را انتخاب کنید.
Select a budget…|بودیجه وټاکئ…|بودجه را انتخاب کنید…
Select a company first|لومړی شرکت وټاکئ|اول شرکت را انتخاب کنید
Select a forecast to compare against actuals.|له واقعي ارقامو سره د پرتلې لپاره وړاندوینه وټاکئ.|برای مقایسه با ارقام واقعی پیش‌بینی را انتخاب کنید.
Select a forecast…|وړاندوینه وټاکئ…|پیش‌بینی را انتخاب کنید…
Select account…|حساب وټاکئ…|حساب را انتخاب کنید…
Select an account to see its ledger.|د دفتر لیدو لپاره حساب وټاکئ.|برای دیدن دفتر، حساب را انتخاب کنید.
Select an active company to view administration dashboards.|د ادارې ډشبورډونو لیدو لپاره فعال شرکت وټاکئ.|برای دیدن دشبوردهای اداره شرکت فعال را انتخاب کنید.
Select component...|برخه وټاکئ...|جزء را انتخاب کنید...
Select customer...|مشتري وټاکئ...|مشتری را انتخاب کنید...
Select or create a company to view server-enforced governance state.|د سرور د ادارې حالت لیدو لپاره شرکت وټاکئ یا جوړ کړئ.|برای دیدن وضعیت ادارهٔ سرور شرکت را انتخاب یا ایجاد کنید.
Selling|پلور|فروش
Send OTP|کوډ ولېږئ|ارسال کود
Send a copy to the account email once an SMTP provider is connected.|کله چې د برېښنالیک خدمت وصل شي، یوه کاپي د حساب برېښنالیک ته لېږل کېږي.|پس از وصل شدن خدمت ایمیل، یک کاپی به ایمیل حساب فرستاده می‌شود.
Serial|سریال|سریال
Serial No|سریال نمبر|سریال نمبر
Server Health|د سرور روغتیا|سلامت سرور
Server Policies|د سرور پالیسۍ|پالیسی‌های سرور
Server Version|د سرور نسخه|نسخهٔ سرور
Server archive log|د سرور د ارشیف ثبت|ثبت آرشیف سرور
Server enforcement log|د سرور د پلي کولو ثبت|ثبت اجرای سرور
Server refuses financial or legally-held records.|سرور مالي یا قانوني بند شوي ریکارډونه نه مني.|سرور سوابق مالی یا توقیف‌شدهٔ قانونی را نمی‌پذیرد.
Server-Side Governance Enforcement|په سرور کې د ادارې پلي کول|اجرای اداره در سرور
Server-enforced policies|د سرور له خوا پلي شوې پالیسۍ|پالیسی‌های اجراشده توسط سرور
Service tax|د خدماتو مالیه|مالیهٔ خدمات
Session|ناسته|جلسه
Session closed|ناسته وتړل شوه|جلسه بسته شد
Session opened|ناسته پرانیستل شوه|جلسه باز شد
Set a new password|نوی پټنوم وټاکئ|رمز عبور جدید تعیین کنید
Set up my business|زما کاروبار جوړ کړئ|تجارت مرا تنظیم کنید
Settings Center|د تنظیماتو مرکز|مرکز تنظیمات
Settings saved|تنظیمات خوندي شول|تنظیمات ذخیره شد
Shared engine for Sales, Purchases, POS, Inventory, CRM and E-Commerce.|د پلور، پېرود، موجودۍ او نورو برخو ګډ سیستم.|سیستم مشترک برای فروش، خرید، موجودی و بخش‌های دیگر.
Shelf|المارۍ|قفسه
Short Name|لنډ نوم|نام مختصر
Show|ښودل|نمایش
Show branding|د شرکت نښه ښودل|نمایش نشان شرکت
Show verification QR|د تایید QR ښودل|نمایش QR تأیید
Show watermark|واټرمارک ښودل|نمایش واترمارک
Sidebar|اړخ مینو|منوی کناری
Sign in to your workspace.|خپل کاري ځای ته ننوځئ.|به فضای کاری خود وارد شوید.
Sign-in methods|د ننوتلو طریقې|روش‌های ورود
Sign-in requires network connectivity. Reconnect to continue.|ننوتل انټرنېټ ته اړتیا لري. د دوام لپاره بیا وصل شئ.|ورود نیاز به انترنت دارد. برای ادامه دوباره وصل شوید.
Signals derived from live enterprise status.|د سیستم له ژوندي حالت اخیستل شوې نښې.|نشانه‌های گرفته‌شده از وضعیت زندهٔ سیستم.
Signatures|لاسلیکونه|امضاها
Signed in|ننوتلی|وارد شده
Signed in. Opening your company…|ننوتئ. ستاسو شرکت پرانیستل کېږي…|وارد شدید. شرکت شما باز می‌شود…
Single use|یو ځل کارول|یک‌بارمصرف
Skip|تېرېدل|رد شدن
Snapshot of your catalog.|ستاسو د کتلاګ لنډیز.|خلاصهٔ کتلاگ شما.
Soft cap|نرم حد|حد نرم
Some latest figures could not be loaded. Your saved data is unaffected.|ځینې وروستي ارقام پرانیستل نه شول. ستاسو خوندي معلومات روغ دي.|برخی ارقام اخیر بارگذاری نشد. معلومات ذخیره‌شدهٔ شما سالم است.
Something went wrong on our end. You can try refreshing or head back home.|زموږ له خوا ستونزه پېښه شوه. پاڼه تازه کړئ یا کور پاڼې ته ستانه شئ.|مشکلی از طرف ما پیش آمد. صفحه را تازه کنید یا به صفحهٔ اصلی برگردید.
Sort Order|ترتیب|ترتیب
Sort order|ترتیب|ترتیب
Source|سرچینه|منبع
Special|ځانګړی|خاص
Startup|پیل|شروع
State|ولایت|ولایت
State/Province|ولایت|ولایت
Statement|صورت حساب|صورت حساب
Statement of Changes in Equity|د پانګې د بدلونونو صورت|صورت تغییرات سرمایه
Status distribution|د حالت وېش|توزیع وضعیت
Status updated|حالت تازه شو|وضعیت به‌روز شد
Stock posted|موجودي ثبت شوه|موجودی ثبت شد
Storage Quota|د زېرمې ونډه|سهمیهٔ حافظه
Storage Used|کارول شوې زېرمه|حافظهٔ استفاده‌شده
Storage location|د ساتلو ځای|محل نگهداری
Strict rules apply|سخت قواعد پلي دي|قواعد سخت‌گیرانه اعمال می‌شود
Structured Logs|منظم ثبتونه|ثبت‌های منظم
Subject|موضوع|موضوع
Submit failed|سپارل ناکام شول|ارسال ناکام شد
Suggested last-known-good release for redeployment.|د بیا خپرولو لپاره وروستۍ سمه نسخه وړاندیز شوې.|آخرین نسخهٔ سالم برای نشر دوباره پیشنهاد شده است.
Swatch|د رنګ نمونه|نمونهٔ رنگ
Sync History|د همغږۍ تاریخچه|تاریخچهٔ همگام‌سازی
Sync failed|همغږي ناکامه شوه|همگام‌سازی ناکام شد
Sync history cleared|د همغږۍ تاریخچه پاکه شوه|تاریخچهٔ همگام‌سازی پاک شد
Synchronization|همغږي|همگام‌سازی
Synchronization run finished|همغږي پای ته ورسېده|همگام‌سازی تکمیل شد
System Alerts|د سیستم خبرداري|هشدارهای سیستم
System-defined IFRS account classes used across the Chart of Accounts.|د حسابونو په چارټ کې کارېدونکي د IFRS معیاري ټولګي.|صنف‌های معیاری IFRS که در چارت حسابات استفاده می‌شود.
TTL (seconds)|د اعتبار موده (ثانیې)|مدت اعتبار (ثانیه)
Take action|اقدام وکړئ|اقدام کنید
Target release|هدف نسخه|نسخهٔ هدف
Tax ID|د مالیه ورکوونکي نمبر (TIN)|نمبر تشخیصیهٔ مالیه‌دهنده (TIN)
Tax Number|د مالیې نمبر|نمبر مالیه
Tax Rate|د مالیې نرخ|نرخ مالیه
Tax breakdown|د مالیې تفصیل|تفصیل مالیه
Tax rate|د مالیې نرخ|نرخ مالیه
Tax-exclusive|له مالیې پرته|بدون مالیه
Tax-inclusive|له مالیې سره|با مالیه
Template|قالب|قالب
Template lines|د قالب قلمونه|اقلام قالب
Template must be balanced and non-zero|قالب باید متوازن وي او صفر نه وي|قالب باید متوازن و غیرصفر باشد
Template removed|قالب لرې شو|قالب حذف شد
Template that will generate balanced journal entries on schedule|هغه قالب چې د مهالوېش له مخې متوازن ورځني ثبتونه جوړوي|قالبی که طبق تقسیم اوقات ثبت‌های متوازن روزنامچه ایجاد می‌کند
Templates|قالبونه|قالب‌ها
Templates that auto-generate journal entries on schedule|هغه قالبونه چې د مهالوېش له مخې پخپله ورځني ثبتونه جوړوي|قالب‌هایی که طبق تقسیم اوقات خودکار ثبت روزنامچه ایجاد می‌کند
Terms of Service|د خدمت شرطونه|شرایط خدمات
Text|متن|متن
The Report Designer is available to owners and administrators only.|د راپور ډیزاینر یوازې مالکانو او مدیرانو ته شته.|طراح راپور فقط برای مالکان و مدیران است.
The page you're looking for doesn't exist or has been moved.|هغه پاڼه چې تاسو یې لټوئ نشته یا بل ځای ته وړل شوې.|صفحه‌ای که جستجو می‌کنید وجود ندارد یا جابه‌جا شده است.
This administration surface does not exist.|دا اداري برخه نشته.|این بخش اداری وجود ندارد.
This category is managed inside a certified module. Open it to edit or review.|دا کټګوري په خپل ماډیول کې اداره کېږي. د سمون یا کتنې لپاره یې پرانیزئ.|این کتگوری در ماډیول خودش اداره می‌شود. برای ویرایش یا بازبینی آن را باز کنید.
This does not bypass eKhata's permissions or row-level security policies.|دا د eKhata اجازې او امنیتي قواعد نه ماتوي.|این کار مجوزها و قواعد امنیتی eKhata را دور نمی‌زند.
This is the category's base unit|دا د کټګورۍ اساسي واحد دی|این واحد پایهٔ کتگوری است
This lets|دا اجازه ورکوي|این اجازه می‌دهد
This page didn't load|دا پاڼه پرانیستل نه شوه|این صفحه بارگذاری نشد
This treasury account is not linked to a GL account — GL side reads zero.|دا د خزانې حساب له لوی دفتر حساب سره نه دی تړل شوی — د لوی دفتر اړخ صفر ښيي.|این حساب خزانه به حساب دفتر کل وصل نیست — طرف دفتر کل صفر نشان می‌دهد.
Threshold|حد|حد
Thumbnail URL|د کوچني انځور لینک|لینک تصویر کوچک
Tier|درجه|درجه
Tier / volume|درجه / حجم|درجه / حجم
Time Zone|وخت‌سیمه|منطقهٔ زمانی
Time-based|د وخت پر بنسټ|بر اساس زمان
Timeline|مهال‌کرښه|خط زمانی
Tip: use the|لارښوونه: وکاروئ|نکته: استفاده کنید از
Title and message are required.|سرلیک او پیغام اړین دي.|عنوان و پیام ضروری است.
To Account|حساب ته|به حساب
To account|حساب ته|به حساب
Toggle sidebar|اړخ مینو پرانیستل/تړل|باز/بسته کردن منوی کناری
Too many attempts|ډېرې هڅې وشوې|تلاش‌های بیش از حد
Top 10 Customers|غوره ۱۰ مشتریان|۱۰ مشتری برتر
Top 10 Expenses|لوی ۱۰ مصارف|۱۰ مصرف بزرگ
Top 10 Products|غوره ۱۰ اجناس|۱۰ جنس برتر
Top 10 Suppliers|غوره ۱۰ عرضه کوونکي|۱۰ تهیه‌کنندهٔ برتر
Top Customers|غوره مشتریان|مشتریان برتر
Top Movers|ډېر خوځېدونکي توکي|اقلام پرتحرک
Top Products|غوره اجناس|اجناس برتر
Top Suppliers|غوره عرضه کوونکي|تهیه‌کنندگان برتر
Top navigation|پورتنۍ مینو|منوی بالا
Total Actual|ټول واقعي|مجموع واقعی
Total Budget|ټوله بودیجه|مجموع بودجه
Total Credit Limit|د پور ټول حد|مجموع حد قرض
Total Expenses|ټول مصارف|مجموع مصارف
Total Partners|ټول شریکان|مجموع طرف‌های معامله
Total Quantity|ټول مقدار|مجموع مقدار
Total Revenue|ټول عاید|مجموع عواید
Total closing across accounts:|د ټولو حسابونو وروستی بیلانس:|مجموع بیلانس اختتامیهٔ حساب‌ها:
Total open|ټول خلاص|مجموع باز
Total value|ټول ارزښت|ارزش مجموعی
Track how posted actuals track against your scenario forecasts|وګورئ چې ثبت شوي واقعي ارقام ستاسو له وړاندوینو سره څنګه برابر دي|ببینید ارقام واقعی ثبت‌شده با پیش‌بینی‌های شما چگونه مطابقت دارد
Trade Management|د سوداګرۍ مدیریت|مدیریت تجارت
Transaction|معامله|معامله
Treasury Accounts|د خزانې حسابونه|حساب‌های خزانه
Treasury Register|د خزانې دفتر|دفتر خزانه
Treasury inflow, outflow, and net movement|د خزانې راتلونکې، وتونکې پیسې او خالص حرکت|ورود، خروج و حرکت خالص خزانه
Trend comparison|د بهیر پرتله|مقایسهٔ روند
Trends, top movers, and drill-through by dimension|بهیرونه، ډېر خوځېدونکي توکي او تفصیل|روندها، اقلام پرتحرک و تفصیل
Trigger rollback|شاته تګ پیل کړئ|شروع برگشت
Triggered|فعال شوی|فعال‌شده
Trusted Devices|باوري وسیلې|دستگاه‌های مورد اعتماد
Txn count|د معاملو شمېر|تعداد معاملات
Txns|معاملې|معاملات
Typography & paper|لیکبڼه او کاغذ|فونت و کاغذ
Unable to load section|برخه پرانیستل نه شوه|بخش بارگذاری نشد
Under Review|تر بیاکتنې لاندې|تحت بازبینی
Unfavorable|نامساعد|نامساعد
Unified visibility across offline, sync, backup, files, security, license and devices.|د آفلاین، همغږۍ، بک‌اپ، فایلونو، امنیت، جواز او وسیلو ګډه لیدنه.|نمای یک‌جا از آفلاین، همگام‌سازی، پشتیبان، فایل‌ها، امنیت، جواز و دستگاه‌ها.
Unique per company|په هر شرکت کې یوازینی|یکتا در هر شرکت
Unit of Measure|د اندازه کولو واحد|واحد اندازه‌گیری
Unknown category|نامعلومه کټګوري|کتگوری نامعلوم
Unknown error|نامعلومه تېروتنه|خطای نامعلوم
Usage|کارونه|استفاده
Used|کارول شوی|استفاده‌شده
Used as narration on generated entries|په جوړو شوو ثبتونو کې د تشریح په توګه کارېږي|به‌حیث شرح در ثبت‌های ایجادشده استفاده می‌شود
User Management|د کاروونکو مدیریت|مدیریت کاربران
VAT / GST / Sales / Purchase tax rates. Inclusive or exclusive.|د پلور او پېرود د مالیې نرخونه؛ په قیمت کې شامل یا جلا.|نرخ‌های مالیهٔ فروش و خرید؛ شامل قیمت یا جداگانه.
Valid|سم|معتبر
Validate now|اوس یې وګورئ|اکنون بررسی کنید
Valuation & Behavior|ارزښت ټاکل او چلند|ارزش‌گذاری و رفتار
Valuation Method|د ارزښت ټاکلو طریقه|روش ارزش‌گذاری
Value (% or amount)|ارزښت (٪ یا مبلغ)|مقدار (٪ یا مبلغ)
Variance %|توپیر ٪|تفاوت ٪
Variance:|توپیر:|تفاوت:
Variant Name|د ډول نوم|نام نوع
Verification base URL (optional)|د تایید لینک (اختیاري)|لینک تأیید (اختیاری)
Verification failed. Try again.|تایید ناکام شو. بیا هڅه وکړئ.|تأیید ناکام شد. دوباره کوشش کنید.
Verification providers|د تایید خدمتونه|خدمات تأیید
View entry|ثبت کتل|مشاهدهٔ ثبت
Visible to users|کاروونکو ته ښکاري|برای کاربران قابل دید
Void|باطلول|باطل کردن
Voided|باطل شوی|باطل‌شده
Wallet|بټوه|کیف پول
Warehouse-specific|د ګدام ځانګړی|مخصوص گدام
Warning|خبرداری|هشدار
Warnings|خبرداري|هشدارها
Warranty|ګرنټي|گرنتی
Warranty Until|ګرنټي تر|گرنتی تا
Watermark & QR|واټرمارک او QR|واترمارک و QR
Watermark text|د واټرمارک متن|متن واترمارک
We support Afghanistan, Pakistan, India and the UAE.|موږ افغانستان، پاکستان، هند او متحده عربي امارات ملاتړ کوو.|ما افغانستان، پاکستان، هند و امارات متحدهٔ عربی را پشتیبانی می‌کنیم.
We'll set up your chart of accounts, fiscal year, and base currency.|موږ به ستاسو د حسابونو چارټ، مالي کال او بنسټیز اسعار تنظیم کړو.|ما چارت حسابات، سال مالی و اسعار پایهٔ شما را تنظیم می‌کنیم.
Web-push channel for the enterprise mobile companion apps.|د موبایل اپونو لپاره د خبرتیاوو لار.|راه اعلان برای برنامه‌های موبایل.
Weighted Average|وزني اوسط|اوسط وزنی
Weighted Average Cost|وزني اوسط قیمت|قیمت اوسط وزنی
Welcome back.|بېرته ښه راغلاست.|خوش آمدید.
Which events to capture, how long to retain them, and who may export.|کومې پېښې ثبت شي، څومره وساتل شي او څوک یې صادرولی شي.|کدام رویدادها ثبت شود، چه مدت نگهداری شود و چه کسی صادر کرده می‌تواند.
Why archive?|ولې ارشیف شي؟|چرا آرشیف شود؟
Width|پلنوالی|عرض
Withholding|موضوعي مالیه|مالیهٔ موضوعی
Word (.docx)|Word (.docx)|Word (.docx)
Workflow|کاري بهیر|روند کاری
Workflow definitions|د کاري بهیر تعریفونه|تعاریف روند کاری
Workflows|کاري بهیرونه|روندهای کاری
Working Capital|کاري پانګه|سرمایهٔ در گردش
Yearly|کلنی|سالانه
You are offline — reconnect to synchronize.|تاسو آفلاین یاست — د همغږۍ لپاره بیا وصل شئ.|شما آفلاین هستید — برای همگام‌سازی دوباره وصل شوید.
You do not have permission to create journal entries.|تاسو د ورځني ثبت جوړولو اجازه نه لرئ.|شما اجازهٔ ایجاد ثبت روزنامچه را ندارید.
You do not have permission to create recurring schedules.|تاسو د تکراري مهالوېش جوړولو اجازه نه لرئ.|شما اجازهٔ ایجاد تقسیم اوقات تکراری را ندارید.
You're all caught up.|هر څه مو کتلي دي.|همه چیز را دیده‌اید.
Your Role|ستاسو دنده|نقش شما
Your password has been updated. Redirecting you to sign in…|ستاسو پټنوم تازه شو. ننوتلو ته مو لېږو…|رمز عبور شما تغییر کرد. به صفحهٔ ورود می‌روید…
Your saved report templates and favorites|ستاسو خوندي شوي د راپور قالبونه او خوښ شوي|قالب‌های راپور ذخیره‌شده و موارد دلخواه شما
Sales Returns & Discounts|د پلور بېرته ستنېدنې او تخفیفونه|برگشتی‌ها و تخفیف‌های فروش
Total Liabilities & Equity|ټول پورونه او د مالک حق|مجموع بدهی‌ها و حقوق مالکین
Balanced|متوازن|متوازن
Out of balance|نامتوازن|نامتوازن
Current earnings (not yet closed)|د روانې دورې ګټه (لا نه ده تړل شوې)|مفاد دورهٔ جاری (هنوز بسته نشده)
Profit for the period (not yet closed)|د دورې ګټه (لا نه ده تړل شوې)|مفاد دوره (هنوز بسته نشده)
up|پورته|بالا
down|ښکته|پایین
`;

export type Lang = "en" | "ps" | "fa";
export const DICT: Record<"ps" | "fa", Map<string, string>> = { ps: new Map(), fa: new Map() };
for (const line of RAW.split("\n")) {
  const [en, ps, fa] = line.split("|");
  if (!en || !ps || !fa) continue;
  DICT.ps.set(en.trim(), ps.trim());
  DICT.fa.set(en.trim(), fa.trim());
}

/**
 * Messages built at runtime. "{}" stands for a number or name; "{1}", "{2}"
 * reorder them. Checked only when no exact entry matches.
 */
const RAW_PATTERNS = `
Enter the {}-digit code|{} رقمي کوډ ولیکئ|کود {} رقمی را وارد کنید
· expires in {} min|· په {} دقیقو کې پای ته رسېږي|· در {} دقیقه ختم می‌شود
Treasury — {} register|خزانه — د {} ثبت کتاب|خزانه — دفتر ثبت {}
Connect {} to eKhata|{} له eKhata سره ونښلوئ|{} را به eKhata وصل کنید
No outstanding customer invoices for this partner.|د دې مشتري لپاره ناتادیه شوي بلونه نشته.|برای این مشتری بل پرداخت‌ناشده وجود ندارد.
No outstanding supplier invoices for this partner.|د دې عرضه کوونکي لپاره ناتادیه شوي بلونه نشته.|برای این عرضه‌کننده بل پرداخت‌ناشده وجود ندارد.
Receivables Aging|د طلباتو عمر|عمر طلبات
Payables Aging|د پورونو عمر|عمر دیون
Allocations ({}) exceed transaction amount ({})|تخصیصونه ({}) د معاملې له مبلغ ({}) څخه ډېر دي|تخصیص‌ها ({}) از مبلغ معامله ({}) بیشتر است
Approval {}|تایید {}|تایید {}
As of {}|تر {} نېټې|تا تاریخ {}
Backup created — {}|بک‌اپ جوړ شو — {}|بک‌اپ ایجاد شد — {}
Backup {} deleted|بک‌اپ {} ړنګ شو|بک‌اپ {} حذف شد
Backup {} failed integrity check|د بک‌اپ {} د روغتیا کتنه ناکامه شوه|بررسی صحت بک‌اپ {} ناکام شد
Backup {} verified|بک‌اپ {} تایید شو|بک‌اپ {} تایید شد
Cannot delete a {} entry. Reverse it instead.|د {} ثبت نه شي ړنګېدای. پر ځای یې معکوس ثبت وکړئ.|ثبت {} حذف شده نمی‌تواند. به جای آن ثبت معکوس کنید.
Cannot edit a {} entry|د {} ثبت نه شي سمېدای|ثبت {} ویرایش شده نمی‌تواند
Cannot edit {} schedule|{} مهالوېش نه شي سمېدای|تقسیم اوقات {} ویرایش شده نمی‌تواند
Configure posting rule {} (accounts + active) before posting|له ثبت مخکې د ثبت قاعده {} (حسابونه + فعاله) تنظیم کړئ|پیش از ثبت، قاعدهٔ ثبت {} (حساب‌ها + فعال) را تنظیم کنید
Conflict resolved ({})|ټکر حل شو ({})|تعارض حل شد ({})
Created {}|{} جوړ شو|{} ایجاد شد
Current assets do not cover current liabilities (ratio {}).|جاري شتمنۍ جاري پورونه نه پوښي (نسبت {}).|دارایی‌های جاری بدهی‌های جاری را پوشش نمی‌دهد (نسبت {}).
Edit {}|{} سمول|ویرایش {}
Export failed: {}|صادرول ناکام شول: {}|صادر کردن ناکام شد: {}
Forbidden: requires one of {}|اجازه نشته: له دې دندو یوه پکار ده: {}|اجازه نیست: یکی از این نقش‌ها لازم است: {}
Generated journal {}|ورځنی ثبت {} جوړ شو|ثبت روزنامچه {} ایجاد شد
Generated {} journal(s)|{} ورځني ثبتونه جوړ شول|{} ثبت روزنامچه ایجاد شد
Generated: {}|جوړ شو: {}|ایجاد شد: {}
Gross margin moved {} by {} percentage points.|د ناخالصې ګټې حاشیه {2} سلنه ټکي {1} ولاړه.|حاشیهٔ مفاد ناخالص {2} واحد فیصد {1} رفت.
Net margin moved {} by {} percentage points.|د خالصې ګټې حاشیه {2} سلنه ټکي {1} ولاړه.|حاشیهٔ مفاد خالص {2} واحد فیصد {1} رفت.
Imported {}, failed {}|{} وارد شول، {} ناکام شول|{} وارد شد، {} ناکام شد
Index rebuilt — {}/{} healthy|فهرست بیا جوړ شو — {}/{} روغ|فهرست دوباره ساخته شد — {}/{} سالم
Mobile code could not be sent: {}. The company owner must connect SMS delivery in Auth settings.|د موبایل کوډ ونه لېږل شو: {}. د شرکت مالک باید د پیغام (SMS) لېږل وصل کړي.|کود موبایل فرستاده نشد: {}. مالک شرکت باید ارسال پیامک (SMS) را وصل کند.
More in {}|په {} کې نور|بیشتر در {}
Net margin is {}% for the period.|په دې دوره کې د خالصې ګټې حاشیه {}٪ ده.|حاشیهٔ مفاد خالص در این دوره {}٪ است.
No settings category named "{}".|د «{}» په نوم د تنظیماتو کټګوري نشته.|کتگوری تنظیمات به نام «{}» وجود ندارد.
Notifications ({} unread)|خبرتیاوې ({} نالوستي)|اعلان‌ها ({} خوانده‌نشده)
Operating expenses increased by {} versus the previous period.|عملیاتي لګښتونه د تېرې دورې په پرتله {} زیات شول.|مصارف عملیاتی نسبت به دورهٔ قبل {} افزایش یافت.
Posted {}|{} ثبت شو|{} ثبت شد
Posting rule {} is missing accounts|د ثبت قاعده {} حسابونه نه لري|قاعدهٔ ثبت {} حساب ندارد
Posting rule {} is missing or inactive. Configure it under Accounting → Posting Rules.|د ثبت قاعده {} نشته یا غیر فعاله ده. په محاسبه ← د ثبت قاعدې کې یې تنظیم کړئ.|قاعدهٔ ثبت {} موجود نیست یا غیرفعال است. آن را در حسابداری ← قواعد ثبت تنظیم کنید.
Posting rule {} is not available|د ثبت قاعده {} نشته|قاعدهٔ ثبت {} موجود نیست
Posting rule {} needs a debit and credit GL account (or link a GL account to the treasury account).|د ثبت قاعده {} د ډبیټ او کریډیټ حساب ته اړتیا لري (یا د خزانې حساب له دفتر کل حساب سره وتړئ).|قاعدهٔ ثبت {} به حساب دبت و کریدت نیاز دارد (یا حساب خزانه را به حساب دفتر کل وصل کنید).
Recovery link sent to {}|د بیا رغونې لینک {} ته ولېږل شو|لینک بازیابی به {} فرستاده شد
Repaired local storage — {} corrupt backup(s) removed|ځايي زېرمه ورغول شوه — {} خراب بک‌اپونه لرې شول|حافظهٔ محلی ترمیم شد — {} بک‌اپ خراب حذف شد
Resolve {}|{} حل کړئ|حل {}
Restore failed for {} — {}|د {} بیا رغول ناکام شول — {}|بازیابی {} ناکام شد — {}
Retry {}|{} بیا هڅه|تلاش دوباره {}
Revenue decreased by {} versus the previous period.|عاید د تېرې دورې په پرتله {} کم شو.|عاید نسبت به دورهٔ قبل {} کاهش یافت.
Revenue increased by {} versus the previous period.|عاید د تېرې دورې په پرتله {} زیات شو.|عاید نسبت به دورهٔ قبل {} افزایش یافت.
Scan complete: {} new alert(s)|کتنه بشپړه شوه: {} نوي خبرداري|بررسی تکمیل شد: {} هشدار جدید
Schedule {}|مهالوېش {}|تقسیم اوقات {}
Total {}|ټول {}|مجموع {}
Unknown doc type {}|ناپېژندل شوی د سند ډول {}|نوع سند ناشناخته {}
Unpin {}|{} له سنجاق لرې کړئ|برداشتن سنجاق {}
View {}|{} کتل|دیدن {}
{} Settings|د {} تنظیمات|تنظیمات {}
{} alerts generated|{} خبرداري جوړ شول|{} هشدار ایجاد شد
{} awaits approval|{} تایید ته انتظار دی|{} منتظر تایید است
{} cannot be posted to accounting|{} محاسبې ته نه شي ثبتېدای|{} در حسابداری ثبت شده نمی‌تواند
{} configured|{} تنظیم شوي|{} تنظیم شده
{} entries|{} ثبتونه|{} ثبت
{} exported|{} صادر شو|{} صادر شد
{} has no stock posting|{} د گدام ثبت نه لري|{} ثبت گدام ندارد
{} is required|{} اړین دی|{} الزامی است
{} of {} entries · captured on this device|له {2} څخه {1} ثبتونه · په دې وسیله خوندي شوي|{1} از {2} ثبت · در این دستگاه ذخیره شده
{} pending|{} پاتې|{} در انتظار
{} record(s) requeued|{} ریکارډونه بیا کتار ته شول|{} ریکارد دوباره در صف قرار گرفت
{} recorded|{} ثبت شو|{} ثبت شد
`;

export interface Pattern { re: RegExp; ps: string; fa: string }
export const PATTERNS: Pattern[] = [];
for (const line of RAW_PATTERNS.split("\n")) {
  const [en, ps, fa] = line.split("|");
  if (!en || !ps || !fa) continue;
  const source = en.trim().split("{}").map((part) => part.replace(/[.*+?^$()[\]\\|]/g, "\\$&")).join("(.+?)");
  PATTERNS.push({ re: new RegExp(`^${source}$`), ps: ps.trim(), fa: fa.trim() });
}
// Most specific (longest) pattern first.
PATTERNS.sort((a, b) => b.re.source.length - a.re.source.length);
