# 🪙 Ortho (অর্থ) — Minimalist Personal Finance Management App

"Ortho" (অর্থ) হলো একটি অত্যন্ত ছিমছাম (Minimalist), আধুনিক ও সহজে বোধগম্য ব্যক্তিগত অর্থ ব্যবস্থাপনা ওয়েব অ্যাপ্লিকেশন। অ্যাপটিতে অপ্রয়োজনীয় কোনো ভারী বা জাঁকজমকপূর্ণ গ্রাফিক্স নেই, এবং ফিন্যান্সের সাথে সামঞ্জস্যপূর্ণ **60:30:10 কালার রেশিও** অনুসরণ করে তৈরি করা হয়েছে।

---

## ✨ প্রধান বৈশিষ্ট্যসমূহ (Key Features)

1. **🎨 60:30:10 Minimal Design Palette:**
   - **60% (Canvas):** ডিপ অবসিলিয়ান ক্যানভাস (`#0D1117`)
   - **30% (Cards & Surface):** স্লেট সারফেস (`#161B22`) ও সাবটল বর্ডার (`#21262D`)
   - **10% (Accent):** অ্যাকশন ও গ্রোথের জন্য এমারেল্ড গ্রিন (`#10B981`) এবং প্রিসিশন ডায়াল পয়েন্টারের জন্য ভাইব্রেন্ট অ্যাম্বার/ট্যাঞ্জেরিন (`#F97316`)
   - কোনো ভারী ডেকোরেশন ছাড়া পরিচ্ছন্ন **Lucide Minimal 1.5px Icons**।

2. **🎛️ সিগনেচার "TK Meter" (Horizontal Slider Ribbon):**
   - স্ক্রিনশটের মতো হরিজন্টাল টেপ-মেজার রুলার মিটার।
   - ড্র্যাগ/স্লাইড করলে মসৃণভাবে টাকার পরিমাণ বাড়ে/কমে।
   - বড় সংখ্যার উপর ট্যাপ করে সরাসরি কীবোর্ড দিয়ে ম্যানুয়ালি এন্ট্রি দেওয়ার সুবিধা।
   - ক্যাটাগরি নির্বাচন করে এক ক্লিকে "Spend ৳" রেকর্ড সংরক্ষণ।

3. **🔐 ক্রেডেনশিয়াল-বেসড অটো রোল ডিটেকশন ও রিডাইরেক্ট:**
   - কোনো ম্যানুয়াল সুইচার ছাড়াই স্বয়ংক্রিয়ভাবে ব্যবহারকারীর ধরন শনাক্তকরণ:
     - **Superadmin:** সরাসরি `/admin` পোর্টালে রিডাইরেক্ট।
     - **User:** সরাসরি `/dashboard` পোর্টালে রিডাইরেক্ট।
   - নতুন সাইন-আপ করার সাথে সাথেই অটো সাইন-ইন হয়ে ড্যাশবোর্ডে প্রবেশ।

4. **📱 ফ্লোটিং বটম নেভিগেশন (৫টি কুইক অ্যাক্সেস অপশন):**
   - 🏠 **ড্যাশবোর্ড (Dashboard):** আয়-ব্যয় সামারি, বাজেট অবশিষ্ট, ও সাম্প্রতিক লেনদেন।
   - 📊 **অ্যানালিটিক্স (Analytics):** ইনকাম বনাম এক্সপেন্স বার ও ক্যাটাগরি অনুযায়ী খরচের অনুপাত।
   - ➕ **কুইক স্পেন্ড (Quick Spend):** এক ট্যাপে টিকে মিটার ডায়াল ওপেন।
   - 📜 **হিস্টোরি (History):** চলতি মাসের সমস্ত খরচ, আয় ও বিনিয়োগের স্টেটমেন্ট। যে কোনো এন্ট্রিতে ক্লিক করলেই ডিটেইলস দেখা এবং **Edit / Delete** করার সুবিধা।
   - 👤 **প্রোফাইল (Profile & Preferences):** ফার-রাইটে প্রোফাইল তথ্য, বাজেট টার্গেট সেটিং, লগআউট ও হোমস্ক্রিন উইজেট গাইড।

5. **📅 লেফট সাইডবারে ক্যালেন্ডার ভিউ (Date-wise History & Add/Edit):**
   - সাইডবারে ইন্টারেক্টিভ ক্যালেন্ডার।
   - যেকোনো নির্দিষ্ট তারিখে ক্লিক করলে সেই দিনের খরচ/আয়ের তালিকা চলে আসবে।
   - সেখান থেকে পূর্বের রেকর্ড এডিট করা যাবে অথবা **সেই নির্দিষ্ট তারিখের জন্যই সরাসরি নতুন খরচ অ্যাড** করা যাবে।

6. **📈 লেফট সাইডবারে স্টক মার্কেট হাব (Live Stock Hub):**
   - রিয়েল-টাইম স্টক প্রাইস আপডেট ও সার্চ বার।
   - **World Stocks Tab:** Apple (AAPL), Google (GOOGL), Nvidia (NVDA), Tesla (TSLA), S&P 500 ইত্যাদি।
   - **Bangladesh Stocks Tab:** ঢাকা স্টক এক্সচেঞ্জের (DSE) শীর্ষ শেয়ার যেমন GP, BATBC, SQURPHARMA, BRACBANK, BEXIMCO ইত্যাদি।

