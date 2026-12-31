# anti.md — กฎพื้นฐานและมาตรฐานกลางโปรเจกต์ IRiskPad

เอกสารนี้กำหนดกฎพื้นฐาน มาตรฐานการออกแบบ โครงสร้างข้อมูล ความปลอดภัย และแนวทางการพัฒนาสำหรับโปรเจกต์ **IRiskPad** เพื่อให้การพัฒนาต่อยอดทุกขั้นตอนใน [iriskpad_step_1_8.md](file:///c:/Users/User/Desktop/IRIS/iriskpad_step_1_8.md) เป็นไปในทิศทางเดียวกันและไม่ทำลายความสามารถเดิม

---

## 1. ภาพรวมโปรเจกต์และสถาปัตยกรรม (Project Overview & Architecture)

- **ชื่อระบบ**: `IRiskPad` — พื้นที่ระดมสมองและจัดการไอเดีย สไตล์ Notion (Document Block Editor) ผสานกับบอร์ดไอเดียแบบ Kanban (`Notice Board`)
- **ไฟล์หลักในระบบ**:
  - `iriskpad.html`: ไฟล์แอปพลิเคชันหลัก (ในขั้นที่ 8 ให้จัดเตรียม/ตรวจความพร้อมเป็น `index.html` สำหรับอัปโหลดใช้งานจริง)
  - `iriskpad_step_1_8.md`: แผนพัฒนาต่อยอดแบบทีละขั้น (Step 1–8)
  - `anti.md`: เอกสารกฎพื้นฐานฉบับนี้
- **Tech Stack**:
  - **Single-file Static Web App** (HTML5 + Vanilla JavaScript + Tailwind CSS CDN + Lucide Icons CDN)
  - **Typography**: Google Fonts `Noto Sans Thai` และ `Inter`
  - **No Build Step**: ทำงานได้ทันทีเมื่อเปิดไฟล์หรือโฮสต์แบบ Static (ห้ามเพิ่ม bundler, Node build step หรือ framework ซับซ้อน เว้นแต่ผู้ใช้สั่งเปลี่ยนโดยตรง)
- **เป้าหมายการ Deploy**: Cloudflare Pages (Static hosting)

---

## 2. กฎด้านแบรนด์และ UI/UX (Design System & Visual Rules)

### 2.1 นโยบายห้ามใช้อีโมจิใน UI โครงสร้าง (No Structural Emoji Policy)
- **ห้ามใช้อีโมจิ** ในโครงสร้าง UI หลัก (ปุ่มเมนู, แถบนำทาง, ข้อความเริ่มต้น `createDefaultPages()`, การ์ดเทมเพลต, แจ้งเตือน) — ใช้ไอคอนจาก **Lucide Icons** (`<i data-lucide="...">`) ผ่าน `renderIcon()` และ `refreshIcons()` ด้วย `stroke-width: 1.75` เท่านั้น
- **อีโมจิในเนื้อหา (Content Emoji Picker)**: อนุญาตให้ผู้ใช้จิ้มแทรกอีโมจิลงในเนื้อหาการ์ดและบล็อกเอกสารได้ผ่านปุ่มเลือกอีโมจิ (`#emojiPickerPopover`) ส่วนค่าไอคอนในข้อมูลเก่าให้แปลงเป็น Lucide ผ่าน `sanitizeIcon()` และ `LEGACY_EMOJI_MAP` เสมอ

### 2.2 ระบบสื่อผสม (IndexedDB & URL Security)
- ไฟล์สื่อที่ผู้ใช้อัปโหลด วางจากคลิปบอร์ด (`Ctrl+V`) หรืออัดเสียงโน้ต (`MediaRecorder`) ต้องเก็บลง `IndexedDB` (`iriskpad_media_db`, store `blobs`) จำกัดขนาดไม่เกิน `25 MB` ต่อไฟล์ — ห้ามยัดไฟล์วิดีโอ/เสียง/GIF ขนาดใหญ่ลง `localStorage`
- ลิงก์สื่อภายนอกต้องตรวจผ่าน `sanitizeMediaUrl()` (อนุญาตเฉพาะ `http://` และ `https://`) และ YouTube embed ต้องตรวจ ID ด้วย `parseYouTubeId()` แล้วฝังผ่าน `https://www.youtube-nocookie.com/embed/` เท่านั้น

### 2.2 ฟอนต์ (Typography)
- บังคับใช้ฟอนต์ Sans-serif (`'Noto Sans Thai'`, `'Inter'`, `sans-serif`) ทั่วทั้งแอป ทั้งใน `tailwind.config` (`fontFamily.sans`) และ CSS global (`*`)

### 2.4 ระบบสีและโหมดมืด (Color System & Dark Mode)
- ใช้ชุดสี Notion-inspired palette (`notion.*` tokens ใน Tailwind config):
  - Light: `notion-bg` (`#FFFFFF`), `notion-sidebar` (`#F7F7F5`), `notion-hover` (`#EFEFED`), `notion-border` (`#E8E8E5`), `notion-text` (`#37352F`), `notion-muted` (`#787774`)
  - Dark: `notion-darkBg` (`#191919`), `notion-darkSidebar` (`#202020`), `notion-darkHover` (`#2C2C2C`), `notion-darkBorder` (`#2F2F2F`), `notion-darkText` (`#E6E6E4`), `notion-darkMuted` (`#9B9A97`)
- **Custom Theme Accent**: เฉดสี `indigo` (`50`–`950`) ผูกกับ CSS variables `--accent-XXX-rgb` เพื่อให้ผู้ใช้เลือกสีธีมของตัวเองได้อิสระ (`iriskpad_v1_accent`) เฉพาะเครื่องของแต่ละคน
- **PWA Offline App**: ใช้ `manifest.json`, `icon.svg`, และ `sw.js` (ข้าม `/api/` และโดเมนภายนอก) เพื่อให้ติดตั้งเป็นแอปและใช้งานออฟไลน์ได้
- สีการ์ดไอเดีย 6 โทนพาสเทล (`CARD_COLORS`): `amber`, `pink`, `blue`, `green`, `purple`, `orange` (รองรับการ normalize ค่าเก่า `'yellow'` -> `'amber'` ผ่าน `normalizeColor()`)
- **Dark Mode Parity**: ทุก UI, Modal, Dropdown, Card และ Badge ที่เพิ่มใหม่ต้องใส่คลาส `dark:...` ให้ครบถ้วนและอ่านชัดเจนทั้งในโหมดสว่างและโหมดมืด (`darkMode: 'class'`)

### 2.4 Responsive & Layout
- รองรับทั้ง Desktop และ Mobile เสมอ:
  - ใช้ `overflow-x-hidden` ป้องกันหน้าเว็บเลื่อนแนวนอนเกินจอ
  - บนมือถือ (`< md`) Sidebar ต้องพับเก็บเป็น Drawer พร้อม `#sidebarBackdrop` และปุ่มเปิด-ปิดที่กดง่าย
  - ปุ่มควบคุมบนการ์ด/บล็อก บนมือถือให้แสดงให้กดได้ทันที (`opacity-100 sm:opacity-0 sm:group-hover:opacity-100`)

### 2.5 ภาษาและคำใน UI
- ใช้ภาษาไทยเป็นหลัก (`<html lang="th">`) ให้สั้น กระชับ และสม่ำเสมอทั่วระบบ เช่น `"เอกสาร"`, `"บอร์ดไอเดีย"`, `"สร้างหน้าใหม่"`, `"บันทึกแล้ว"`, `"กำลังบันทึก..."`

### 2.6 Accessibility, Keyboard UX & In-App Notifications
- กดปุ่ม `Escape` ต้องปิด Modal, Popover และ Menu ที่เปิดอยู่ทั้งหมดได้เสมอ
- ปุ่มที่มีเฉพาะไอคอนต้องระบุทั้ง `title` และ `aria-label`
- **In-App Notifications Only**: การแจ้งเตือนทั้งหมดต้องอยู่ภายในแอป (ห้ามใช้ browser `alert()`, `confirm()`, หรือ Notification API นอกแอป):
  - ใช้ `showToast(msg, typeOrOpts)` แยก 4 ระดับ (`success`, `warning`, `error`, `info`) พร้อมปุ่ม `เลิกทำ` (Undo) สำหรับการลบบล็อก, การ์ด, และหน้า
  - ใช้ศูนย์แจ้งเตือนในแอป (`#notifCenterPopover`) เก็บประวัติล่าสุดและสลับโหมดห้ามรบกวน (`quietMode`) ได้
  - ใช้ Inline Validation (`novalidate` + `setFieldError()`) และแถบเตือนหัวข้อหน้าว่าง (`#pageTitleWarning`) แทนป๊อปอัป `required` เดิมของเบราว์เซอร์
- **Project Pinning**: โปรเจกต์รองรับ `pinned` / `pinnedAt` โดยกลุ่มที่ปักหมุดจะแสดงอยู่บนสุดของรายการโปรเจกต์เสมอ

---

## 3. กฎด้านโครงสร้างข้อมูล State และการบันทึก (State, Storage & Migration)

### 3.1 ศูนย์กลางข้อมูลและการบันทึกอัตโนมัติ
- ใช้ตัวแปร `state` กลางเป็น Single Source of Truth สำหรับหน้าปัจจุบัน สถานะธีม คำค้นหา การเรียงลำดับ และข้อมูลหน้าที่กำลังใช้งาน
- ทุกการแก้ไขข้อมูลต้องบันทึกผ่าน `scheduleSave(page)` (debounce `300ms`) พร้อมอัปเดตสถานะบนหน้าจอด้วย `setSaveStatus('saving' | 'saved')` และอัปเดต `page.updatedAt = Date.now()`

### 3.2 `localStorage` Keys
- คีย์หลักปัจจุบัน:
  - `STORAGE_KEY_PAGES = 'iriskpad_v1_pages'`
  - `STORAGE_KEY_THEME = 'iriskpad_v1_theme'`
- คีย์เดิมที่ต้องรองรับการ Migrate:
  - `LEGACY_STORAGE_KEY_PAGES = 'brainstorm_space_v1_pages'`
  - `LEGACY_STORAGE_KEY_THEME = 'brainstorm_space_v1_theme'`

### 3.3 Backward Compatibility (การรองรับข้อมูลเก่า)
- ทุกครั้งที่มีการเพิ่ม field ใหม่ในระดับ Workspace, Project, Page, Block หรือ Card ต้องอัปเดต `migratePages()` (หรือฟังก์ชัน migrate ที่เกี่ยวข้อง) เพื่อเติมค่าเริ่มต้นให้ข้อมูลเก่าโดยอัตโนมัติ ห้ามทำให้ข้อมูลเดิมของผู้ใช้เสียหายหรือโหลดไม่ขึ้น

### 3.4 ความปลอดภัยของ Storage Quota
- การอ่าน/เขียน `localStorage` ทุกจุดต้องครอบด้วย `try { ... } catch (err) { ... }` เสมอ
- หากมีการเก็บรูปภาพในเครื่อง (เช่น รูปโปรไฟล์ห้องในขั้นที่ 3) **ห้าม** เก็บไฟล์ภาพขนาดใหญ่ดิบลง `localStorage` โดยตรง ต้องย่อขนาดและบีบอัดภาพ (เช่น ใช้ Canvas resize + JPEG/WebP quality) ก่อนแปลงเป็น Base64 เพื่อป้องกัน `QuotaExceededError`

---

## 4. กฎด้านความปลอดภัยและคุณภาพโค้ด (Security & Code Quality)

### 4.1 ป้องกัน XSS (Mandatory Escaping)
- ข้อมูลที่มาจากผู้ใช้ทุกชนิด (ชื่อหน้า, ชื่อห้อง, แท็ก, เนื้อหาบล็อก, หัวข้อ/รายละเอียดการ์ด, ชื่อโปรเจกต์ ฯลฯ) เมื่อนำไป render ด้วย `innerHTML` หรือ template literal **ต้องผ่าน `escapeHtml()` ทุกครั้ง**
- ห้ามแทรก raw string จากผู้ใช้ลงใน HTML attributes หรือ DOM โดยไม่ผ่านการ escape

### 4.2 Input Validation & Sanitization
- ชื่อไอคอนทุกจุดต้องผ่าน `sanitizeIcon(val, fallback)` (อนุญาตเฉพาะ `[a-z0-9-]+` หรือค่าที่แปลงจาก `LEGACY_EMOJI_MAP`)
- สีการ์ดทุกจุดต้องผ่าน `normalizeColor(val)` เพื่อรับประกันว่าเป็นคีย์ที่มีอยู่ใน `CARD_COLORS`

### 4.3 Lucide Re-render Rule
- ทุกฟังก์ชันที่มีการอัปเดต `innerHTML` และมีแท็ก `<i data-lucide="...">` อยู่ภายใน **ต้องเรียก `refreshIcons()` ทันที** หลังอัปเดต DOM

### 4.4 Event Bubbling & Focus Safety
- ปุ่มย่อยที่อยู่ภายใน element ที่คลิกได้ (เช่น ปุ่มลบหน้าในรายการ Sidebar, ปุ่มแก้ไข/ลบ/โหวต/ย้ายคอลัมน์บนการ์ด) ต้องเรียก `e.stopPropagation()` (หรือส่ง `event`) เพื่อไม่ให้ Event ไหลไปกระตุ้น click handler ของตัวแม่
- เมื่ออัปเดต UI จากการพิมพ์แบบเรียลไทม์ ห้ามเขียนทับค่าในช่อง input ที่ผู้ใช้กำลังโฟกัสอยู่ (ตรวจสอบ `document.activeElement !== input` เสมอ)

### 4.5 การจัดระเบียบโค้ดในไฟล์เดียว (Modular Structure)
- แยกหมวดหมู่ฟังก์ชันใน `<script>` ด้วย comment header มาตรฐาน (`// ==================== SECTION NAME ====================`)
- รักษา ID ของ DOM elements และชื่อฟังก์ชันเดิมที่ทำงานอยู่แล้ว เพื่อป้องกัน Regression

### 4.6 ความปลอดภัยของระบบ AI (IRiskPad AI Studio)
- **ห้ามแชร์หรือส่งออก API Key**: ค่า `STORAGE_KEY_AI_CFG` (`iriskpad_v1_ai_cfg`) ต้องเก็บไว้เฉพาะใน `localStorage` ของเครื่องผู้ใช้เท่านั้น ห้ามรวมไว้ในไฟล์สำรอง `.json` (`exportBackupJson`) และห้ามซิงค์ขึ้น Supabase (`pushRoomStateToSupabase`)
- **Cloudflare Pages Proxy**: เมื่อใช้งานแบบทีมบน Cloudflare Pages ให้ใช้ endpoint `/api/ai` (`functions/api/ai.js`) ร่วมกับ `GEMINI_API_KEY` (หรือ Workers AI `AI` binding) ฝั่งเซิร์ฟเวอร์โดยไม่เปิดเผย Key ให้เบราว์เซอร์
- **Sanitize ผลลัพธ์จาก AI**: ข้อความทั้งหมดที่ AI ตอบกลับต้องผ่าน `escapeHtml()` ก่อนแทรกลง `innerHTML` และค่าสี/ไอคอนที่ AI สร้างต้องผ่าน `normalizeColor()` และ `sanitizeIcon()` เสมอ

---

## 5. กฎการส่งออกไฟล์และภาษาไทย (Export & Thai Handling)

- **UTF-8 + BOM**: การส่งออกไฟล์ข้อความ (เช่น `.md`, `.txt`) ต้องใส่ Byte Order Mark (`\uFEFF`) นำหน้าเนื้อหาและระบุ `charset=utf-8` เพื่อไม่ให้ภาษาไทยเพี้ยนเมื่อเปิดบน Windows หรือโปรแกรมเอกสาร
- **File Naming**: ชื่อไฟล์ดาวน์โหลดต้อง sanitize อักขระต้องห้าม โดยยังคงเก็บช่วงอักขระภาษาไทย (`\u0E00-\u0E7F`), ตัวอักษรอังกฤษ, ตัวเลข, `_` และ `-` ไว้
- **Memory Cleanup**: หลังสร้าง Blob URL เพื่อดาวน์โหลดไฟล์ ต้องเรียก `URL.revokeObjectURL(url)` เพื่อคืนหน่วยความจำทุกครั้ง

---

## 6. กฎการพัฒนาตามแผน 8 ขั้นตอน (Roadmap Guardrails)

การพัฒนาต้องทำเรียงตามลำดับใน [iriskpad_step_1_8.md](file:///c:/Users/User/Desktop/IRIS/iriskpad_step_1_8.md) (ปัจจุบัน **ขั้นที่ 1 เสร็จสมบูรณ์แล้ว** เหลือขั้นที่ 2–8) ห้ามข้ามขั้นหรือรื้อโครงสร้างเดิมโดยไม่ได้รับคำสั่ง:

1. **ขั้นที่ 1 — รีแบรนด์เป็น IRiskPad + ไอคอน Lucide** *(เสร็จแล้ว)*: ใช้ชื่อ `IRiskPad`, Sans-serif, Lucide Icons, ไม่มีอีโมจิ
2. **ขั้นที่ 2 — แก้ปัญหาข้อมูลยาวในบอร์ดไอเดีย**:
   - ตัดข้อความรายละเอียดบนการ์ดเหลือ 3 บรรทัด (`line-clamp-3`)
   - ให้แต่ละคอลัมน์ในบอร์ดเลื่อนขึ้น-ลงแยกอิสระได้
   - คลิกที่การ์ดเพื่อเปิด Modal อ่าน/แก้ไขขนาดใหญ่ (ปุ่มโหวต/ย้าย/แก้ไข/ลบ บนการ์ดต้องใช้ `stopPropagation()` ไม่ให้เปิด Modal ซ้ำซ้อน)
3. **ขั้นที่ 3 — แก้ไขชื่อห้องและรูปโปรไฟล์ห้อง**:
   - เปลี่ยนชื่อห้องได้ และตั้งรูปโปรไฟล์ได้ทั้งเลือกไฟล์จากเครื่องและวางจากคลิปบอร์ด (`Ctrl+V`)
   - ต้องบีบอัด/ย่อขนาดรูปก่อนบันทึกลง `localStorage`
4. **ขั้นที่ 4 — ระบบโปรเจกต์ (Projects)**:
   - สร้าง/แก้ไข/ลบโปรเจกต์ และจัดกลุ่มหน้าระดมสมอง
   - ย้ายหน้าเข้า–ออกด้วยการลากวางหรือปุ่มเมนูจุดสามจุด (`⋯`) โดยหน้าที่ยังไม่อยู่ในโปรเจกต์ (Uncategorized) ต้องยังแสดงและใช้งานได้ปกติ
5. **ขั้นที่ 5 — แกลเลอรีเทมเพลตระดมสมองสำเร็จรูป**:
   - เพิ่มเทมเพลต 6 แบบ: `SWOT`, `SCAMPER`, `5 Whys`, `Retro`, `Crazy 8s` (พร้อมตัวจับเวลา), และ `แผนเปิดตัว`
   - ข้อมูลที่สร้างจากเทมเพลตต้องใช้โครงสร้างมาตรฐานเดียวกับ Page / Blocks / Cards
6. **ขั้นที่ 6 — คัดลอกข้อความ + ส่งออกไฟล์ PDF / DOCX / TXT / MD + สำรอง/นำเข้า `.json`**:
   - รองรับทั้งรายการ์ดและทั้งหน้า
   - การนำเข้าไฟล์ `.json` ต้องตรวจสอบ (validate) โครงสร้างข้อมูลและผ่าน `migratePages()` ก่อนเขียนทับ `state` และ `localStorage`
7. **ขั้นที่ 7 — เชื่อมต่อฐานข้อมูล Supabase แบบเรียลไทม์**:
   - **ห้ามใส่ `service_role` key ในโค้ดฝั่ง client เด็ดขาด** (ใช้ได้เฉพาะ `Supabase URL` + `anon` key ที่ปลอดภัยร่วมกับ Row Level Security)
   - รองรับการสร้าง/แชร์ลิงก์ห้อง ตั้งชื่อผู้ใช้ ซิงค์ข้อมูล และแสดงผู้ใช้ออนไลน์
   - ต้องมี **Offline / Local Fallback** ให้แอปยังใช้งานบน `localStorage` ได้แม้ยังไม่ตั้งค่า Supabase หรืออินเทอร์เน็ตหลุด
8. **ขั้นที่ 8 — เช็กความเรียบร้อยก่อนขึ้น Cloudflare Pages**:
   - ตรวจบั๊ก ความสวยงามบนมือถือและคอมพิวเตอร์ ตรวจ Meta tags, Title, Favicon และเตรียมไฟล์ `index.html` ให้พร้อมอัปโหลดใช้งานจริง

---

## 7. เช็กลิสต์ก่อนส่งงาน (Pre-Delivery Checklist)

ทุกครั้งที่มีการแก้ไขหรือเพิ่มฟีเจอร์ในโปรเจกต์ ต้องตรวจสอบรายการต่อไปนี้ก่อนส่งมอบ:

- [ ] **Zero Console Errors**: ไม่มี JavaScript error หรือ warning ที่ผิดปกติเมื่อโหลดและทดสอบฟีเจอร์
- [ ] **Zero Emojis**: ไม่มีอีโมจิหลงเหลือใน UI หรือข้อมูลเริ่มต้น ใช้เฉพาะ Lucide Icons
- [ ] **Icons Rendered**: เรียก `refreshIcons()` หลังอัปเดต DOM ด้วย `innerHTML` ทุกครั้ง
- [ ] **XSS Safe**: ข้อมูลจากผู้ใช้ทุกจุดผ่าน `escapeHtml()`, ไอคอนผ่าน `sanitizeIcon()`, สีผ่าน `normalizeColor()`
- [ ] **Light & Dark Mode**: แสดงผลอ่านง่าย สีตัดกันชัดเจนทั้งในโหมดสว่างและโหมดมืด
- [ ] **Mobile & Desktop Responsive**: ไม่มีแนวนอนล้นจอ (`overflow-x`), Sidebar Drawer และ Modal ใช้งานบนมือถือได้สะดวก
- [ ] **Backward Compatible**: ข้อมูลเก่าจาก `localStorage` เวอร์ชันก่อนหน้ายังโหลดและ migrate ได้โดยไม่พัง
- [ ] **Auto-Save Working**: สถานะ `กำลังบันทึก...` -> `บันทึกแล้ว` ทำงานถูกต้องและข้อมูลไม่หายเมื่อรีเฟรชหน้า
