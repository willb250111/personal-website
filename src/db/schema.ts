import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export type MediaItem = {
  kind: "image" | "video";
  src: string;
  alt: string;
  caption?: string;
};

export const projectStatus = pgEnum("project_status", ["hidden", "published"]);

export const projects = pgTable(
  "projects",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    year: integer("year").notNull(),
    summary: text("summary").notNull(),
    problem: text("problem").notNull(),
    solution: text("solution").notNull(),
    lessons: text("lessons").notNull(),
    tags: text("tags").array().notNull().default([]),
    techUsed: text("tech_used").array().notNull().default([]),
    coverImage: text("cover_image"),
    coverAlt: text("cover_alt"),
    media: jsonb("media").$type<MediaItem[]>().notNull().default([]),
    githubUrl: text("github_url"),
    isGroupWork: boolean("is_group_work").notNull().default(false),
    status: projectStatus("status").notNull().default("hidden"),
    sortOrder: integer("sort_order").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    // AC8: a cover image always has alt text with at least one visible character.
    check(
      "projects_cover_alt_required",
      sql`${table.coverImage} is null or (${table.coverAlt} is not null and ${table.coverAlt} ~ '[^[:space:]]')`,
    ),
    index("projects_status_sort_order_idx").on(table.status, table.sortOrder),
  ],
);

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