7. **🏷️ ক্যাটাগরি ও সোর্স ম্যানেজমেন্ট:**
   - আয়ের উৎস (Salary, Freelancing ইত্যাদি) ও খরচের ক্যাটাগরি Add, Edit এবং Delete করার সুবিধা।

8. **🤖 "AI Insights" (অর্থ এআই — Powered by Gemini):**
   - ব্যবহারকারীর খরচের ট্রেন্ড ও আয়ের ভারসাম্য বিশ্লেষণ করে বাংলা ও ইংরেজিতে স্মার্ট সঞ্চয় টিপস এবং সম্ভাব্য সেভিংস অ্যামাউন্ট প্রদান করে।

9. **💼 পার্টনার ব্যাংক ইনভেস্টমেন্ট ও অ্যাফিলিয়েট হাব:**
   - ব্র্যাক ব্যাংক, সিটি ব্যাংক ইসলামিক, আইডিএলসি ও ইবিএল-এর মতো সেরা ব্যাংকের ডিপিএস, এফডিআর ও মিউচুয়াল ফান্ড অফার।
   - অ্যাফিলিয়েট লিংক ট্র্যাকিং ও ক্লিক রিডাইরেকশন।

10. **👑 সুপারঅ্যাডমিন ড্যাশবোর্ড (`/admin`):**
    - মোট ইউজার, মোট লেনদেন ভলিউম, এবং অ্যাফিলিয়েট ক্লিক ট্র্যাকিং রিপোর্ট।
    - ইউজার ম্যানেজমেন্ট টেবিল (ইউজার রোল পরিবর্তন, সাসপেন্ড/আনসাসপেন্ড ও ডিলিট)।
    - নতুন ব্যাংক অফার যুক্ত ও কন্ট্রোল করার সুবিধা।

11. **📲 ডিভাইস হোমস্ক্রিন উইজেট ও PWA:**
    - প্রোগ্রেসিভ ওয়েব অ্যাপ (PWA) স্ট্যান্ডার্ড—হোমস্ক্রিনে যুক্ত করে শর্টকাট থেকে দ্রুত স্পেন্ড মিটার চালু করার সুবিধা।

---

## 🚀 কিভাবে চালাবেন (Quick Start)

### ১. ডিপেন্ডেন্সি ইন্সটল ও ডেভেলপমেন্ট সার্ভার চালু:
```bash
npm run dev
```
এরপর ব্রাউজারে `http://localhost:3000` এ যান।

### ২. প্রোডাকশন বিল্ড:
```bash
npm run build
npm run start
```

---

## 🔑 টেস্ট ও ডেমো ক্রেডেনশিয়ালস

লগইন পেজে ওয়ান-ক্লিক ডেমো লগইন বাটন দেওয়া আছে, অথবা নিচের তথ্য দিয়ে লগইন করতে পারেন:

| ব্যবহারকারীর ধরন | ইমেইল | পাসওয়ার্ড | রোল |
| :--- | :--- | :--- | :--- |
| **সাধারণ ইউজার (User)** | `user@ortho.app` | `user123` | `USER` $\rightarrow$ অটো `/dashboard` |
| **সুপারঅ্যাডমিন (Admin)** | `admin@ortho.app` | `admin123` | `SUPERADMIN` $\rightarrow$ অটো `/admin` |

---

## 📁 প্রজেক্ট স্ট্রাকচার

```
src/
├── app/
│   ├── page.tsx               # Auth (Login/Signup with role auto-detection)
│   ├── dashboard/page.tsx      # Main User Dashboard + TkMeter + AI Insights
│   ├── history/page.tsx        # This Month's Transactions + Edit/Delete Modal
│   ├── analytics/page.tsx      # Charts & Cashflow Breakdown
│   ├── invest/page.tsx         # Partner Bank Investment Affiliate Hub
│   ├── profile/page.tsx        # Profile, Budget Target & Widget Guide
│   ├── admin/page.tsx          # Superadmin Hub (Users, Stats, Bank Offers)
│   ├── layout.tsx              # Root Layout + Metadata + PWA Manifest
│   ├── globals.css             # Tailwind + 60:30:10 Design Tokens
│   └── api/
│       ├── auth/               # Login, Register (auto-login), Me, Logout
│       ├── transactions/       # Day/Month filtered CRUD for Transactions
│       ├── categories/         # Category CRUD
│       ├── sources/            # Income Source CRUD
│       ├── stocks/             # Live World & Bangladesh DSE feed with search
│       ├── investments/        # Bank offers & click tracking
│       ├── admin/              # Superadmin users & stats
│       └── ai-insights/        # Gemini API powered smart financial advisor
├── components/
│   ├── TkMeter.tsx             # Signature Horizontal Ribbon Slider (Tape Measure)
│   ├── FloatingBottomNav.tsx   # 5-Pill Minimalist Glass Dock
│   ├── LeftSidebar.tsx         # Calendar (Date History/Add/Edit), Stock Hub, CRUD
│   └── AppLayout.tsx           # Responsive Unified Wrapper
├── lib/
│   ├── auth.ts                 # JWT, bcrypt & session helpers
│   ├── db.ts                   # Persistent local JSON data layer & seed
│   └── types.ts                # TypeScript interfaces
public/
├── manifest.json               # PWA homescreen widget shortcuts
└── icon.svg                    # Minimalist Ortho Brand Icon
```

