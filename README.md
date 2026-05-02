# Smart Portfolio & Market Intelligence Dashboard

## บทนำ
ระบบจัดการพอร์ตการลงทุนอัจฉริยะที่ออกแบบมาสำหรับนักลงทุนรายย่อย (Retail Investors) ในประเทศไทยโดยเฉพาะ ระบบนี้ผสานรวมเครื่องมือจัดการพอร์ตแบบ FIFO (First-In, First-Out), การวิเคราะห์หุ้นด้วยปัญญาประดิษฐ์ (Typhoon AI) ที่ตอบกลับเป็นภาษาไทย, และการแสดงข้อมูลตลาดแบบ Real-time จากหลายแหล่ง

## เทคโนโลยีที่ใช้
- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript (Strict Mode)
- **Styling:** Tailwind CSS v4 + Shadcn/ui
- **Database / Auth:** Supabase (PostgreSQL 15)
- **State Management:** Zustand, TanStack Query v5
- **Calculations:** decimal.js (ป้องกันปัญหา Floating-point ในการเงิน)
- **APIs:** 
  - Polygon.io (ราคา, OHLCV)
  - Financial Modeling Prep [FMP] (งบการเงิน, หุ้นผู้บริหาร)
  - AlphaVantage (ข่าว, Technical Indicators)
  - Typhoon AI (การวิเคราะห์ด้วยภาษาไทย)

## วิธีการติดตั้ง

1. ติดตั้ง Dependencies:
   ```bash
   npm install
   ```

2. คัดลอกและตั้งค่า Environment Variables:
   ```bash
   cp .env.local.example .env.local
   ```
   จากนั้นแก้ไขไฟล์ `.env.local` ให้ใส่ API Keys ของคุณ

3. ตั้งค่าฐานข้อมูล Supabase:
   ไปที่ Supabase SQL Editor และรันสคริปต์ใน `supabase/migrations/001_initial_schema.sql`

4. รันระบบสำหรับการพัฒนา:
   ```bash
   npm run dev
   ```

## ฟีเจอร์หลัก
1. **FIFO P&L Engine:** คำนวณกำไร/ขาดทุนแบบเรียลไทม์ตามมาตรฐานบัญชีด้วยการจับคู่ซื้อขายแบบเข้าก่อนออกก่อน
2. **Thai AI Analysis:** ใช้โมเดล Typhoon LLM วิเคราะห์งบการเงินและกราฟเพื่อสรุปข้อแนะนำเป็นภาษาไทย
3. **Traffic Light Health Check:** วิเคราะห์สถานะหุ้นแบบง่ายด้วยสี (เขียว-เหลือง-แดง) พร้อมคำอธิบายภาษาไทย
4. **Reinvestment Algorithm:** ตรวจจับหุ้นในพอร์ตที่กำไรเกินเป้า และแนะนำการเคลื่อนย้ายเงินทุนไปยังหุ้นที่มีศักยภาพ (โดยใช้ Watchlist)

## ความปลอดภัย
- ซ่อน API Keys ภายนอกทั้งหมดจาก Client
- มีการใช้ Zod ตรวจสอบ Environment Variables ก่อนเริ่มระบบ
- ใช้งาน RLS (Row Level Security) บน Supabase เพื่อรักษาความปลอดภัยข้อมูลผู้ใช้แต่ละคน
