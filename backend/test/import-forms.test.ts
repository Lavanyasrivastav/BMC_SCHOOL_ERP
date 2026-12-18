import "reflect-metadata";
import { after as afterAll, before as beforeAll, describe, it } from "node:test";
import { expect } from "expect";
import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import { createApp } from "../src/app.factory";
import { loadConfig } from "../src/config";
import { openDatabase, type DbHandle } from "../src/database/db";
import { importAdmissionForms, type FormBundle, validateBundle } from "../src/database/import-forms";
import { seed } from "../src/database/seed/seed";

const ORIGIN = "http://localhost:3000";
const PASSWORD = "Test-pass-2026";
// A tiny JPEG header is enough: the API stores and returns bytes as they are.
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9]);

const father = { key: "samplef|9000000102", relationship: "FATHER" as const, fullName: "SampleF Example SampleH", phone: "9000000102", occupation: "Farmer", qualification: "10th", isPrimary: true, photo: "f.jpg" };
const mother = { key: "samplej|9000000102", relationship: "MOTHER" as const, fullName: "SampleJ SampleF SampleH", phone: "9000000102", occupation: "Housewife", qualification: "12th", isPrimary: false, aadhaarLast4: "1234" };
const bundle: FormBundle = {
  format: "bmc-admission-forms/1",
  students: [
    { ref: "3/61", sourceRef: "3 St Class.pdf, page 61", admissionNumber: "BMC-0001", currentClass: 3, fullName: "SampleA SampleF SampleH", gender: "F",
      dateOfBirth: "2018-05-18", placeOfBirth: "Mumbai", address: "SampleH SampleK, A/P SampleN", city: "SampleN", previousSchool: "S.P. SampleL, SampleM",
      motherName: "SampleJ", admittedClass: "1st", formNumber: "220", admissionDate: "2026-06-12", remarks: "Check against the paper form: father's phone.",
      aadhaarLast4: "4321", photo: "c1.jpg", guardians: [father, mother] },
    { ref: "3/80", sourceRef: "3 St Class.pdf, page 80", admissionNumber: "BMC-0002", currentClass: 3, fullName: "SampleB SampleF SampleH", gender: "M",
      dateOfBirth: "2018-05-18", address: "SampleH SampleK, A/P SampleN", city: "SampleN", guardians: [father, mother] },
    { ref: "1/1", sourceRef: "1 St Class.pdf, page 1", admissionNumber: "BMC-0003", currentClass: 1, fullName: "SampleC SampleG SampleI", gender: "M",
      dateOfBirth: "2020-04-10", address: "Demo Lane, DemoTown", city: "DemoTown", admissionDate: "2026-06-12",
      guardians: [{ key: "sampleg|9000000101", relationship: "FATHER", fullName: "SampleG Example SampleI", phone: "9000000101", isPrimary: true }] },
  ],
};
const photos: Record<string, Buffer> = { "c1.jpg": JPEG, "f.jpg": JPEG };

let app: INestApplication;
let handle: DbHandle;
let adminPassword = "";

async function as(email: string, password: string) {
  const res = await request(app.getHttpServer()).post("/api/v1/auth/session").set("Origin", ORIGIN).send({ email, password });
  expect(res.status).toBe(200);
  const cookie = (res.headers["set-cookie"] as unknown as string[])[0].split(";")[0];
  const http = app.getHttpServer();
  return {
    user: res.body,
    get: (p: string) => request(http).get("/api/v1" + p).set("Cookie", cookie),
    post: (p: string, b?: object) => request(http).post("/api/v1" + p).set("Cookie", cookie).set("Origin", ORIGIN).send(b),
  };
}

beforeAll(async () => {
  handle = await openDatabase("pglite:memory");
  await handle.migrate();
  await seed(handle.db, { password: PASSWORD, attendanceDays: 2 });
  app = await createApp(handle.db, loadConfig({ corsOrigins: [ORIGIN], cookieSecure: false }), { logger: false });
  await app.init();
});
afterAll(async () => {
  await app?.close();
  await handle?.close();
});

