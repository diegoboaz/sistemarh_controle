import { pgTable, serial, text, integer, real, timestamp, date } from "drizzle-orm/pg-core";

export const collaborators = pgTable("collaborators", {
  id: serial("id").primaryKey(),
  matricula: text("matricula").notNull().unique(),
  name: text("name").notNull(),
  department: text("department").notNull(),
  directorate: text("directorate").notNull(),
  role: text("role").notNull(),
  gender: text("gender").notNull(),
  age: integer("age").notNull(),
  salary: real("salary").notNull(),
  marketSalary: real("market_salary").notNull(),
  hireDate: date("hire_date").notNull(),
  tenureYears: real("tenure_years").notNull(),
  monthsWithoutPromotion: integer("months_without_promotion").notNull(),
  status: text("status").notNull(),
  terminationType: text("termination_type"),
  performance: integer("performance").notNull(),
  distanceKm: real("distance_km").notNull(),
  generation: text("generation").notNull(),
  flightRisk: integer("flight_risk").notNull(),
  cpfHash: text("cpf_hash").notNull(),
  manager: text("manager").notNull(),
  absenceDays: integer("absence_days").notNull().default(0),
  overtimeHours: real("overtime_hours").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const vacancies = pgTable("vacancies", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  department: text("department").notNull(),
  stage: text("stage").notNull(),
  daysOpen: integer("days_open").notNull(),
  slaDays: integer("sla_days").notNull(),
  costPerHire: real("cost_per_hire").notNull(),
  recruiter: text("recruiter").notNull(),
  status: text("status").notNull(),
  candidates: integer("candidates").notNull().default(0),
  interviews: integer("interviews").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const pipelineRuns = pgTable("pipeline_runs", {
  id: serial("id").primaryKey(),
  source: text("source").notNull(),
  status: text("status").notNull(),
  records: integer("records").notNull().default(0),
  durationSec: real("duration_sec").notNull().default(0),
  log: text("log").notNull().default(""),
  startedAt: timestamp("started_at").defaultNow(),
  finishedAt: timestamp("finished_at"),
});

export const absenceMonthly = pgTable("absence_monthly", {
  id: serial("id").primaryKey(),
  month: text("month").notNull(),
  department: text("department").notNull(),
  absenceRate: real("absence_rate").notNull(),
  overtimeHours: real("overtime_hours").notNull(),
  headcount: integer("headcount").notNull(),
});
