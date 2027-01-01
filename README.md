<p align="center"><a href="https://nantapat-phu.github.io/dst-desk/"><img src=".github/images/banner.webp" alt="DST Desk: Year 2, Semester 2. All eight courses on one desk." width="100%"></a></p>

<h3 align="center"><a href="https://nantapat-phu.github.io/dst-desk/">เปิดเว็บ DST Desk</a></h3>

<p align="center">สรุปเนื้อหา แบบทดสอบ และโน้ตของวิชา DST ปี 2 เทอม 2 รวมไว้ที่เดียว<br>เข้าอ่านและทำแบบทดสอบได้เลย ไม่ต้องสมัคร ไม่เก็บข้อมูล</p>

## วิชา

<p align="center">
<a href="https://nantapat-phu.github.io/dst-desk/ml/"><img src=".github/images/ml.webp" alt="Machine Learning" width="24%"></a>
<a href="https://nantapat-phu.github.io/dst-desk/ml-lab/"><img src=".github/images/ml-lab.webp" alt="Machine Learning Lab" width="24%"></a>
<a href="https://nantapat-phu.github.io/dst-desk/iot/"><img src=".github/images/iot.webp" alt="Internet of Things" width="24%"></a>
<a href="https://nantapat-phu.github.io/dst-desk/iot-lab/"><img src=".github/images/iot-lab.webp" alt="Internet of Things Lab" width="24%"></a>
<br>
<a href="https://nantapat-phu.github.io/dst-desk/security/"><img src=".github/images/security.webp" alt="Computer Security" width="24%"></a>
<a href="https://nantapat-phu.github.io/dst-desk/security-lab/"><img src=".github/images/security-lab.webp" alt="Security Lab" width="24%"></a>
<a href="https://nantapat-phu.github.io/dst-desk/mobile/"><img src=".github/images/mobile.webp" alt="Mobile App Development" width="24%"></a>
<a href="https://nantapat-phu.github.io/dst-desk/industry/"><img src=".github/images/industry.webp" alt="Industry Problems 2" width="24%"></a>
</p>

## ในเว็บมีอะไร

<table>
<tr>
<td width="50%" valign="top"><img src=".github/images/summary.webp" alt="หน้าสรุปบทเรียน มีสารบัญอยู่ด้านข้าง"><br><b>สรุปทีละบท</b><br>มีสารบัญ ใจความสำคัญของแต่ละหัวข้อ และแล็บที่ใช้คู่กัน</td>
<td width="50%" valign="top"><img src=".github/images/result.webp" alt="หน้าวิเคราะห์ผลแบบทดสอบ แยกตามหัวข้อ"><br><b>แบบทดสอบก่อนและหลังเรียน</b><br>เลือกดูเฉลยทีละข้อหรือดูทีเดียวตอนจบ แล้วดูว่าพลาดหัวข้อไหน กดกลับไปอ่านตรงนั้นได้เลย</td>
</tr>
<tr>
<td width="50%" valign="top"><img src=".github/images/exam.webp" alt="หน้าซ้อมสอบพร้อมนาฬิกาจับเวลา"><br><b>ซ้อมสอบจับเวลา</b><br>สุ่มข้อจากวิชาที่เลือก ตั้งเวลาและจำนวนข้อเองได้</td>
<td width="50%" valign="top"><img src=".github/images/search.webp" alt="แผงค้นหา ค้นคำว่า risk"><br><b>ค้นหา</b><br>ค้นได้ทั้งไทยและอังกฤษ กด <kbd>/</kbd> เปิดได้จากทุกหน้า</td>
</tr>
</table>

ภาพด้านบนใช้เนื้อหาตัวอย่าง ส่วนเนื้อหาจริงกำลังทยอยใส่

## เพิ่มบทใหม่

สร้างไฟล์ที่ `src/content/chapters/<วิชา>/<เลขบท>.md` เช่น `security/01.md` แล้วบทจะขึ้นในเว็บเอง

```md
---
title: Security Basics
draft: true
pretest:
  - q: CIA ย่อมาจากอะไร
    options: ["Control, Identity, Access", "Confidentiality, Integrity, Availability"]
    answer: B
    why: สามอย่างนี้คือสิ่งที่ความปลอดภัยของข้อมูลต้องดูแล
    topic: What security protects
---

## What security protects

> ใจความสำคัญของหัวข้อนี้

เนื้อหาของหัวข้อ
```

- `topic` ต้องตรงกับหัวข้อ `##` ในไฟล์เดียวกัน เว็บใช้ลิงก์จากข้อที่พลาดกลับไปยังหัวข้อนั้น
- แบบทดสอบหลังเรียนใช้ `posttest` เขียนแบบเดียวกัน
- บทที่มี `draft: true` เห็นเฉพาะตอนรันในเครื่อง ลบบรรทัดนี้เมื่อพร้อมเผยแพร่
- โพสต์บล็อกอยู่ที่ `src/content/blog/` ใส่ `title`, `course`, `date` และ `description`

## รันในเครื่อง

ใช้ Node.js 22.23.4 ขึ้นไป

```bash
npm install
npm run dev
```

เปิด http://localhost:4321/dst-desk/

| คำสั่ง | ใช้ทำอะไร |
|---|---|
| `npm run dev` | เปิดเว็บในเครื่อง เห็นบทที่เป็น draft ด้วย |
| `npm test` | ทดสอบการคิดคะแนน การสุ่มข้อ และการค้นหา |
| `npm run build` | ตรวจไฟล์ทั้งหมดและสร้างเว็บจริง |

push ขึ้น `main` แล้ว GitHub Pages จะอัปเดตเว็บให้เอง

## สร้างด้วย

[Astro](https://astro.build), [TypeScript](https://www.typescriptlang.org) และ [React](https://react.dev)