describe("admission form import", () => {
  it("rejects full Aadhaar numbers and other bad rows before touching the database", () => {
    const bad = structuredClone(bundle);
    bad.students[0].aadhaarLast4 = "9000000100";
    bad.students[1].guardians[1] = { ...mother, aadhaarLast4: "5678 1234 9999" };
    const errs = validateBundle(bad);
    expect(errs.join("\n")).toMatch(/Aadhaar must be stored as its last 4 digits only/);
    expect(errs.join("\n")).toMatch(/guardian Aadhaar must be its last 4 digits only/);
  });

  it("refuses to load real data while accounts still use the demo password", async () => {
    await expect(importAdmissionForms(handle.db, bundle, { demoPasswords: [PASSWORD], rotateDemoPasswords: false, readPhoto: (n) => photos[n] ?? null }))
      .rejects.toThrow(/still use the published demo password/);
    const admin = await as("admin@bmc.example", PASSWORD);
    expect((await admin.get("/students?pageSize=1")).body.total).toBeGreaterThan(900); // nothing was changed
  });

  it("replaces the demo students, shares guardians between siblings and rotates demo passwords", async () => {
    const r = await importAdmissionForms(handle.db, bundle, { demoPasswords: [PASSWORD], rotateDemoPasswords: true, readPhoto: (n) => photos[n] ?? null });
    expect(r).toMatchObject({ students: 3, guardians: 3, links: 5, photos: 2, enrollments: 3, deactivatedAccounts: 2 });
    expect(r.removedStudents).toBeGreaterThan(900);
    expect(r.rotated.map((a) => a.email).sort()).toEqual(["accounts@bmc.example", "admin@bmc.example", "office@bmc.example", "principal@bmc.example", "rakesh.joshi@bmc.example"]);
    adminPassword = r.rotated.find((a) => a.email === "admin@bmc.example")!.password;
    const old = await request(app.getHttpServer()).post("/api/v1/auth/session").send({ email: "admin@bmc.example", password: PASSWORD });
    expect(old.status).toBe(401);
    const parent = await request(app.getHttpServer()).post("/api/v1/auth/session").send({ email: "parent@bmc.example", password: PASSWORD });
    expect(parent.status).toBe(401); // demo parent was linked to removed students
    const admin = await as("admin@bmc.example", adminPassword);
    const books = (await admin.get("/library/books")).body as { copies: number; available: number }[];
    expect(books.length).toBeGreaterThan(0);
    expect(books.every((b) => b.available === b.copies)).toBe(true); // demo loans are gone
  });

  it("enrolls into section A of the class with roll numbers in name order", async () => {
    const admin = await as("admin@bmc.example", adminPassword);
    const list = await admin.get("/students?pageSize=50");
    expect(list.body.total).toBe(3);
    const byName = Object.fromEntries(list.body.items.map((r: { fullName: string }) => [r.fullName, r]));
    expect(byName["SampleB SampleF SampleH"]).toMatchObject({ className: "Class 3 - A", enrollment: { rollNumber: 2 } });
    expect(byName["SampleA SampleF SampleH"]).toMatchObject({ className: "Class 3 - A", enrollment: { rollNumber: 1 }, hasPhoto: true });
    expect(byName["SampleC SampleG SampleI"]).toMatchObject({ className: "Class 1 - A", enrollment: { startDate: "2026-06-12" }, hasPhoto: false });
  });

  it("searches every field on the form: guardian phone, village, school, date, names in any order", async () => {
    const admin = await as("admin@bmc.example", adminPassword);
    const names = async (q: string) => (await admin.get(`/students?q=${encodeURIComponent(q)}`)).body.items.map((r: { fullName: string }) => r.fullName).sort();
    expect(await names("9000000102")).toEqual(["SampleA SampleF SampleH", "SampleB SampleF SampleH"]);
    expect(await names("9000 000 102")).toHaveLength(2);
    expect(await names("sampleh samplea")).toEqual(["SampleA SampleF SampleH"]);
    expect(await names("SampleN")).toHaveLength(2);
    expect(await names("SampleL")).toEqual(["SampleA SampleF SampleH"]);
    expect(await names("18/05/2018")).toHaveLength(2);
    expect(await names("SampleJ housewife")).toHaveLength(2);
    expect(await names("DemoTown")).toEqual(["SampleC SampleG SampleI"]);
    expect(await names("Class 1")).toEqual(["SampleC SampleG SampleI"]); // "1" must not match inside phone numbers
    expect(await names("3rd std")).toEqual(["SampleA SampleF SampleH", "SampleB SampleF SampleH"]);
    expect(await names("class 3 sampleb")).toEqual(["SampleB SampleF SampleH"]);
    expect(await names("Class 12")).toEqual([]); // a class number is the current class, not a date or address
    expect(await names("18")).toHaveLength(2); // a bare number still searches dates
    expect(await names("Dr. SampleG")).toEqual(["SampleC SampleG SampleI"]);
    expect(await names("nobody-like-this")).toEqual([]);
  });

  it("shows form fields and office notes on the profile, and serves photos to people who may see the student", async () => {
    const admin = await as("admin@bmc.example", adminPassword);
    const id = (await admin.get("/students?q=SampleA")).body.items[0].id;
    const p = (await admin.get(`/students/${id}/profile`)).body;
    expect(p).toMatchObject({
      placeOfBirth: "Mumbai", previousSchool: "S.P. SampleL, SampleM", motherName: "SampleJ", aadhaarLast4: "4321", admittedClass: "1st",
      formNumber: "220", sourceRef: "3 St Class.pdf, page 61", remarks: "Check against the paper form: father's phone.",
    });
    const dad = p.guardians.find((g: { relationship: string }) => g.relationship === "FATHER");
    const mum = p.guardians.find((g: { relationship: string }) => g.relationship === "MOTHER");
    expect(dad).toMatchObject({ isPrimary: true, hasPhoto: true, guardian: { qualification: "10th", occupation: "Farmer" } });
    expect(mum).toMatchObject({ hasPhoto: false, guardian: { aadhaarLast4: "1234" } });

    const img = await admin.get(`/students/${id}/photo`);
    expect(img.status).toBe(200);
    expect(img.headers["content-type"]).toBe("image/jpeg");
    expect(Buffer.compare(img.body as Buffer, JPEG)).toBe(0);
    await admin.get(`/students/${id}/guardians/${dad.guardianId}/photo`).expect(200);
    await admin.get(`/students/${id}/guardians/${mum.guardianId}/photo`).expect(404);

    // A parent account linked only to the Class 1 child cannot see the SampleH photos or office notes.
    const samplec = (await admin.get("/students?q=SampleC")).body.items[0].id;
    await admin.post("/users", { email: "sampleg.samplei@example.in", fullName: "SampleG Example SampleI", password: "Parent-pass-2026", role: "PARENT", studentIds: [samplec] }).expect(201);
    const first = await as("sampleg.samplei@example.in", "Parent-pass-2026");
    expect(first.user.mustChangePassword).toBe(true);                     // office-set password: change it first
    expect((await first.get("/students")).status).toBe(403);
    await first.post("/auth/password", { currentPassword: "Parent-pass-2026", newPassword: "Parent-own-2026" }).expect(204);
    const parent = first;
    expect((await parent.get("/auth/me")).body.mustChangePassword).toBeUndefined();
    expect((await parent.get(`/students/${id}/photo`)).status).toBe(403);
    expect((await parent.get(`/students/${id}/guardians/${dad.guardianId}/photo`)).status).toBe(403);
    const own = (await parent.get(`/students/${samplec}/profile`)).body;
    expect(own.sourceRef).toBeUndefined();
    expect((await parent.get("/students?q=9000000102")).body.total).toBe(0);
  });

  it("adds new forms without touching existing students, linking siblings to their existing guardians", async () => {
    const admin = await as("admin@bmc.example", adminPassword);
    const samplec = (await admin.get("/students?q=SampleC")).body.items[0];
    const more = structuredClone(bundle);
    more.students.push(
      { ref: "6/1", sourceRef: "6th standard.pdf, page 1", admissionNumber: "BMC-0004", currentClass: 3, fullName: "SampleE SampleF SampleH", gender: "M",
        dateOfBirth: "2018-05-18", address: "SampleH SampleK, A/P SampleN", city: "SampleN", photo: "c1.jpg", guardians: [father, mother] },
      { ref: "6/2", sourceRef: "6th standard.pdf, page 2", admissionNumber: "BMC-0005", currentClass: 6, fullName: "SampleD SampleG SampleH", gender: "F",
        dateOfBirth: "2018-05-18", address: "13th Lane, Mumbai", city: "Mumbai",
        guardians: [{ key: "sampleg|9000000103", relationship: "FATHER", fullName: "SampleG Example SampleH", phone: "9000000103", isPrimary: true, photo: "f.jpg" }] },
    );
    const r = await importAdmissionForms(handle.db, more, { mode: "add", demoPasswords: [PASSWORD], rotateDemoPasswords: false, readPhoto: (n) => photos[n] ?? null });
    expect(r).toMatchObject({ removedStudents: 0, skippedExisting: 3, students: 2, guardians: 1, reusedGuardians: 2, enrollments: 2, photos: 2, rotated: [] });

    const list = (await admin.get("/students?pageSize=50")).body;
    expect(list.total).toBe(5);
    const byName = Object.fromEntries(list.items.map((x: { fullName: string }) => [x.fullName, x]));
    expect(byName["SampleC SampleG SampleI"].id).toBe(samplec.id); // existing record kept as it was
    expect(byName["SampleA SampleF SampleH"].enrollment.rollNumber).toBe(1);
    expect(byName["SampleE SampleF SampleH"]).toMatchObject({ className: "Class 3 - A", enrollment: { rollNumber: 3 }, hasPhoto: true });
    expect(byName["SampleD SampleG SampleH"]).toMatchObject({ className: "Class 6 - A", enrollment: { rollNumber: 1 } });
    expect(await (async () => (await admin.get("/students?q=9000000102")).body.total)()).toBe(3); // the new sibling shares the parents
    // the parent login made earlier still works and still sees only SampleC
    const parent = await as("sampleg.samplei@example.in", "Parent-own-2026");
    expect((await parent.get("/students")).body.items.map((x: { fullName: string }) => x.fullName)).toEqual(["SampleC SampleG SampleI"]);

    // running it again adds nothing; an admission number that belongs to a different form stops the import
    const again = await importAdmissionForms(handle.db, more, { mode: "add", demoPasswords: [PASSWORD], rotateDemoPasswords: false, readPhoto: (n) => photos[n] ?? null });
    expect(again).toMatchObject({ skippedExisting: 5, students: 0 });
    const clash = structuredClone(more);
    clash.students[4] = { ...clash.students[4], sourceRef: "7th standard.pdf, page 9", fullName: "Someone Else" };
    await expect(importAdmissionForms(handle.db, clash, { mode: "add", demoPasswords: [PASSWORD], rotateDemoPasswords: false, readPhoto: () => null }))
      .rejects.toThrow(/Admission numbers already used by other students/);
    expect((await admin.get("/students?pageSize=1")).body.total).toBe(5);
  });
});

